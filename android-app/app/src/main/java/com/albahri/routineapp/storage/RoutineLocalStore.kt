package com.albahri.routineapp.storage

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

data class AdhkarReminderConfig(
    val morningEnabled: Boolean = false,
    val morningTime: String = "06:00",
    val eveningEnabled: Boolean = false,
    val eveningTime: String = "17:30",
    val soundEnabled: Boolean = true,
)

data class RoutineReminderItem(
    val id: String,
    val title: String,
    val scheduledTime: String,
    val daysOfWeek: List<Int>,
    val enabled: Boolean,
)

data class RoutineSnapshot(
    val notificationsEnabled: Boolean = true,
    val isDarkTheme: Boolean = false,
    val gender: String = "male",
    val routines: List<RoutineReminderItem> = emptyList(),
)

data class SyncTaskRecord(
    val id: String,
    val userId: String,
    val title: String,
    val category: String,
    val block: String,
    val scheduledTime: String,
    val durationMinutes: Int,
    val iconName: String,
    val enabled: Boolean,
    val order: Int,
    val daysOfWeek: List<Int>,
    val steps: List<Map<String, String>>,
    val notes: String,
    val createdAt: String,
    val completedDates: List<String>,
    val completedStepsByDate: Map<String, List<String>>,
    val completedTimestamps: Map<String, Long>,
)

data class SyncWaterRecord(
    val docId: String,
    val userId: String,
    val dateKey: String,
    val waterGlasses: Int,
    val waterGoal: Int,
)

data class SyncExerciseRecord(
    val id: String,
    val userId: String,
    val date: String,
    val exerciseId: String,
    val exerciseName: String,
    val library: String,
    val muscleGroup: String,
    val durationSec: Int,
    val calories: Int,
    val completedAt: Long,
)

data class WebSyncPayload(
    val userId: String,
    val tasks: List<SyncTaskRecord>,
    val water: List<SyncWaterRecord>,
    val exercises: List<SyncExerciseRecord>,
)

class RoutineLocalStore(context: Context) {

    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun saveStorageValue(key: String, value: String) {
        prefs.edit().putString(PREFIX_WEB + key, value).apply()
    }

    fun getStorageValue(key: String): String? = prefs.getString(PREFIX_WEB + key, null)

    fun removeStorageValue(key: String) {
        prefs.edit().remove(PREFIX_WEB + key).apply()
    }

    fun clearWebStorage() {
        val editor = prefs.edit()
        for (key in prefs.all.keys) {
            if (key.startsWith(PREFIX_WEB)) {
                editor.remove(key)
            }
        }
        editor.apply()
    }

    fun getOrCreateDeviceId(): String {
        val existing = prefs.getString(KEY_DEVICE_ID, null)
        if (!existing.isNullOrBlank()) return existing
        val created = "android_${java.util.UUID.randomUUID().toString().take(12)}"
        prefs.edit().putString(KEY_DEVICE_ID, created).apply()
        return created
    }

    fun getActiveUserId(): String {
        val rawDb = prefs.getString(PREFIX_WEB + KEY_ROUTINE_DB, null)
        if (!rawDb.isNullOrBlank()) {
            try {
                val root = JSONObject(rawDb)
                val username = root.optJSONObject("user")?.optString("username", "")?.trim()
                if (!username.isNullOrEmpty()) return sanitizeDocSegment(username)
            } catch (_: Exception) {
            }
        }
        val rawSession = prefs.getString(PREFIX_WEB + KEY_ACTIVE_SESSION_USER, null)
        if (!rawSession.isNullOrBlank()) {
            try {
                val obj = JSONObject(rawSession)
                val username = obj.optString("username", "").trim()
                if (username.isNotEmpty()) return sanitizeDocSegment(username)
            } catch (_: Exception) {
                return sanitizeDocSegment(rawSession)
            }
        }
        return "default_user"
    }

