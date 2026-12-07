package com.albahri.routineapp.data

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.util.Log
import com.albahri.routineapp.storage.RoutineLocalStore
import com.albahri.routineapp.storage.SyncExerciseRecord
import com.albahri.routineapp.storage.SyncTaskRecord
import com.albahri.routineapp.storage.SyncWaterRecord
import com.google.firebase.FirebaseApp
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreSettings
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.MetadataChanges
import com.google.firebase.firestore.PersistentCacheSettings
import com.google.firebase.firestore.SetOptions
import com.google.firebase.firestore.firestoreSettings
import com.google.firebase.firestore.persistentCacheSettings
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors

data class SyncStatus(
    val isOnline: Boolean = true,
    val isSyncing: Boolean = false,
    val hasPendingWrites: Boolean = false,
    val lastSyncedAt: Long = 0L,
    val tasksCount: Int = 0,
    val waterCount: Int = 0,
    val exercisesCount: Int = 0,
    val lastError: String? = null,
)

class FirebaseRepository private constructor(context: Context) {

    private val appContext = context.applicationContext
    private val localStore = RoutineLocalStore(appContext)
    private val deviceId = localStore.getOrCreateDeviceId()
    private val ioExecutor = Executors.newSingleThreadExecutor()

    private val _syncStatus = MutableStateFlow(
        SyncStatus(isOnline = checkNetworkOnline())
    )
    val syncStatus: StateFlow<SyncStatus> = _syncStatus.asStateFlow()

    private val db: FirebaseFirestore by lazy {
        if (FirebaseApp.getApps(appContext).isEmpty()) {
            FirebaseApp.initializeApp(appContext)
        }
        FirebaseFirestore.getInstance(FirebaseApp.getInstance(), DATABASE_ID).apply {
            firestoreSettings = firestoreSettings {
                setLocalCacheSettings(
                    persistentCacheSettings {
                        setSizeBytes(FirebaseFirestoreSettings.CACHE_SIZE_UNLIMITED)
                    }
                )
            }
        }
    }

    private var tasksListener: ListenerRegistration? = null
    private var waterListener: ListenerRegistration? = null
    private var exercisesListener: ListenerRegistration? = null
    private var networkCallback: ConnectivityManager.NetworkCallback? = null

    private var activeUserId: String = localStore.getActiveUserId()
    private var onRemoteMergeCallback: ((String) -> Unit)? = null

    private val lastPushedTaskHashes = ConcurrentHashMap<String, Int>()
    private val lastPushedWaterHashes = ConcurrentHashMap<String, Int>()
    private val lastPushedExerciseHashes = ConcurrentHashMap<String, Int>()

    @Volatile
    private var latestRemoteTasks: List<SyncTaskRecord>? = null

    @Volatile
    private var latestRemoteWater: List<SyncWaterRecord>? = null

    @Volatile
    private var latestRemoteExercises: List<SyncExerciseRecord>? = null

    @Volatile
    private var lastLocalPushAt: Long = 0L

    init {
        registerNetworkMonitor()
    }

    fun startRealtimeSync(onRemoteDataMerged: (String) -> Unit) {
        onRemoteMergeCallback = onRemoteDataMerged
        val currentUserId = localStore.getActiveUserId()
        if (tasksListener != null && currentUserId == activeUserId) {
            return
        }
        activeUserId = currentUserId
        stopListeners()

        // 1. Real-time Tasks listener
        tasksListener = db.collection(COLLECTION_TASKS)
            .whereEqualTo("userId", activeUserId)
            .addSnapshotListener(MetadataChanges.INCLUDE) { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Tasks listener error", error)
                    updateStatus { copy(lastError = error.localizedMessage) }
                    return@addSnapshotListener
                }
                if (snapshot == null) return@addSnapshotListener

                val parsed = snapshot.documents.mapNotNull { docToTask(it) }
                latestRemoteTasks = parsed

                val isPending = snapshot.metadata.hasPendingWrites()
                val fromCache = snapshot.metadata.isFromCache
                val hasExternalChange = snapshot.documents.any { doc ->
                    doc.getString("updatedByDevice") != deviceId
                }

                updateStatus {
                    copy(
                        tasksCount = parsed.size,
                        hasPendingWrites = isPending,
                        lastSyncedAt = if (!fromCache && !isPending) System.currentTimeMillis() else lastSyncedAt,
                        lastError = null,
                    )
                }

                if (!fromCache && !isPending && (hasExternalChange || System.currentTimeMillis() - lastLocalPushAt > 1_500L)) {
                    dispatchRemoteMerge()
                }
            }

