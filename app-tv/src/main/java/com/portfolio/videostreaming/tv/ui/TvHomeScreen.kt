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
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.viewmodel.AuthViewModel
import com.portfolio.videostreaming.core.data.viewmodel.MediaBrowserViewModel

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
            .background(Color(0xFF0C0A09))
            .padding(24.dp)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Smart TV Header Lockup
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "ALEXANDRIA+",
                        color = Color(0xFFF59E0B),
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Black
                    )
                    Spacer(modifier = Modifier.width(16.dp))
                    Text(
                        text = "Family Vault: ${familyId ?: "Unknown"}",
                        color = Color(0xFFFAF7F5),
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Button(
                    onClick = onSignOut,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1C1917))
                ) {
                    Text("Sign Out", color = Color(0xFFFAF7F5), fontSize = 12.sp)
                }
            }

            if (isLoading && videoList.isEmpty()) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Color(0xFFF59E0B))
                }
            } else if (errorMessage != null && videoList.isEmpty()) {
                Column(
                    modifier = Modifier.fillMaxSize().padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Text(
                        text = errorMessage ?: "Unable to load the media catalog.",
                        color = Color(0xFFFAF7F5),
                        fontSize = 16.sp
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = refreshLibrary,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B))
                    ) {
                        Text("Retry", color = Color(0xFF0C0A09), fontWeight = FontWeight.Bold)
                    }
                }
            } else if (videoList.isEmpty()) {
                // Empty Vault Catalog Prompt (10-Foot TV Experience)
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Card(
                        modifier = Modifier
                            .fillMaxWidth(0.7f)
                            .border(1.dp, Color(0xFFF59E0B), RoundedCornerShape(24.dp)),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF1C1917)),
                        shape = RoundedCornerShape(24.dp)
                    ) {
                        Column(
                            modifier = Modifier.padding(32.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            Text(
                                text = "Your Family Vault is Empty",
                                color = Color(0xFFF59E0B),
                                fontSize = 22.sp,
                                fontWeight = FontWeight.Black
                            )
                            Text(
                                text = "Use the Alexandria+ Mobile App or Desktop Web Viewer at alexandria-plus.com to upload and index your family video memories.",
                                color = Color(0xFFFAF7F5),
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Medium,
                                modifier = Modifier.fillMaxWidth()
                            )
                            Button(
                                onClick = refreshLibrary,
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B))
                            ) {
                                Text("Refresh Library", color = Color(0xFF0C0A09), fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            } else {
                // 10-Foot Horizontal Category Rows
                val categories = if (genres.isNotEmpty()) genres else listOf(
                    "Recently Added",
                    "Holidays, Birthdays and Special Occasions",
                    "Daily Life",
                    "Friends and Family",
                    "Milestones"
                )

                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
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
                                    color = Color(0xFFF59E0B),
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Black
                                )

                                LazyRow(
                                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                                ) {
                                    items(categoryVideos) { video ->
                                        TvVideoCard(
                                            video = video,
                                            onClick = { onSelectVideo(video) }
                                        )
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

@Composable
private fun TvVideoCard(
    video: MediaFile,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .width(260.dp)
            .height(180.dp)
            .clickable { onClick() },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF1C1917)),
        border = BorderStroke(1.dp, Color(0xFF44403C))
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
                    color = Color(0xFFFAF7F5),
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