    fun getAdhkarReminderConfig(): AdhkarReminderConfig {
        val raw = prefs.getString(PREFIX_WEB + KEY_ADHKAR_REMINDERS, null)
            ?: return AdhkarReminderConfig()
        return try {
            val json = JSONObject(raw)
            AdhkarReminderConfig(
                morningEnabled = json.optBoolean("morningEnabled", false),
                morningTime = sanitizeTime(json.optString("morningTime", "06:00"), "06:00"),
                eveningEnabled = json.optBoolean("eveningEnabled", false),
                eveningTime = sanitizeTime(json.optString("eveningTime", "17:30"), "17:30"),
                soundEnabled = json.optBoolean("soundEnabled", true),
            )
        } catch (_: Exception) {
            AdhkarReminderConfig()
        }
    }

    fun getRoutineSnapshot(): RoutineSnapshot {
        val raw = prefs.getString(PREFIX_WEB + KEY_ROUTINE_DB, null)
            ?: return RoutineSnapshot()
        return try {
            val root = JSONObject(raw)
            val userObj = root.optJSONObject("user")
            val prefsObj = root.optJSONObject("preferences")
            val routinesArray = root.optJSONArray("routines")

            val parsedRoutines = buildList {
                if (routinesArray != null) {
                    for (i in 0 until routinesArray.length()) {
                        val item = routinesArray.optJSONObject(i) ?: continue
                        val id = item.optString("id", "").trim()
                        val title = item.optString("title", "").trim()
                        val time = sanitizeTime(item.optString("scheduledTime", ""), "")
                        val enabled = item.optBoolean("enabled", true)
                        val daysArr = item.optJSONArray("daysOfWeek")
                        val days = buildList {
                            if (daysArr != null) {
                                for (j in 0 until daysArr.length()) {
                                    add(daysArr.optInt(j, -1))
                                }
                            }
                        }.filter { it in 0..6 }

                        if (id.isNotEmpty() && title.isNotEmpty() && time.isNotEmpty() && days.isNotEmpty()) {
                            add(
                                RoutineReminderItem(
                                    id = id,
                                    title = title,
                                    scheduledTime = time,
                                    daysOfWeek = days,
                                    enabled = enabled,
                                )
                            )
                        }
                    }
                }
            }

            RoutineSnapshot(
                notificationsEnabled = prefsObj?.optBoolean("notificationsEnabled", true) ?: true,
                isDarkTheme = prefsObj?.optString("theme", "light") == "dark",
                gender = userObj?.optString("gender", "male") ?: "male",
                routines = parsedRoutines,
            )
        } catch (_: Exception) {
            RoutineSnapshot()
        }
    }

