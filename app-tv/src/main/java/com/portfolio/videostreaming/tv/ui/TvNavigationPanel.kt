package com.portfolio.videostreaming.tv.ui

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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.runtime.LaunchedEffect
import coil.compose.AsyncImage
import androidx.compose.ui.layout.ContentScale
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.viewmodel.AuthViewModel

private val TvGold = Color(0xFFF59E0B)
private val TvBackground = Color(0xFF0C0A09)
private val TvSurface = Color(0xFF1C1917)
private val TvText = Color(0xFFFAF7F5)
private val TvMuted = Color(0xFFA8A29E)

@Composable
fun TvNavigationPanel(
    onSearch: () -> Unit,
    onProfile: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .fillMaxHeight()
            .width(104.dp)
            .background(TvSurface)
            .padding(top = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        TvNavigationItem(Icons.Default.Search, "Search", onSearch)
        TvNavigationItem(Icons.Default.Person, "Profile", onProfile)
    }
}

@Composable
private fun TvNavigationItem(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    onClick: () -> Unit
) {
    var isFocused by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(14.dp)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 8.dp, vertical = 6.dp)
            .clip(shape)
            .background(if (isFocused) TvGold.copy(alpha = 0.14f) else Color.Transparent)
            .border(2.dp, if (isFocused) TvGold else Color.Transparent, shape)
            .onFocusChanged { isFocused = it.isFocused }
            .clickable(onClick = onClick)
            .padding(vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = if (isFocused) TvGold else TvText,
            modifier = Modifier.size(26.dp)
        )
        Text(label, color = if (isFocused) TvGold else TvMuted, fontSize = 12.sp)
    }
}

@Composable
fun TvSearchDialog(
    catalog: List<MediaFile>,
    onDismiss: () -> Unit,
    onVideoSelected: (MediaFile) -> Unit
) {
    var query by remember { mutableStateOf("") }
    val focusRequester = remember { FocusRequester() }
    val results = remember(query, catalog) {
        val normalized = query.trim().lowercase()
        if (normalized.length < 3) {
            emptyList()
        } else {
            val words = normalized.split(Regex("\\s+")).filter(String::isNotBlank)
            catalog.mapNotNull { video ->
                val title = video.title.lowercase()
                val searchableText = listOf(video.description, video.genre)
                    .plus(video.tags)
                    .joinToString(" ")
                    .lowercase()
                val priority = when {
                    title.startsWith(normalized) -> 0
                    words.all(title::contains) -> 1
                    words.all { title.contains(it) || searchableText.contains(it) } -> 2
                    else -> return@mapNotNull null
                }
                video to priority
            }.sortedWith(compareBy<Pair<MediaFile, Int>> { it.second }.thenBy { it.first.title })
                .take(20)
        }
    }

    LaunchedEffect(Unit) {
        focusRequester.requestFocus()
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(modifier = Modifier.fillMaxSize(), color = TvBackground) {
            Column(
                modifier = Modifier.fillMaxSize().padding(horizontal = 64.dp, vertical = 36.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("Search your library", color = TvText, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close search", tint = TvText)
                    }
                }
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth().focusRequester(focusRequester),
                    singleLine = true,
                    placeholder = { Text("Search titles, descriptions, genres, and tags", color = TvMuted) },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = TvGold,
                        unfocusedBorderColor = TvMuted,
                        focusedTextColor = TvText,
                        unfocusedTextColor = TvText,
                        cursorColor = TvGold
                    )
                )
                Spacer(Modifier.height(20.dp))
                when {
                    query.isBlank() -> Text("Search across your family vault.", color = TvMuted, fontSize = 16.sp)
                    query.trim().length < 3 -> Text("Enter at least 3 characters.", color = TvGold, fontSize = 16.sp)
                    results.isEmpty() -> Text("No matching videos found.", color = TvMuted, fontSize = 16.sp)
                    else -> LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        contentPadding = PaddingValues(bottom = 24.dp)
                    ) {
                        items(results, key = { it.first.id }) { (video, _) ->
                            TvSearchResult(video) {
                                onVideoSelected(video)
                                onDismiss()
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun TvSearchResult(video: MediaFile, onClick: () -> Unit) {
    var isFocused by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(12.dp)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(TvSurface)
            .border(2.dp, if (isFocused) TvGold else Color.Transparent, shape)
            .onFocusChanged { isFocused = it.isFocused }
            .clickable(onClick = onClick)
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(
            model = video.thumbnailUrl,
            contentDescription = null,
            modifier = Modifier.size(width = 160.dp, height = 90.dp).clip(RoundedCornerShape(8.dp)),
            contentScale = ContentScale.Crop
        )
        Spacer(Modifier.width(20.dp))
        Column {
            Text(video.title, color = TvText, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(4.dp))
            Text(
                "${video.genre} · ${video.releaseYear}",
                color = TvMuted,
                fontSize = 14.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun TvProfileDialog(
    authViewModel: AuthViewModel,
    isTvPaired: Boolean,
    onDismiss: () -> Unit,
    onSignOut: () -> Unit
) {
    val userEmail by authViewModel.userEmail.collectAsState()
    val familyId by authViewModel.familyId.collectAsState()
    val isAdmin by authViewModel.isAdmin.collectAsState()
    val isApproved by authViewModel.isApproved.collectAsState()
    val initial = userEmail?.firstOrNull()?.uppercase() ?: "A"

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = TvSurface,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier.size(48.dp).clip(CircleShape).background(TvGold),
                    contentAlignment = Alignment.Center
                ) {
                    Text(initial, color = TvBackground, fontSize = 20.sp, fontWeight = FontWeight.Black)
                }
                Spacer(Modifier.width(14.dp))
                Column {
                    Text("Family Vault Member", color = TvText, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    Text("PROFILE", color = TvGold, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                ProfileDetail("EMAIL", userEmail ?: "Not available")
                ProfileDetail("FAMILY VAULT", familyId ?: "Not available")
                ProfileDetail("ROLE", if (isAdmin) "Vault administrator" else "Member")
                ProfileDetail(
                    "MEMBERSHIP",
                    when {
                        isTvPaired -> "TV paired to this vault"
                        isApproved || isAdmin -> "Approved"
                        else -> "Pending approval"
                    }
                )
            }
        },
        confirmButton = {
            TextButton(onClick = onSignOut) {
                Text("Sign out", color = TvGold, fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Close", color = TvMuted)
            }
        }
    )
}

@Composable
private fun ProfileDetail(label: String, value: String) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(label, color = TvMuted, fontSize = 11.sp, fontWeight = FontWeight.Bold)
        Text(value, color = TvText, fontSize = 15.sp)
    }
}
