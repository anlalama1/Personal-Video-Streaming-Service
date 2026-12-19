package com.portfolio.videostreaming.tv

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.lifecycle.viewmodel.compose.viewModel
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.viewmodel.AuthViewModel
import com.portfolio.videostreaming.core.data.viewmodel.MediaBrowserViewModel
import com.portfolio.videostreaming.tv.ui.TvAuthScreen
import com.portfolio.videostreaming.tv.ui.TvHomeScreen
import com.portfolio.videostreaming.tv.ui.TvPlayerScreen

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
    val isSignedIn by authViewModel.isSignedIn.collectAsState()
    val familyId by authViewModel.familyId.collectAsState()
    var selectedVideoForPlayback by remember { mutableStateOf<MediaFile?>(null) }
    var pairedTvDeviceCode by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(isSignedIn) {
        if (!isSignedIn) {
            pairedTvDeviceCode = null
        }
    }

    if (!isSignedIn || familyId.isNullOrBlank()) {
        TvAuthScreen(
            authViewModel = authViewModel,
            onPaired = { deviceCode -> pairedTvDeviceCode = deviceCode }
        )
    } else if (selectedVideoForPlayback != null) {
        TvPlayerScreen(
            video = selectedVideoForPlayback!!,
            onBack = { selectedVideoForPlayback = null }
        )
    } else {
        TvHomeScreen(
            authViewModel = authViewModel,
            mediaBrowserViewModel = mediaBrowserViewModel,
            tvDeviceCode = pairedTvDeviceCode,
            onSelectVideo = { video -> selectedVideoForPlayback = video }
        )
    }
}
