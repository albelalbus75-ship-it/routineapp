package com.albahri.routineapp

import android.app.Application
import com.albahri.routineapp.data.FirebaseRepository
import com.albahri.routineapp.notifications.NotificationHelper
import com.albahri.routineapp.notifications.ReminderScheduler
import com.google.firebase.FirebaseApp

class YawmiApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        FirebaseApp.initializeApp(this)
        FirebaseRepository.getInstance(this)
        NotificationHelper.createNotificationChannels(this)
        ReminderScheduler.syncAllReminders(this)
    }
}
