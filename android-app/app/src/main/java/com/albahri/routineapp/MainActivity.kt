package com.albahri.routineapp

import android.Manifest
import android.annotation.SuppressLint
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.albahri.routineapp.bridge.RoutineWebBridge
import com.albahri.routineapp.data.FirebaseRepository
import com.albahri.routineapp.notifications.NotificationHelper
import com.albahri.routineapp.notifications.ReminderScheduler
import com.albahri.routineapp.storage.RoutineLocalStore
import com.albahri.routineapp.ui.MainScreen
import com.albahri.routineapp.ui.theme.YawmiTheme
import org.json.JSONObject

@SuppressLint("InvalidFragmentVersionForActivityResult")
class MainActivity : ComponentActivity() {

    private lateinit var store: RoutineLocalStore
    private lateinit var firebaseRepository: FirebaseRepository
    private var webView: WebView? = null
    private var pendingFileCallback: ValueCallback<Array<Uri>>? = null

    private var isDarkTheme by mutableStateOf(false)
    private var hasNotificationPermission by mutableStateOf(true)

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        hasNotificationPermission = NotificationHelper.hasNotificationPermission(this)
        if (granted) {
            ReminderScheduler.syncAllReminders(this)
        }
        webView?.evaluateJavascript(
            "window.__onAndroidNotificationPermissionResult && window.__onAndroidNotificationPermissionResult(${if (granted) "true" else "false"});",
            null
        )
    }

    private val openDocumentLauncher = registerForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri: Uri? ->
        val callback = pendingFileCallback
        pendingFileCallback = null
        if (callback != null) {
            callback.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        store = RoutineLocalStore(this)
        firebaseRepository = FirebaseRepository.getInstance(this)
        isDarkTheme = store.isDarkTheme()
        hasNotificationPermission = NotificationHelper.hasNotificationPermission(this)
        NotificationHelper.createNotificationChannels(this)

        firebaseRepository.startRealtimeSync { mergedDbJson ->
            val quoted = JSONObject.quote(mergedDbJson)
            runOnUiThread {
                webView?.evaluateJavascript(
                    "window.__applyRemoteDbSnapshot && window.__applyRemoteDbSnapshot($quoted);",
                    null
                )
            }
        }

        val bridge = RoutineWebBridge(
            context = this,
            store = store,
            firebaseRepository = firebaseRepository,
            onRequestNotificationPermission = { requestNotifications() },
            onThemeChanged = { dark -> isDarkTheme = dark },
        )

        setContent {
            val syncStatus by firebaseRepository.syncStatus.collectAsState()
            YawmiTheme(darkTheme = isDarkTheme) {
                MainScreen(
                    bridge = bridge,
                    isDarkTheme = isDarkTheme,
                    syncStatus = syncStatus,
                    hasNotificationPermission = hasNotificationPermission,
                    onRequestNotificationPermission = { requestNotifications() },
                    onLaunchFileChooser = { callback ->
                        pendingFileCallback?.onReceiveValue(null)
                        pendingFileCallback = callback
                        openDocumentLauncher.launch(arrayOf("application/json", "text/*"))
                    },
                    onWebViewReady = { wv -> webView = wv },
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        hasNotificationPermission = NotificationHelper.hasNotificationPermission(this)
        webView?.onResume()
        firebaseRepository.flushPendingOfflineSync()
    }

    override fun onPause() {
        webView?.onPause()
        CookieManager.getInstance().flush()
        super.onPause()
    }

    override fun onDestroy() {
        pendingFileCallback?.onReceiveValue(null)
        pendingFileCallback = null
        firebaseRepository.stopListeners()
        super.onDestroy()
    }

    private fun requestNotifications() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            !NotificationHelper.hasNotificationPermission(this)
        ) {
            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        } else {
            hasNotificationPermission = true
            ReminderScheduler.syncAllReminders(this)
            webView?.evaluateJavascript(
                "window.__onAndroidNotificationPermissionResult && window.__onAndroidNotificationPermissionResult(true);",
                null
            )
        }
    }
}