    fun extractSyncPayload(rawJsonOverride: String? = null): WebSyncPayload? {
        val raw = rawJsonOverride ?: prefs.getString(PREFIX_WEB + KEY_ROUTINE_DB, null) ?: return null
        return try {
            val root = JSONObject(raw)
            val userId = getActiveUserId()
            val logsObj = root.optJSONObject("logs") ?: JSONObject()
            val defaultWaterGoal = root.optJSONObject("preferences")?.optInt("dailyWaterGoal", 8) ?: 8

            // Index completion maps by taskId across all date keys
            val completedDatesByTask = mutableMapOf<String, MutableList<String>>()
            val completedStepsByTask = mutableMapOf<String, MutableMap<String, List<String>>>()
            val completedTsByTask = mutableMapOf<String, MutableMap<String, Long>>()
            val waterList = mutableListOf<SyncWaterRecord>()

            val dateKeys = logsObj.keys()
            while (dateKeys.hasNext()) {
                val dateKey = dateKeys.next()
                val log = logsObj.optJSONObject(dateKey) ?: continue

                // Water entry per date
                val waterGlasses = log.optInt("waterGlasses", 0)
                val waterGoal = log.optInt("waterGoal", defaultWaterGoal)
                waterList.add(
                    SyncWaterRecord(
                        docId = "${userId}__${dateKey}",
                        userId = userId,
                        dateKey = dateKey,
                        waterGlasses = waterGlasses,
                        waterGoal = waterGoal,
                    )
                )

                // Completed tasks per date
                val compArr = log.optJSONArray("completedRoutineIds")
                if (compArr != null) {
                    for (i in 0 until compArr.length()) {
                        val taskId = compArr.optString(i, "").trim()
                        if (taskId.isNotEmpty()) {
                            completedDatesByTask.getOrPut(taskId) { mutableListOf() }.add(dateKey)
                        }
                    }
                }

                // Completed steps per task per date
                val stepsObj = log.optJSONObject("completedStepIds")
                if (stepsObj != null) {
                    val stepTaskKeys = stepsObj.keys()
                    while (stepTaskKeys.hasNext()) {
                        val taskId = stepTaskKeys.next()
                        val stepArr = stepsObj.optJSONArray(taskId) ?: continue
                        val list = buildList {
                            for (i in 0 until stepArr.length()) {
                                val s = stepArr.optString(i, "")
                                if (s.isNotEmpty()) add(s)
                            }
                        }
                        if (list.isNotEmpty()) {
                            completedStepsByTask.getOrPut(taskId) { mutableMapOf() }[dateKey] = list
                        }
                    }
                }

                // Completed timestamps
                val tsObj = log.optJSONObject("completedTimestamps")
                if (tsObj != null) {
                    val tsKeys = tsObj.keys()
                    while (tsKeys.hasNext()) {
                        val taskId = tsKeys.next()
                        val ts = tsObj.optLong(taskId, 0L)
                        if (ts > 0L) {
                            completedTsByTask.getOrPut(taskId) { mutableMapOf() }[dateKey] = ts
                        }
                    }
                }
            }

            // Tasks (routines)
            val tasksList = mutableListOf<SyncTaskRecord>()
            val routinesArr = root.optJSONArray("routines")
            if (routinesArr != null) {
                for (i in 0 until routinesArr.length()) {
                    val item = routinesArr.optJSONObject(i) ?: continue
                    val id = item.optString("id", "").trim()
                    if (id.isEmpty()) continue

                    val daysArr = item.optJSONArray("daysOfWeek")
                    val days = buildList {
                        if (daysArr != null) {
                            for (j in 0 until daysArr.length()) {
                                add(daysArr.optInt(j, -1))
                            }
                        }
                    }.filter { it in 0..6 }

                    val stepsArr = item.optJSONArray("steps")
                    val steps = buildList {
                        if (stepsArr != null) {
                            for (j in 0 until stepsArr.length()) {
                                val sObj = stepsArr.optJSONObject(j) ?: continue
                                add(
                                    mapOf(
                                        "id" to sObj.optString("id", ""),
                                        "label" to sObj.optString("label", ""),
                                    )
                                )
                            }
                        }
                    }

                    tasksList.add(
                        SyncTaskRecord(
                            id = id,
                            userId = userId,
                            title = item.optString("title", ""),
                            category = item.optString("category", "SELF_CARE"),
                            block = item.optString("block", "morning"),
                            scheduledTime = item.optString("scheduledTime", "08:00"),
                            durationMinutes = item.optInt("durationMinutes", 15),
                            iconName = item.optString("iconName", "Sparkles"),
                            enabled = item.optBoolean("enabled", true),
                            order = item.optInt("order", i + 1),
                            daysOfWeek = days,
                            steps = steps,
                            notes = item.optString("notes", ""),
                            createdAt = item.optString("createdAt", ""),
                            completedDates = (completedDatesByTask[id] ?: emptyList()).sorted(),
                            completedStepsByDate = completedStepsByTask[id] ?: emptyMap(),
                            completedTimestamps = completedTsByTask[id] ?: emptyMap(),
                        )
                    )
                }
            }

            // Exercises (workoutLogs)
            val exercisesList = mutableListOf<SyncExerciseRecord>()
            val workoutsArr = root.optJSONArray("workoutLogs")
            if (workoutsArr != null) {
                for (i in 0 until workoutsArr.length()) {
                    val w = workoutsArr.optJSONObject(i) ?: continue
                    val id = w.optString("id", "").trim()
                    if (id.isEmpty()) continue
                    exercisesList.add(
                        SyncExerciseRecord(
                            id = id,
                            userId = userId,
                            date = w.optString("date", ""),
                            exerciseId = w.optString("exerciseId", ""),
                            exerciseName = w.optString("exerciseName", ""),
                            library = w.optString("library", "STRENGTH"),
                            muscleGroup = w.optString("muscleGroup", "FULL_BODY"),
                            durationSec = w.optInt("durationSec", 0),
                            calories = w.optInt("calories", 0),
                            completedAt = w.optLong("completedAt", 0L),
                        )
                    )
                }
            }

            WebSyncPayload(
                userId = userId,
                tasks = tasksList,
                water = waterList,
                exercises = exercisesList,
            )
        } catch (_: Exception) {
            null
        }
    }

