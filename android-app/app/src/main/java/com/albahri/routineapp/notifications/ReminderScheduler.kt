package com.albahri.routineapp.notifications

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import com.albahri.routineapp.storage.RoutineLocalStore
import com.albahri.routineapp.storage.RoutineReminderItem
import java.util.Calendar
import java.util.concurrent.TimeUnit
import kotlin.math.abs

object ReminderScheduler {

    const val ACTION_MORNING_ADHKAR = "com.albahri.routineapp.ACTION_MORNING_ADHKAR"
    const val ACTION_EVENING_ADHKAR = "com.albahri.routineapp.ACTION_EVENING_ADHKAR"
    const val ACTION_ROUTINE_REMINDER = "com.albahri.routineapp.ACTION_ROUTINE_REMINDER"
    const val ACTION_DAILY_CHECKIN = "com.albahri.routineapp.ACTION_DAILY_CHECKIN"

    const val EXTRA_TITLE = "extra_title"
    const val EXTRA_BODY = "extra_body"
    const val EXTRA_NOTIFICATION_ID = "extra_notification_id"
    const val EXTRA_SILENT = "extra_silent"
    const val EXTRA_ROUTINE_ID = "extra_routine_id"

    private const val REQ_MORNING_ADHKAR = 1001
    private const val REQ_EVENING_ADHKAR = 1002
    private const val REQ_DAILY_CHECKIN = 1003
    private const val MAX_ROUTINE_ALARMS = 24
    private const val WORK_NAME = "yawmi_periodic_reminder_sync"

    fun syncAllReminders(context: Context) {
        val appContext = context.applicationContext
        val store = RoutineLocalStore(appContext)
        val adhkar = store.getAdhkarReminderConfig()
        val snapshot = store.getRoutineSnapshot()

        if (adhkar.morningEnabled) {
            val triggerAt = nextDailyTriggerMillis(adhkar.morningTime)
            scheduleAlarm(
                context = appContext,
                requestCode = REQ_MORNING_ADHKAR,
                triggerAtMillis = triggerAt,
                action = ACTION_MORNING_ADHKAR,
                title = "🌅 حان وقت أذكار الصباح",
                body = "ابدأ يومك بذكر الله وطمأنينة القلب من حصن المسلم.",
                notificationId = REQ_MORNING_ADHKAR,
                silent = !adhkar.soundEnabled,
            )
        } else {
            cancelAlarm(appContext, REQ_MORNING_ADHKAR, ACTION_MORNING_ADHKAR)
        }

        if (adhkar.eveningEnabled) {
            val triggerAt = nextDailyTriggerMillis(adhkar.eveningTime)
            scheduleAlarm(
                context = appContext,
                requestCode = REQ_EVENING_ADHKAR,
                triggerAtMillis = triggerAt,
                action = ACTION_EVENING_ADHKAR,
                title = "🌆 حان وقت أذكار المساء",
                body = "حصّن مساءك بأذكار المساء المباركة من حصن المسلم.",
                notificationId = REQ_EVENING_ADHKAR,
                silent = !adhkar.soundEnabled,
            )
        } else {
            cancelAlarm(appContext, REQ_EVENING_ADHKAR, ACTION_EVENING_ADHKAR)
        }

        clearTrackedRoutineAlarms(appContext)
        if (snapshot.notificationsEnabled) {
            val scheduledCodes = mutableSetOf<String>()
            snapshot.routines
                .filter { it.enabled }
                .take(MAX_ROUTINE_ALARMS)
                .forEach { routine ->
                    val nextMillis = nextRoutineTriggerMillis(routine)
                    if (nextMillis != null) {
                        val reqCode = 2000 + (abs(routine.id.hashCode()) % 50000)
                        scheduledCodes.add(reqCode.toString())
                        scheduleAlarm(
                            context = appContext,
                            requestCode = reqCode,
                            triggerAtMillis = nextMillis,
                            action = ACTION_ROUTINE_REMINDER,
                            title = "⏰ تذكير الروتين: ${routine.title}",
                            body = "حان الآن موعد ${routine.title} — خطوة صغيرة تصنع يومك.",
                            notificationId = reqCode,
                            silent = false,
                            routineId = routine.id,
                        )
                    }
                }
            saveTrackedRoutineCodes(appContext, scheduledCodes)

            val checkInMillis = nextDailyTriggerMillis("21:00")
            val checkInBody = if (snapshot.gender == "female") {
                "راجعي إنجازك اليومي، شرب الماء، وتدوين لحظات الامتنان قبل النوم ✨"
            } else {
                "راجع إنجازك اليومي، شرب الماء، وتدوين ملاحظات اليوم قبل النوم ✨"
            }
            scheduleAlarm(
                context = appContext,
                requestCode = REQ_DAILY_CHECKIN,
                triggerAtMillis = checkInMillis,
                action = ACTION_DAILY_CHECKIN,
                title = "🌙 مراجعة روتين اليوم",
                body = checkInBody,
                notificationId = REQ_DAILY_CHECKIN,
                silent = false,
            )
        } else {
            cancelAlarm(appContext, REQ_DAILY_CHECKIN, ACTION_DAILY_CHECKIN)
        }

        ensurePeriodicSyncWorker(appContext)
    }

