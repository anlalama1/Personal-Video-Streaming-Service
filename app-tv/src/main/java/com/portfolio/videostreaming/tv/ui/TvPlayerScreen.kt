package com.portfolio.videostreaming.tv.ui

import android.util.Log
import androidx.annotation.OptIn
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.DefaultHttpDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.ui.PlayerView
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.network.PlaySessionRequest
import com.portfolio.videostreaming.core.data.network.StreamingApi
import androidx.core.net.toUri

private val cloudFrontCookieNames = setOf(
    "CloudFront-Policy",
    "CloudFront-Signature",
    "CloudFront-Key-Pair-Id"
)

@OptIn(UnstableApi::class)
@Composable
fun TvPlayerScreen(
    video: MediaFile,
    tvDeviceCode: String?,
    onBack: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val exoPlayer = remember(video.id) { ExoPlayer.Builder(context).build() }
    var isBuffering by remember(video.id) { mutableStateOf(true) }
    var playbackError by remember(video.id) { mutableStateOf<String?>(null) }

    DisposableEffect(exoPlayer) {
        val listener = object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                isBuffering = playbackState == Player.STATE_BUFFERING
            }

            override fun onPlayerError(error: PlaybackException) {
                Log.e("TvPlayerScreen", "Video playback failed", error)
                isBuffering = false
                playbackError = "Video playback failed (${error.errorCodeName})."
            }
        }
        exoPlayer.addListener(listener)
        onDispose {
            exoPlayer.removeListener(listener)
            exoPlayer.release()
        }
    }

    LaunchedEffect(video.id, tvDeviceCode) {
        isBuffering = true
        playbackError = null
        try {
            val request = PlaySessionRequest(
                videoId = video.id,
                familyId = video.familyId,
                tenantId = video.tenantId
            )
            val session = if (tvDeviceCode.isNullOrBlank()) {
                StreamingApi.service.createPlaySession(request)
            } else {
                StreamingApi.service.createTvPlaySession(tvDeviceCode, request)
            }
            val cookiesHeader = session.signedCookies
                .filterKeys { it in cloudFrontCookieNames }
                .entries.joinToString("; ") { "${it.key}=${it.value}" }
            check(cookiesHeader.isNotBlank()) { "Playback authorization returned no signed cookies." }
            check(session.playbackUrl.isNotBlank()) { "Playback authorization returned no media URL." }

            val httpDataSourceFactory = DefaultHttpDataSource.Factory()
                .setAllowCrossProtocolRedirects(true)
                .setDefaultRequestProperties(mapOf("Cookie" to cookiesHeader))
            val mediaSourceFactory = DefaultMediaSourceFactory(context)
                .setDataSourceFactory(httpDataSourceFactory)
            exoPlayer.setMediaSource(
                mediaSourceFactory.createMediaSource(MediaItem.fromUri(session.playbackUrl.toUri()))
            )
            exoPlayer.prepare()
            exoPlayer.playWhenReady = true
        } catch (error: Exception) {
            Log.e("TvPlayerScreen", "Unable to authorize video playback", error)
            isBuffering = false
            playbackError = error.localizedMessage
                ?.takeIf { it.isNotBlank() }
                ?: "Unable to authorize video playback. Please try again."
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color.Black)
    ) {
        AndroidView(
            factory = { ctx ->
                PlayerView(ctx).apply {
                    player = exoPlayer
                    useController = true
                    keepScreenOn = true
                }
            },
            modifier = Modifier.fillMaxSize()
        )

        if (isBuffering && playbackError == null) {
            CircularProgressIndicator(
                modifier = Modifier.align(Alignment.Center),
                color = Color(0xFFF59E0B)
            )
        }

        playbackError?.let { error ->
            Column(
                modifier = Modifier.align(Alignment.Center).padding(32.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text(error, color = Color.White, fontSize = 18.sp)
                Button(
                    onClick = onBack,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B))
                ) {
                    Text("Back to Library", color = Color(0xFF0C0A09))
                }
            }
        }

        Button(
            onClick = onBack,
            modifier = Modifier.align(Alignment.TopStart).padding(24.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xAA1C1917))
        ) {
            Text("← Back to Library", color = Color(0xFFF59E0B), fontSize = 12.sp)
        }
    }
}