    /**
     * Merges remote tasks, water logs, and exercise logs into the local routineher_local_db_v2 JSON.
     * Returns the updated JSON string ONLY if changes occurred compared to current local JSON.
     */
    fun mergeRemoteCollectionsIntoLocalDb(
        remoteTasks: List<SyncTaskRecord>?,
        remoteWater: List<SyncWaterRecord>?,
        remoteExercises: List<SyncExerciseRecord>?,
    ): String? {
        val raw = prefs.getString(PREFIX_WEB + KEY_ROUTINE_DB, null) ?: return null
        return try {
            val root = JSONObject(raw)
            val logsObj = root.optJSONObject("logs") ?: JSONObject().also { root.put("logs", it) }
            val defaultGoal = root.optJSONObject("preferences")?.optInt("dailyWaterGoal", 8) ?: 8
            var changed = false

            // 1. Merge tasks & completion state
            if (remoteTasks != null && remoteTasks.isNotEmpty()) {
                val newRoutinesArr = JSONArray()
                remoteTasks.sortedBy { it.order }.forEach { task ->
                    val rObj = JSONObject().apply {
                        put("id", task.id)
                        put("title", task.title)
                        put("category", task.category)
                        put("block", task.block)
                        put("scheduledTime", task.scheduledTime)
                        put("durationMinutes", task.durationMinutes)
                        put("iconName", task.iconName)
                        put("enabled", task.enabled)
                        put("order", task.order)
                        put("daysOfWeek", JSONArray(task.daysOfWeek))
                        val stepsJson = JSONArray()
                        task.steps.forEach { step ->
                            stepsJson.put(
                                JSONObject().apply {
                                    put("id", step["id"] ?: "")
                                    put("label", step["label"] ?: "")
                                }
                            )
                        }
                        put("steps", stepsJson)
                        put("notes", task.notes)
                        put("createdAt", task.createdAt)
                    }
                    newRoutinesArr.put(rObj)
                }

                val oldRoutinesStr = root.optJSONArray("routines")?.toString() ?: "[]"
                if (oldRoutinesStr != newRoutinesArr.toString()) {
                    root.put("routines", newRoutinesArr)
                    changed = true
                }

                // Rebuild per-date completedRoutineIds / completedStepIds / completedTimestamps for known tasks
                val allRemoteDateKeys = mutableSetOf<String>()
                remoteTasks.forEach { t ->
                    allRemoteDateKeys.addAll(t.completedDates)
                    allRemoteDateKeys.addAll(t.completedStepsByDate.keys)
                    allRemoteDateKeys.addAll(t.completedTimestamps.keys)
                }

                for (dateKey in allRemoteDateKeys) {
                    val log = logsObj.optJSONObject(dateKey) ?: createEmptyLogJson(dateKey, defaultGoal).also {
                        logsObj.put(dateKey, it)
                    }

                    val desiredCompletedIds = remoteTasks
                        .filter { it.completedDates.contains(dateKey) }
                        .map { it.id }
                    val newCompArr = JSONArray(desiredCompletedIds)
                    if (log.optJSONArray("completedRoutineIds")?.toString() != newCompArr.toString()) {
                        log.put("completedRoutineIds", newCompArr)
                        changed = true
                    }

                    val newStepsObj = JSONObject()
                    val newTsObj = JSONObject()
                    remoteTasks.forEach { task ->
                        task.completedStepsByDate[dateKey]?.let { stepIds ->
                            if (stepIds.isNotEmpty()) {
                                newStepsObj.put(task.id, JSONArray(stepIds))
                            }
                        }
                        task.completedTimestamps[dateKey]?.let { ts ->
                            if (ts > 0L) {
                                newTsObj.put(task.id, ts)
                            }
                        }
                    }

                    if (log.optJSONObject("completedStepIds")?.toString() != newStepsObj.toString()) {
                        log.put("completedStepIds", newStepsObj)
                        changed = true
                    }
                    if (log.optJSONObject("completedTimestamps")?.toString() != newTsObj.toString()) {
                        log.put("completedTimestamps", newTsObj)
                        changed = true
                    }
                }
            }

            // 2. Merge water logs
            if (remoteWater != null && remoteWater.isNotEmpty()) {
                for (w in remoteWater) {
                    val log = logsObj.optJSONObject(w.dateKey) ?: createEmptyLogJson(w.dateKey, w.waterGoal).also {
                        logsObj.put(w.dateKey, it)
                        changed = true
                    }
                    if (log.optInt("waterGlasses", 0) != w.waterGlasses) {
                        log.put("waterGlasses", w.waterGlasses)
                        changed = true
                    }
                    if (w.waterGoal > 0 && log.optInt("waterGoal", defaultGoal) != w.waterGoal) {
                        log.put("waterGoal", w.waterGoal)
                        changed = true
                    }
                }
            }

            // 3. Merge exercises (workoutLogs)
            if (remoteExercises != null) {
                val newWorkoutsArr = JSONArray()
                remoteExercises
                    .sortedByDescending { it.completedAt }
                    .forEach { ex ->
                        newWorkoutsArr.put(
                            JSONObject().apply {
                                put("id", ex.id)
                                put("date", ex.date)
                                put("exerciseId", ex.exerciseId)
                                put("exerciseName", ex.exerciseName)
                                put("library", ex.library)
                                put("muscleGroup", ex.muscleGroup)
                                put("durationSec", ex.durationSec)
                                put("calories", ex.calories)
                                put("completedAt", ex.completedAt)
                            }
                        )
                    }

                val oldWorkoutsStr = root.optJSONArray("workoutLogs")?.toString() ?: "[]"
                if (oldWorkoutsStr != newWorkoutsArr.toString() && (remoteExercises.isNotEmpty() || oldWorkoutsStr != "[]")) {
                    root.put("workoutLogs", newWorkoutsArr)
                    changed = true
                }
            }

            if (!changed) return null
            val merged = root.toString()
            saveStorageValue(KEY_ROUTINE_DB, merged)
            merged
        } catch (_: Exception) {
            null
        }
    }

