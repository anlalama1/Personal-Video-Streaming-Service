package com.portfolio.videostreaming.tv.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.viewmodel.AuthViewModel
import com.portfolio.videostreaming.core.data.viewmodel.MediaBrowserViewModel

private val TvGold = Color(0xFFF59E0B)
private val TvBackground = Color(0xFF0C0A09)
private val TvSurface = Color(0xFF1C1917)
private val TvText = Color(0xFFFAF7F5)

@Composable
fun TvHomeScreen(
    authViewModel: AuthViewModel,
    mediaBrowserViewModel: MediaBrowserViewModel,
    tvDeviceCode: String?,
    onSignOut: () -> Unit,
    onSelectVideo: (MediaFile) -> Unit,
    modifier: Modifier = Modifier
) {
    val familyId by authViewModel.familyId.collectAsState()
    val videoList by mediaBrowserViewModel.videoList.collectAsState()
    val genres by mediaBrowserViewModel.genres.collectAsState()
    val isLoading by mediaBrowserViewModel.isLoading.collectAsState()
    val errorMessage by mediaBrowserViewModel.errorMessage.collectAsState()
    var showSearch by remember { mutableStateOf(false) }
    var showProfile by remember { mutableStateOf(false) }

    val refreshLibrary = {
        if (tvDeviceCode.isNullOrBlank()) {
            mediaBrowserViewModel.loadVideos()
        } else {
            mediaBrowserViewModel.loadTvVideos(tvDeviceCode)
        }
    }

    LaunchedEffect(tvDeviceCode) {
        refreshLibrary()
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(TvBackground)
    ) {
        Row(Modifier.fillMaxSize()) {
            TvNavigationPanel(
                onSearch = { showSearch = true },
                onProfile = { showProfile = true }
            )

            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .padding(24.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "ALEXANDRIA+",
                        color = TvGold,
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Black
                    )
                    Text(
                        text = "Family Vault: ${familyId ?: "Unknown"}",
                        color = TvText,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                when {
                    isLoading && videoList.isEmpty() -> TvLoadingScreen(Modifier.weight(1f))
                    errorMessage != null && videoList.isEmpty() -> {
                        Column(
                            modifier = Modifier.weight(1f).fillMaxWidth().padding(32.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Text(
                                text = errorMessage ?: "Unable to load the media catalog.",
                                color = TvText,
                                fontSize = 16.sp
                            )
                            Spacer(modifier = Modifier.height(16.dp))
                            Button(
                                onClick = refreshLibrary,
                                colors = ButtonDefaults.buttonColors(containerColor = TvGold)
                            ) {
                                Text("Retry", color = TvBackground, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                    videoList.isEmpty() -> {
                        Box(
                            modifier = Modifier.weight(1f).fillMaxWidth().padding(32.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth(0.75f)
                                    .border(1.dp, TvGold, RoundedCornerShape(24.dp)),
                                colors = CardDefaults.cardColors(containerColor = TvSurface),
                                shape = RoundedCornerShape(24.dp)
                            ) {
                                Column(
                                    modifier = Modifier.padding(32.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(16.dp)
                                ) {
                                    Text(
                                        text = "Your Family Vault is Empty",
                                        color = TvGold,
                                        fontSize = 22.sp,
                                        fontWeight = FontWeight.Black
                                    )
                                    Text(
                                        text = "Use the Alexandria+ Mobile App or Desktop Web Viewer at alexandria-plus.com to upload and index your family video memories.",
                                        color = TvText,
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Medium,
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                    Button(
                                        onClick = refreshLibrary,
                                        colors = ButtonDefaults.buttonColors(containerColor = TvGold)
                                    ) {
                                        Text("Refresh Library", color = TvBackground, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                    else -> {
                        val categories = if (genres.isNotEmpty()) genres else listOf(
                            "Recently Added",
                            "Holidays, Birthdays and Special Occasions",
                            "Daily Life",
                            "Friends and Family",
                            "Milestones"
                        )

                        LazyColumn(
                            modifier = Modifier.weight(1f).fillMaxWidth(),
                            verticalArrangement = Arrangement.spacedBy(24.dp),
                            contentPadding = PaddingValues(bottom = 32.dp)
                        ) {
                            items(categories) { categoryName ->
                                val categoryVideos = if (categoryName == "Recently Added") {
                                    videoList.take(8)
                                } else {
                                    videoList.filter { it.genre.equals(categoryName, ignoreCase = true) }
                                }

                                if (categoryVideos.isNotEmpty()) {
                                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                        Text(
                                            text = categoryName,
                                            color = TvGold,
                                            fontSize = 18.sp,
                                            fontWeight = FontWeight.Black
                                        )
                                        LazyRow(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                                            items(categoryVideos, key = { it.id }) { video ->
                                                TvVideoCard(video) { onSelectVideo(video) }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        if (showSearch) {
            TvSearchDialog(
                catalog = videoList,
                onDismiss = { showSearch = false },
                onVideoSelected = onSelectVideo
            )
        }
        if (showProfile) {
            TvProfileDialog(
                authViewModel = authViewModel,
                isTvPaired = !tvDeviceCode.isNullOrBlank(),
                onDismiss = { showProfile = false },
                onSignOut = onSignOut
            )
        }
    }
}

@Composable
private fun TvVideoCard(
    video: MediaFile,
    onClick: () -> Unit
) {
    var isFocused by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(16.dp)

    Card(
        modifier = Modifier
            .width(260.dp)
            .height(180.dp)
            .onFocusChanged { isFocused = it.isFocused }
            .clickable(onClick = onClick),
        shape = shape,
        colors = CardDefaults.cardColors(containerColor = TvSurface),
        border = BorderStroke(
            width = if (isFocused) 3.dp else 1.dp,
            color = if (isFocused) TvGold else Color(0xFF44403C)
        )
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            AsyncImage(
                model = video.thumbnailUrl,
                contentDescription = video.title,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp)
                    .clip(RoundedCornerShape(topStart = 16.dp, topEnd = 16.dp)),
                contentScale = ContentScale.Crop
            )
            Column(modifier = Modifier.padding(12.dp)) {
                Text(
                    text = video.title,
                    color = TvText,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1
                )
                Text(
                    text = "${video.genre} · ${video.releaseYear}",
                    color = Color(0xFFA8A29E),
                    fontSize = 10.sp,
                    maxLines = 1
                )
            }
        }
    }
}