        // 2. Real-time Water listener
        waterListener = db.collection(COLLECTION_WATER)
            .whereEqualTo("userId", activeUserId)
            .addSnapshotListener(MetadataChanges.INCLUDE) { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Water listener error", error)
                    updateStatus { copy(lastError = error.localizedMessage) }
                    return@addSnapshotListener
                }
                if (snapshot == null) return@addSnapshotListener

                val parsed = snapshot.documents.mapNotNull { docToWater(it) }
                latestRemoteWater = parsed

                val isPending = snapshot.metadata.hasPendingWrites()
                val fromCache = snapshot.metadata.isFromCache
                val hasExternalChange = snapshot.documents.any { doc ->
                    doc.getString("updatedByDevice") != deviceId
                }

                updateStatus {
                    copy(
                        waterCount = parsed.size,
                        hasPendingWrites = hasPendingWrites || isPending,
                        lastSyncedAt = if (!fromCache && !isPending) System.currentTimeMillis() else lastSyncedAt,
                        lastError = null,
                    )
                }

                if (!fromCache && !isPending && (hasExternalChange || System.currentTimeMillis() - lastLocalPushAt > 1_500L)) {
                    dispatchRemoteMerge()
                }
            }

        // 3. Real-time Exercises listener
        exercisesListener = db.collection(COLLECTION_EXERCISES)
            .whereEqualTo("userId", activeUserId)
            .addSnapshotListener(MetadataChanges.INCLUDE) { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Exercises listener error", error)
                    updateStatus { copy(lastError = error.localizedMessage) }
                    return@addSnapshotListener
                }
                if (snapshot == null) return@addSnapshotListener

                val parsed = snapshot.documents.mapNotNull { docToExercise(it) }
                latestRemoteExercises = parsed

                val isPending = snapshot.metadata.hasPendingWrites()
                val fromCache = snapshot.metadata.isFromCache
                val hasExternalChange = snapshot.documents.any { doc ->
                    doc.getString("updatedByDevice") != deviceId
                }

                updateStatus {
                    copy(
                        exercisesCount = parsed.size,
                        hasPendingWrites = hasPendingWrites || isPending,
                        lastSyncedAt = if (!fromCache && !isPending) System.currentTimeMillis() else lastSyncedAt,
                        lastError = null,
                    )
                }

                if (!fromCache && !isPending && (hasExternalChange || System.currentTimeMillis() - lastLocalPushAt > 1_500L)) {
                    dispatchRemoteMerge()
                }
            }
    }

    /**
     * Pushes changed tasks, water logs, and exercise logs from WebView localStorage into Firestore.
     * Writes succeed immediately against Firestore's offline persistent cache and auto-sync when online.
     */
    fun syncFromWebState(rawJson: String? = null) {
        ioExecutor.execute {
            val payload = localStore.extractSyncPayload(rawJson) ?: return@execute

            if (payload.userId != activeUserId) {
                activeUserId = payload.userId
                onRemoteMergeCallback?.let { startRealtimeSync(it) }
            }

            val now = System.currentTimeMillis()
            val batch = db.batch()
            var opsCount = 0

            // 1. Upsert changed tasks & delete removed tasks
            val currentTaskDocIds = mutableSetOf<String>()
            for (task in payload.tasks) {
                val docId = "${payload.userId}__${sanitizeKey(task.id)}"
                currentTaskDocIds.add(docId)
                val hash = task.hashCode()
                if (lastPushedTaskHashes[docId] != hash) {
                    val data = hashMapOf<String, Any>(
                        "id" to task.id,
                        "userId" to payload.userId,
                        "title" to task.title,
                        "category" to task.category,
                        "block" to task.block,
                        "scheduledTime" to task.scheduledTime,
                        "durationMinutes" to task.durationMinutes,
                        "iconName" to task.iconName,
                        "enabled" to task.enabled,
                        "order" to task.order,
                        "daysOfWeek" to task.daysOfWeek,
                        "steps" to task.steps,
                        "notes" to task.notes,
                        "createdAt" to task.createdAt,
                        "completedDates" to task.completedDates,
                        "completedStepsByDate" to task.completedStepsByDate,
                        "completedTimestamps" to task.completedTimestamps,
                        "updatedAt" to now,
                        "updatedBy" to "android",
                        "updatedByDevice" to deviceId,
                    )
                    batch.set(db.collection(COLLECTION_TASKS).document(docId), data, SetOptions.merge())
                    lastPushedTaskHashes[docId] = hash
                    opsCount++
                }
            }
            val removedTaskIds = lastPushedTaskHashes.keys.filter { !currentTaskDocIds.contains(it) }
            for (docId in removedTaskIds) {
                batch.delete(db.collection(COLLECTION_TASKS).document(docId))
                lastPushedTaskHashes.remove(docId)
                opsCount++
            }

            // 2. Upsert changed water records
            for (water in payload.water) {
                val docId = water.docId
                val hash = water.hashCode()
                if (lastPushedWaterHashes[docId] != hash) {
                    val data = hashMapOf<String, Any>(
                        "id" to docId,
                        "userId" to payload.userId,
                        "dateKey" to water.dateKey,
                        "waterGlasses" to water.waterGlasses,
                        "waterGoal" to water.waterGoal,
                        "updatedAt" to now,
                        "updatedBy" to "android",
                        "updatedByDevice" to deviceId,
                    )
                    batch.set(db.collection(COLLECTION_WATER).document(docId), data, SetOptions.merge())
                    lastPushedWaterHashes[docId] = hash
                    opsCount++
                }
            }

            // 3. Upsert changed exercises & delete removed exercises
            val currentExDocIds = mutableSetOf<String>()
            for (ex in payload.exercises) {
                val docId = "${payload.userId}__${sanitizeKey(ex.id)}"
                currentExDocIds.add(docId)
                val hash = ex.hashCode()
                if (lastPushedExerciseHashes[docId] != hash) {
                    val data = hashMapOf<String, Any>(
                        "id" to ex.id,
                        "userId" to payload.userId,
                        "date" to ex.date,
                        "exerciseId" to ex.exerciseId,
                        "exerciseName" to ex.exerciseName,
                        "library" to ex.library,
                        "muscleGroup" to ex.muscleGroup,
                        "durationSec" to ex.durationSec,
                        "calories" to ex.calories,
                        "completedAt" to ex.completedAt,
                        "updatedAt" to now,
                        "updatedBy" to "android",
                        "updatedByDevice" to deviceId,
                    )
                    batch.set(db.collection(COLLECTION_EXERCISES).document(docId), data, SetOptions.merge())
                    lastPushedExerciseHashes[docId] = hash
                    opsCount++
                }
            }
            val removedExIds = lastPushedExerciseHashes.keys.filter { !currentExDocIds.contains(it) }
            for (docId in removedExIds) {
                batch.delete(db.collection(COLLECTION_EXERCISES).document(docId))
                lastPushedExerciseHashes.remove(docId)
                opsCount++
            }

            if (opsCount == 0) return@execute

            lastLocalPushAt = now
            updateStatus {
                copy(
                    isSyncing = true,
                    hasPendingWrites = !isOnline,
                    tasksCount = payload.tasks.size,
                    waterCount = payload.water.size,
                    exercisesCount = payload.exercises.size,
                )
            }

            batch.commit()
                .addOnSuccessListener {
                    updateStatus {
                        copy(
                            isSyncing = false,
                            hasPendingWrites = false,
                            lastSyncedAt = System.currentTimeMillis(),
                            lastError = null,
                        )
                    }
                }
                .addOnFailureListener { e ->
                    Log.w(TAG, "Batch sync failed (queued offline if disconnected)", e)
                    updateStatus {
                        copy(
                            isSyncing = false,
                            hasPendingWrites = !isOnline,
                            lastError = e.localizedMessage,
                        )
                    }
                }
        }
    }

    fun flushPendingOfflineSync() {
        db.enableNetwork()
        db.waitForPendingWrites()
            .addOnSuccessListener {
                updateStatus {
                    copy(
                        isOnline = true,
                        isSyncing = false,
                        hasPendingWrites = false,
                        lastSyncedAt = System.currentTimeMillis(),
                        lastError = null,
                    )
                }
            }
        syncFromWebState()
    }

    private fun dispatchRemoteMerge() {
        ioExecutor.execute {
            val merged = localStore.mergeRemoteCollectionsIntoLocalDb(
                remoteTasks = latestRemoteTasks,
                remoteWater = latestRemoteWater,
                remoteExercises = latestRemoteExercises,
            )
            if (merged != null) {
                onRemoteMergeCallback?.invoke(merged)
            }
        }
    }

    private fun registerNetworkMonitor() {
        val cm = appContext.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()
        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                updateStatus { copy(isOnline = true, isSyncing = true) }
                flushPendingOfflineSync()
            }

            override fun onLost(network: Network) {
                updateStatus { copy(isOnline = false, isSyncing = false) }
            }
        }
        networkCallback = callback
        try {
            cm.registerNetworkCallback(request, callback)
        } catch (_: Exception) {
        }
    }

    private fun checkNetworkOnline(): Boolean {
        val cm = appContext.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    fun stopListeners() {
        tasksListener?.remove()
        waterListener?.remove()
        exercisesListener?.remove()
        tasksListener = null
        waterListener = null
        exercisesListener = null
    }

    private inline fun updateStatus(transform: SyncStatus.() -> SyncStatus) {
        _syncStatus.value = _syncStatus.value.transform()
    }

    private fun docToTask(doc: DocumentSnapshot): SyncTaskRecord? {
        val id = doc.getString("id")?.takeIf { it.isNotBlank() } ?: return null
        val userId = doc.getString("userId") ?: activeUserId
        val daysRaw = doc.get("daysOfWeek") as? List<*> ?: emptyList<Any>()
        val days = daysRaw.mapNotNull { (it as? Number)?.toInt() }.filter { it in 0..6 }

        val stepsRaw = doc.get("steps") as? List<*> ?: emptyList<Any>()
        val steps = stepsRaw.mapNotNull { entry ->
            val map = entry as? Map<*, *> ?: return@mapNotNull null
            mapOf(
                "id" to (map["id"]?.toString() ?: ""),
                "label" to (map["label"]?.toString() ?: ""),
            )
        }

        val completedDatesRaw = doc.get("completedDates") as? List<*> ?: emptyList<Any>()
        val completedDates = completedDatesRaw.mapNotNull { it?.toString() }

        val completedStepsRaw = doc.get("completedStepsByDate") as? Map<*, *> ?: emptyMap<Any, Any>()
        val completedStepsByDate = completedStepsRaw.entries.mapNotNull { (k, v) ->
            val key = k?.toString() ?: return@mapNotNull null
            val list = (v as? List<*>)?.mapNotNull { it?.toString() } ?: return@mapNotNull null
            key to list
        }.toMap()

        val completedTsRaw = doc.get("completedTimestamps") as? Map<*, *> ?: emptyMap<Any, Any>()
        val completedTimestamps = completedTsRaw.entries.mapNotNull { (k, v) ->
            val key = k?.toString() ?: return@mapNotNull null
            val ts = (v as? Number)?.toLong() ?: return@mapNotNull null
            key to ts
        }.toMap()

        return SyncTaskRecord(
            id = id,
            userId = userId,
            title = doc.getString("title") ?: "",
            category = doc.getString("category") ?: "SELF_CARE",
            block = doc.getString("block") ?: "morning",
            scheduledTime = doc.getString("scheduledTime") ?: "08:00",
            durationMinutes = (doc.get("durationMinutes") as? Number)?.toInt() ?: 15,
            iconName = doc.getString("iconName") ?: "Sparkles",
            enabled = doc.getBoolean("enabled") ?: true,
            order = (doc.get("order") as? Number)?.toInt() ?: 1,
            daysOfWeek = days,
            steps = steps,
            notes = doc.getString("notes") ?: "",
            createdAt = doc.getString("createdAt") ?: "",
            completedDates = completedDates,
            completedStepsByDate = completedStepsByDate,
            completedTimestamps = completedTimestamps,
        )
    }

    private fun docToWater(doc: DocumentSnapshot): SyncWaterRecord? {
        val dateKey = doc.getString("dateKey")?.takeIf { it.isNotBlank() } ?: return null
        val userId = doc.getString("userId") ?: activeUserId
        return SyncWaterRecord(
            docId = doc.id,
            userId = userId,
            dateKey = dateKey,
            waterGlasses = (doc.get("waterGlasses") as? Number)?.toInt() ?: 0,
            waterGoal = (doc.get("waterGoal") as? Number)?.toInt() ?: 8,
        )
    }

    private fun docToExercise(doc: DocumentSnapshot): SyncExerciseRecord? {
        val id = doc.getString("id")?.takeIf { it.isNotBlank() } ?: return null
        val userId = doc.getString("userId") ?: activeUserId
        return SyncExerciseRecord(
            id = id,
            userId = userId,
            date = doc.getString("date") ?: "",
            exerciseId = doc.getString("exerciseId") ?: "",
            exerciseName = doc.getString("exerciseName") ?: "",
            library = doc.getString("library") ?: "STRENGTH",
            muscleGroup = doc.getString("muscleGroup") ?: "FULL_BODY",
            durationSec = (doc.get("durationSec") as? Number)?.toInt() ?: 0,
            calories = (doc.get("calories") as? Number)?.toInt() ?: 0,
            completedAt = (doc.get("completedAt") as? Number)?.toLong() ?: 0L,
        )
    }

    private fun sanitizeKey(raw: String): String =
        raw.trim().replace(Regex("[^a-zA-Z0-9_-]"), "_")

    companion object {
        private const val TAG = "FirebaseRepository"
        const val PROJECT_ID = "ornate-camera-7w2pc"
        const val DATABASE_ID = "ai-studio-routineapp-79f008da-9edf-4781-8925-95d477d1e370"
        const val COLLECTION_TASKS = "tasks"
        const val COLLECTION_WATER = "water"
        const val COLLECTION_EXERCISES = "exercises"

        @Volatile
        private var instance: FirebaseRepository? = null

        fun getInstance(context: Context): FirebaseRepository {
            return instance ?: synchronized(this) {
                instance ?: FirebaseRepository(context.applicationContext).also { instance = it }
            }
        }
    }
}