    fun isDarkTheme(): Boolean = getRoutineSnapshot().isDarkTheme

    private fun createEmptyLogJson(dateKey: String, waterGoal: Int): JSONObject =
        JSONObject().apply {
            put("dateKey", dateKey)
            put("completedRoutineIds", JSONArray())
            put("skippedRoutineIds", JSONArray())
            put("postponedRoutineIds", JSONArray())
            put("completedTimestamps", JSONObject())
            put("completedStepIds", JSONObject())
            put("waterGlasses", 0)
            put("waterGoal", waterGoal)
            put("reflection", "")
        }

    private fun sanitizeTime(raw: String, fallback: String): String {
        val trimmed = raw.trim()
        return if (TIME_REGEX.matches(trimmed)) trimmed else fallback
    }

    private fun sanitizeDocSegment(raw: String): String =
        raw.trim().replace(Regex("[^a-zA-Z0-9_-]"), "_").ifBlank { "default_user" }

    companion object {
        private const val PREFS_NAME = "yawmi_native_store"
        private const val PREFIX_WEB = "web_"
        private const val KEY_DEVICE_ID = "native_device_id"
        const val KEY_ADHKAR_REMINDERS = "routineher_adhkar_reminders_v1"
        const val KEY_ROUTINE_DB = "routineher_local_db_v2"
        const val KEY_ACTIVE_SESSION_USER = "smart_salary_active_session_user"
        private val TIME_REGEX = Regex("^\\d{2}:\\d{2}$")
    }
}
