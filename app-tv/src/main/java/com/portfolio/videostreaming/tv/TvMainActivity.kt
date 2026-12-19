package com.portfolio.videostreaming.tv

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import com.portfolio.videostreaming.core.data.viewmodel.AuthState
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.viewmodel.AuthViewModel
import com.portfolio.videostreaming.core.data.viewmodel.MediaBrowserViewModel
import com.portfolio.videostreaming.tv.ui.TvAuthScreen
import com.portfolio.videostreaming.tv.ui.TvHomeScreen
import com.portfolio.videostreaming.tv.ui.TvPlayerScreen
import androidx.core.content.edit

private const val TV_PAIRING_PREFERENCES = "tv_pairing"
private const val TV_DEVICE_CODE_KEY = "device_code"
private const val TV_FAMILY_ID_KEY = "family_id"
private const val TV_USER_EMAIL_KEY = "user_email"

class TvMainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val darkColorScheme = darkColorScheme(
                primary = Color(0xFFF59E0B),
                background = Color(0xFF0C0A09),
                surface = Color(0xFF1C1917),
                onPrimary = Color(0xFF0C0A09),
                onBackground = Color(0xFFFAF7F5),
                onSurface = Color(0xFFFAF7F5)
            )

            MaterialTheme(colorScheme = darkColorScheme) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    TvAppRoot()
                }
            }
        }
    }
}

@Composable
fun TvAppRoot(
    authViewModel: AuthViewModel = viewModel(),
    mediaBrowserViewModel: MediaBrowserViewModel = viewModel()
) {
    val context = LocalContext.current
    val pairingPreferences = remember(context) {
        context.getSharedPreferences(TV_PAIRING_PREFERENCES, Context.MODE_PRIVATE)
    }
    val authState by authViewModel.authState.collectAsState()
    val isSignedIn by authViewModel.isSignedIn.collectAsState()
    val familyId by authViewModel.familyId.collectAsState()
    var selectedVideoForPlayback by remember { mutableStateOf<MediaFile?>(null) }
    var pairedTvDeviceCode by remember { mutableStateOf<String?>(null) }
    var pairingStateInitialized by remember { mutableStateOf(false) }

    LaunchedEffect(authState) {
        if (pairingStateInitialized || authState == AuthState.Loading) {
            return@LaunchedEffect
        }
        if (authState == AuthState.SignedOut) {
            val savedDeviceCode = pairingPreferences.getString(TV_DEVICE_CODE_KEY, null)
            val savedFamilyId = pairingPreferences.getString(TV_FAMILY_ID_KEY, null)
            if (!savedDeviceCode.isNullOrBlank() && !savedFamilyId.isNullOrBlank()) {
                pairedTvDeviceCode = savedDeviceCode
                authViewModel.setPairedTvVault(
                    savedFamilyId,
                    pairingPreferences.getString(TV_USER_EMAIL_KEY, "").orEmpty()
                )
            }
        }
        pairingStateInitialized = true
    }

    if (!pairingStateInitialized) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator(color = Color(0xFFF59E0B))
        }
    } else if (!isSignedIn || familyId.isNullOrBlank()) {
        TvAuthScreen(
            authViewModel = authViewModel,
            onPaired = { pairedFamilyId, userEmail, deviceCode ->
                pairingPreferences.edit {
                    putString(TV_DEVICE_CODE_KEY, deviceCode)
                        .putString(TV_FAMILY_ID_KEY, pairedFamilyId)
                        .putString(TV_USER_EMAIL_KEY, userEmail)
                }
                pairedTvDeviceCode = deviceCode
                authViewModel.setPairedTvVault(pairedFamilyId, userEmail)
            }
        )
    } else if (selectedVideoForPlayback != null) {
        TvPlayerScreen(
            video = selectedVideoForPlayback!!,
            tvDeviceCode = pairedTvDeviceCode,
            onBack = { selectedVideoForPlayback = null }
        )
    } else {
        TvHomeScreen(
            authViewModel = authViewModel,
            mediaBrowserViewModel = mediaBrowserViewModel,
            tvDeviceCode = pairedTvDeviceCode,
            onSignOut = {
                pairingPreferences.edit {
                    remove(TV_DEVICE_CODE_KEY)
                        .remove(TV_FAMILY_ID_KEY)
                        .remove(TV_USER_EMAIL_KEY)
                }
                pairedTvDeviceCode = null
                authViewModel.signOut()
            },
            onSelectVideo = { video -> selectedVideoForPlayback = video }
        )
    }
}
