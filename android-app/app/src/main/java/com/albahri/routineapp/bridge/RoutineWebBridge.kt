package com.albahri.routineapp.bridge

import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.webkit.JavascriptInterface
import androidx.core.content.FileProvider
import com.albahri.routineapp.BuildConfig
import com.albahri.routineapp.data.FirebaseRepository
import com.albahri.routineapp.notifications.NotificationHelper
import com.albahri.routineapp.notifications.ReminderScheduler
import com.albahri.routineapp.storage.RoutineLocalStore
import org.json.JSONObject
import java.io.File
import java.util.concurrent.atomic.AtomicInteger

class RoutineWebBridge(
    private val context: Context,
    private val store: RoutineLocalStore,
    private val firebaseRepository: FirebaseRepository,
    private val onRequestNotificationPermission: () -> Unit,
    private val onThemeChanged: (Boolean) -> Unit,
) {
    private val mainHandler = Handler(Looper.getMainLooper())
    private val notificationCounter = AtomicInteger(4000)

    @JavascriptInterface
    fun onLocalStorageChanged(key: String, value: String) {
        store.saveStorageValue(key, value)
        when (key) {
            RoutineLocalStore.KEY_ADHKAR_REMINDERS -> {
                ReminderScheduler.syncAllReminders(context)
            }
            RoutineLocalStore.KEY_ROUTINE_DB -> {
                ReminderScheduler.syncAllReminders(context)
                val isDark = store.isDarkTheme()
                mainHandler.post { onThemeChanged(isDark) }
                firebaseRepository.syncFromWebState(value)
            }
            RoutineLocalStore.KEY_ACTIVE_SESSION_USER -> {
                firebaseRepository.syncFromWebState()
            }
        }
    }

    @JavascriptInterface
    fun onLocalStorageRemoved(key: String) {
        store.removeStorageValue(key)
        if (key == RoutineLocalStore.KEY_ADHKAR_REMINDERS || key == RoutineLocalStore.KEY_ROUTINE_DB) {
            ReminderScheduler.syncAllReminders(context)
        }
    }

    @JavascriptInterface
    fun onLocalStorageCleared() {
        store.clearWebStorage()
        ReminderScheduler.syncAllReminders(context)
    }

    @JavascriptInterface
    fun triggerManualSync() {
        firebaseRepository.flushPendingOfflineSync()
    }

    @JavascriptInterface
    fun getSyncStatusJson(): String {
        val status = firebaseRepository.syncStatus.value
        return JSONObject().apply {
            put("isOnline", status.isOnline)
            put("isSyncing", status.isSyncing)
            put("hasPendingWrites", status.hasPendingWrites)
            put("lastSyncedAt", status.lastSyncedAt)
            put("tasksCount", status.tasksCount)
            put("waterCount", status.waterCount)
            put("exercisesCount", status.exercisesCount)
            put("databaseId", FirebaseRepository.DATABASE_ID)
            put("projectId", FirebaseRepository.PROJECT_ID)
        }.toString()
    }

    @JavascriptInterface
    fun hasNotificationPermission(): Boolean {
        return NotificationHelper.hasNotificationPermission(context)
    }

    @JavascriptInterface
    fun requestNotificationPermission() {
        mainHandler.post {
            onRequestNotificationPermission()
        }
    }

    @JavascriptInterface
    fun showNotification(title: String, body: String, tag: String) {
        val channelId = if (tag.contains("hisn", ignoreCase = true) || tag.contains("adhkar", ignoreCase = true)) {
            NotificationHelper.CHANNEL_ADHKAR
        } else {
            NotificationHelper.CHANNEL_GENERAL
        }
        val id = if (tag.isNotBlank()) tag.hashCode() else notificationCounter.incrementAndGet()
        NotificationHelper.showNotification(
            context = context,
            channelId = channelId,
            notificationId = id,
            title = title.ifBlank { "يومي" },
            body = body,
        )
    }

    @JavascriptInterface
    fun exportBackupJson(filename: String, jsonContent: String) {
        mainHandler.post {
            try {
                val safeName = filename
                    .replace(Regex("[^a-zA-Z0-9._-]"), "_")
                    .ifBlank { "yawmi-backup.json" }
                val backupsDir = File(context.cacheDir, "backups").apply { mkdirs() }
                val outFile = File(backupsDir, safeName)
                outFile.writeText(jsonContent, Charsets.UTF_8)

                val uri = FileProvider.getUriForFile(
                    context,
                    "${BuildConfig.APPLICATION_ID}.fileprovider",
                    outFile
                )

                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "application/json"
                    putExtra(Intent.EXTRA_STREAM, uri)
                    putExtra(Intent.EXTRA_SUBJECT, safeName)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }

                val chooser = Intent.createChooser(shareIntent, "حفظ أو مشاركة النسخة الاحتياطية").apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(chooser)
            } catch (_: Exception) {
            }
        }
    }

    @JavascriptInterface
    fun vibrate(durationMs: Long) {
        val clamped = durationMs.coerceIn(10L, 300L)
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                manager.defaultVibrator.vibrate(
                    VibrationEffect.createOneShot(clamped, VibrationEffect.DEFAULT_AMPLITUDE)
                )
            } else {
                @Suppress("DEPRECATION")
                val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(
                        VibrationEffect.createOneShot(clamped, VibrationEffect.DEFAULT_AMPLITUDE)
                    )
                } else {
                    @Suppress("DEPRECATION")
                    vibrator.vibrate(clamped)
                }
            }
        } catch (_: Exception) {
        }
    }

    @JavascriptInterface
    fun getAppVersionCode(): Int {
        return BuildConfig.VERSION_CODE
    }

    @JavascriptInterface
    fun getAppVersionName(): String {
        return BuildConfig.VERSION_NAME
    }

    @JavascriptInterface
    fun openExternalUrl(url: String) {
        val clean = url.trim()
        if (clean.isEmpty()) return
        mainHandler.post {
            try {
                val intent = Intent(Intent.ACTION_VIEW, android.net.Uri.parse(clean)).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (_: Exception) {
            }
        }
    }

    @JavascriptInterface
    fun isOffline(): Boolean {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = cm.activeNetwork ?: return true
        val caps = cm.getNetworkCapabilities(network) ?: return true
        return !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }
}
