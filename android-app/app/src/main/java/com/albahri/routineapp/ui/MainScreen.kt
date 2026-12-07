package com.albahri.routineapp.ui

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color as AndroidColor
import android.net.Uri
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.webkit.WebViewAssetLoader
import com.albahri.routineapp.bridge.RoutineWebBridge
import com.albahri.routineapp.data.SyncStatus

private const val APP_HOST = "appassets.androidplatform.net"
private const val APP_ENTRY_URL = "https://$APP_HOST/index.html"

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun MainScreen(
    bridge: RoutineWebBridge,
    isDarkTheme: Boolean,
    syncStatus: SyncStatus,
    hasNotificationPermission: Boolean,
    onRequestNotificationPermission: () -> Unit,
    onLaunchFileChooser: (ValueCallback<Array<Uri>>) -> Unit,
    onWebViewReady: (WebView) -> Unit,
) {
    val context = LocalContext.current
    var isPageLoading by remember { mutableStateOf(true) }
    var permissionBannerDismissed by remember { mutableStateOf(false) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    val assetLoader = remember(context) {
        val assetsHandler = WebViewAssetLoader.AssetsPathHandler(context)
        WebViewAssetLoader.Builder()
            .setDomain(APP_HOST)
            .addPathHandler("/") { path ->
                val cleanPath = path.trimStart('/').ifEmpty { "index.html" }
                assetsHandler.handle("www/$cleanPath")
            }
            .build()
    }

    BackHandler(enabled = true) {
        val wv = webViewRef
        if (wv != null) {
            wv.evaluateJavascript(
                "(function(){ return !!(window.__androidHandleBack && window.__androidHandleBack()); })();"
            ) { result ->
                val handledByApp = result?.trim() == "true"
                if (!handledByApp) {
                    if (wv.canGoBack()) {
                        wv.goBack()
                    } else {
                        (context as? android.app.Activity)?.finish()
                    }
                }
            }
        } else {
            (context as? android.app.Activity)?.finish()
        }
    }

    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
        Surface(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .systemBarsPadding()
                .imePadding(),
            color = MaterialTheme.colorScheme.background,
        ) {
            Column(modifier = Modifier.fillMaxSize()) {
                // Sleek cloud sync / offline banner when offline or syncing pending writes
                AnimatedVisibility(
                    visible = !syncStatus.isOnline || syncStatus.hasPendingWrites || syncStatus.isSyncing,
                    enter = fadeIn(),
                    exit = fadeOut(),
                ) {
                    val statusColor = when {
                        !syncStatus.isOnline -> Color(0xFFD97706)
                        syncStatus.isSyncing -> Color(0xFF0D9488)
                        else -> Color(0xFF2563EB)
                    }
                    val statusText = when {
                        !syncStatus.isOnline && syncStatus.hasPendingWrites ->
                            "وضع عدم الاتصال — التغييرات محفوظة محلياً وستتزامن تلقائياً عند عودة الإنترنت"
                        !syncStatus.isOnline ->
                            "وضع عدم الاتصال — يتم استخدام البيانات المحفوظة محلياً"
                        syncStatus.isSyncing ->
                            "جاري المزامنة الفورية مع السحابة..."
                        else ->
                            "توجد تغييرات بانتظار المزامنة..."
                    }
                    Surface(
                        color = statusColor.copy(alpha = 0.14f),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(statusColor)
                            )
                            Text(
                                text = statusText,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Medium,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                        }
                    }
                }

                AnimatedVisibility(
                    visible = !hasNotificationPermission && !permissionBannerDismissed,
                    enter = fadeIn(),
                    exit = fadeOut(),
                ) {
                    Surface(
                        color = if (isDarkTheme) Color(0xFF132A27) else Color(0xFFE6F7F5),
                        tonalElevation = 2.dp,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "تفعيل التنبيهات اليومية",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onSurface,
                                )
                                Text(
                                    text = "لتلقي تذكيرات الأذكار والروتين اليومي في موعدها",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                TextButton(onClick = { permissionBannerDismissed = true }) {
                                    Text("لاحقاً", fontSize = 12.sp)
                                }
                                Button(
                                    onClick = onRequestNotificationPermission,
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = Color(0xFF0D9488),
                                        contentColor = Color.White,
                                    ),
                                ) {
                                    Text("تفعيل", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }

                Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                    AndroidView(
                        modifier = Modifier.fillMaxSize(),
                        factory = { ctx ->
                            WebView(ctx).apply {
                                layoutParams = ViewGroup.LayoutParams(
                                    ViewGroup.LayoutParams.MATCH_PARENT,
                                    ViewGroup.LayoutParams.MATCH_PARENT
                                )
                                setBackgroundColor(
                                    if (isDarkTheme) AndroidColor.parseColor("#0F1215")
                                    else AndroidColor.parseColor("#F7F8FA")
                                )
                                overScrollMode = WebView.OVER_SCROLL_NEVER

                                settings.apply {
                                    javaScriptEnabled = true
                                    domStorageEnabled = true
                                    @Suppress("DEPRECATION")
                                    databaseEnabled = true
                                    allowFileAccess = true
                                    allowContentAccess = true
                                    loadsImagesAutomatically = true
                                    mediaPlaybackRequiresUserGesture = false
                                    mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                                    cacheMode = WebSettings.LOAD_CACHE_ELSE_NETWORK
                                    useWideViewPort = true
                                    loadWithOverviewMode = true
                                    setSupportZoom(false)
                                    builtInZoomControls = false
                                    displayZoomControls = false
                                }

                                CookieManager.getInstance().setAcceptCookie(true)
                                CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

                                addJavascriptInterface(bridge, "AndroidBridge")

                                webViewClient = object : WebViewClient() {
                                    override fun shouldInterceptRequest(
                                        view: WebView?,
                                        request: WebResourceRequest?,
                                    ): WebResourceResponse? {
                                        val uri = request?.url ?: return null
                                        if (uri.host == APP_HOST) {
                                            return assetLoader.shouldInterceptRequest(uri)
                                        }
                                        return super.shouldInterceptRequest(view, request)
                                    }

                                    override fun shouldOverrideUrlLoading(
                                        view: WebView?,
                                        request: WebResourceRequest?,
                                    ): Boolean {
                                        val uri = request?.url ?: return false
                                        if (uri.host == APP_HOST) {
                                            return false
                                        }
                                        return try {
                                            val intent = Intent(Intent.ACTION_VIEW, uri).apply {
                                                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                            }
                                            ctx.startActivity(intent)
                                            true
                                        } catch (_: Exception) {
                                            true
                                        }
                                    }

                                    override fun onPageFinished(view: WebView?, url: String?) {
                                        super.onPageFinished(view, url)
                                        isPageLoading = false
                                        CookieManager.getInstance().flush()
                                    }
                                }

                                webChromeClient = object : WebChromeClient() {
                                    override fun onShowFileChooser(
                                        webView: WebView?,
                                        filePathCallback: ValueCallback<Array<Uri>>?,
                                        fileChooserParams: FileChooserParams?,
                                    ): Boolean {
                                        if (filePathCallback == null) return false
                                        onLaunchFileChooser(filePathCallback)
                                        return true
                                    }
                                }

                                webViewRef = this
                                onWebViewReady(this)
                                loadUrl(APP_ENTRY_URL)
                            }
                        },
                        update = { wv ->
                            wv.setBackgroundColor(
                                if (isDarkTheme) AndroidColor.parseColor("#0F1215")
                                else AndroidColor.parseColor("#F7F8FA")
                            )
                        },
                    )

                    androidx.compose.animation.AnimatedVisibility(
                        visible = isPageLoading,
                        enter = fadeIn(),
                        exit = fadeOut(),
                        modifier = Modifier.fillMaxSize(),
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(MaterialTheme.colorScheme.background),
                            contentAlignment = Alignment.Center,
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center,
                            ) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(38.dp),
                                    color = Color(0xFF0D9488),
                                    strokeWidth = 3.dp,
                                )
                                Spacer(modifier = Modifier.height(14.dp))
                                Text(
                                    text = "جاري تجهيز يومي...",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
