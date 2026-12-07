package com.albahri.routineapp.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action ?: return
        val title = intent.getStringExtra(ReminderScheduler.EXTRA_TITLE) ?: "يومي"
        val body = intent.getStringExtra(ReminderScheduler.EXTRA_BODY) ?: "تذكير بمتابعة روتينك اليومي."
        val notificationId = intent.getIntExtra(ReminderScheduler.EXTRA_NOTIFICATION_ID, 3001)
        val silent = intent.getBooleanExtra(ReminderScheduler.EXTRA_SILENT, false)

        val channelId = when (action) {
            ReminderScheduler.ACTION_MORNING_ADHKAR,
            ReminderScheduler.ACTION_EVENING_ADHKAR -> NotificationHelper.CHANNEL_ADHKAR
            ReminderScheduler.ACTION_ROUTINE_REMINDER,
            ReminderScheduler.ACTION_DAILY_CHECKIN -> NotificationHelper.CHANNEL_ROUTINES
            else -> NotificationHelper.CHANNEL_GENERAL
        }

        NotificationHelper.showNotification(
            context = context,
            channelId = channelId,
            notificationId = notificationId,
            title = title,
            body = body,
            silent = silent,
        )

        ReminderScheduler.syncAllReminders(context)
    }
}