    private fun ensurePeriodicSyncWorker(context: Context) {
        val request = PeriodicWorkRequestBuilder<ReminderWorker>(12, TimeUnit.HOURS).build()
        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            WORK_NAME,
            ExistingPeriodicWorkPolicy.KEEP,
            request
        )
    }

    private fun scheduleAlarm(
        context: Context,
        requestCode: Int,
        triggerAtMillis: Long,
        action: String,
        title: String,
        body: String,
        notificationId: Int,
        silent: Boolean,
        routineId: String? = null,
    ) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, ReminderReceiver::class.java).apply {
            this.action = action
            putExtra(EXTRA_TITLE, title)
            putExtra(EXTRA_BODY, body)
            putExtra(EXTRA_NOTIFICATION_ID, notificationId)
            putExtra(EXTRA_SILENT, silent)
            if (routineId != null) {
                putExtra(EXTRA_ROUTINE_ID, routineId)
            }
        }

        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val canExact = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            alarmManager.canScheduleExactAlarms()
        } else {
            true
        }

        try {
            if (canExact) {
                alarmManager.setExactAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    triggerAtMillis,
                    pendingIntent
                )
            } else {
                alarmManager.setAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    triggerAtMillis,
                    pendingIntent
                )
            }
        } catch (_: SecurityException) {
            alarmManager.setAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                triggerAtMillis,
                pendingIntent
            )
        }
    }

    private fun cancelAlarm(context: Context, requestCode: Int, action: String) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, ReminderReceiver::class.java).apply {
            this.action = action
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pendingIntent != null) {
            alarmManager.cancel(pendingIntent)
            pendingIntent.cancel()
        }
    }

    private fun clearTrackedRoutineAlarms(context: Context) {
        val prefs = context.getSharedPreferences("yawmi_alarm_tracker", Context.MODE_PRIVATE)
        val existing = prefs.getStringSet("routine_codes", emptySet()) ?: emptySet()
        for (codeStr in existing) {
            codeStr.toIntOrNull()?.let { code ->
                cancelAlarm(context, code, ACTION_ROUTINE_REMINDER)
            }
        }
        prefs.edit().remove("routine_codes").apply()
    }

    private fun saveTrackedRoutineCodes(context: Context, codes: Set<String>) {
        val prefs = context.getSharedPreferences("yawmi_alarm_tracker", Context.MODE_PRIVATE)
        prefs.edit().putStringSet("routine_codes", codes).apply()
    }

    private fun nextDailyTriggerMillis(hhmm: String): Long {
        val parts = hhmm.split(":")
        val hour = parts.getOrNull(0)?.toIntOrNull()?.coerceIn(0, 23) ?: 6
        val minute = parts.getOrNull(1)?.toIntOrNull()?.coerceIn(0, 59) ?: 0

        val now = Calendar.getInstance()
        val target = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        if (target.timeInMillis <= now.timeInMillis + 2_000L) {
            target.add(Calendar.DAY_OF_YEAR, 1)
        }
        return target.timeInMillis
    }

    private fun nextRoutineTriggerMillis(routine: RoutineReminderItem): Long? {
        val parts = routine.scheduledTime.split(":")
        val hour = parts.getOrNull(0)?.toIntOrNull()?.coerceIn(0, 23) ?: return null
        val minute = parts.getOrNull(1)?.toIntOrNull()?.coerceIn(0, 59) ?: return null

        val now = Calendar.getInstance()
        for (offset in 0..7) {
            val candidate = Calendar.getInstance().apply {
                add(Calendar.DAY_OF_YEAR, offset)
                set(Calendar.HOUR_OF_DAY, hour)
                set(Calendar.MINUTE, minute)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            val jsDow = candidate.get(Calendar.DAY_OF_WEEK) - 1
            if (routine.daysOfWeek.contains(jsDow) && candidate.timeInMillis > now.timeInMillis + 2_000L) {
                return candidate.timeInMillis
            }
        }
        return null
    }
}
