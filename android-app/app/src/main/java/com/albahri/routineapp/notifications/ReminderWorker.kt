package com.albahri.routineapp.notifications

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters

class ReminderWorker(
    appContext: Context,
    workerParams: WorkerParameters,
) : Worker(appContext, workerParams) {

    override fun doWork(): Result {
        NotificationHelper.createNotificationChannels(applicationContext)
        ReminderScheduler.syncAllReminders(applicationContext)
        return Result.success()
    }
}
