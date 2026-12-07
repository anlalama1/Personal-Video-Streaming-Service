package com.portfolio.videostreaming.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.model.SubscriptionConfig
import com.portfolio.videostreaming.core.data.network.StreamingApi
import com.portfolio.videostreaming.core.data.network.SubscriptionResponse
import com.portfolio.videostreaming.core.data.network.UpgradeSubscriptionRequest
import com.portfolio.videostreaming.core.data.network.VaultMemberActionRequest
import com.portfolio.videostreaming.core.data.network.VaultMemberDto
import com.portfolio.videostreaming.core.data.network.VaultVideoMetadataRequest
import com.portfolio.videostreaming.ui.auth.AuthViewModel
import com.portfolio.videostreaming.ui.theme.Amber500
import com.portfolio.videostreaming.ui.theme.HeritageBlack
import com.portfolio.videostreaming.ui.theme.Parchment
import com.portfolio.videostreaming.ui.theme.Stone400
import com.portfolio.videostreaming.ui.theme.Stone900
import com.portfolio.videostreaming.ui.theme.ThemeViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private enum class VaultAdminTab(val label: String) {
    ROSTER("Members"),
    REQUESTS("Requests"),
    VIDEOS("Videos"),
    SETTINGS("Settings")
}

@Composable
fun VaultAdminScreen(
    authViewModel: AuthViewModel,
    mediaBrowserViewModel: MediaBrowserViewModel,
    themeViewModel: ThemeViewModel = viewModel()
) {
    val context = LocalContext.current
    val familyId by authViewModel.familyId.collectAsState()
    val userEmail by authViewModel.userEmail.collectAsState()
    val isAdmin by authViewModel.isAdmin.collectAsState()
    val isDarkTheme by themeViewModel.isDarkTheme.collectAsState()

    val scope = rememberCoroutineScope()
    var members by remember { mutableStateOf<List<VaultMemberDto>>(emptyList()) }
    var videos by remember { mutableStateOf<List<MediaFile>>(emptyList()) }
    var subInfo by remember { mutableStateOf<SubscriptionResponse?>(null) }
    var showUpgradeDialog by remember { mutableStateOf(false) }
    var selectedTab by remember { mutableStateOf(VaultAdminTab.ROSTER) }
    var selectedVideo by remember { mutableStateOf<MediaFile?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var notice by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(false) }

    fun loadSubscription() {
        scope.launch {
            try {
                subInfo = withContext(Dispatchers.IO) {
                    StreamingApi.service.getVaultSubscription()
                }
            } catch (e: Exception) {
                // Subscription fallback
            }
        }
    }

    fun refresh() {
        scope.launch {
            isLoading = true
            error = null
            try {
                members = withContext(Dispatchers.IO) { StreamingApi.service.getVaultMembers() }
                videos = withContext(Dispatchers.IO) {
                    StreamingApi.service.getVaultCatalog()
                        .filter { it.familyId == familyId && it.transcodeStatus == "COMPLETED" }
                        .map { dto ->
                            MediaFile(
                                id = dto.videoId,
                                title = dto.title,
                                genre = dto.genre,
                                releaseYear = dto.releaseYear.toIntOrNull() ?: 0,
                                thumbnailUrl = dto.thumbnailUrl,
                                videoUrl = dto.videoUrl,
                                description = dto.description.orEmpty(),
                                tags = dto.tags.orEmpty(),
                                transcodeStatus = dto.transcodeStatus,
                                useAi = dto.useAi,
                                familyId = dto.familyId,
                                tenantId = dto.tenantId,
                                videoKey = dto.videoKey
                            )
                        }
                }
                loadSubscription()
                mediaBrowserViewModel.loadVideos()
            } catch (exception: Exception) {
                error = exception.localizedMessage ?: "Unable to load family vault governance data."
            } finally {
                isLoading = false
            }
        }
    }

    LaunchedEffect(familyId) {
        refresh()
    }

    fun memberAction(member: VaultMemberDto, action: String) {
        scope.launch {
            error = null
            notice = null
            try {
                withContext(Dispatchers.IO) {
                    val request = VaultMemberActionRequest(member.username)
                    when (action) {
                        "approve" -> StreamingApi.service.approveVaultMember(request)
                        "promote" -> StreamingApi.service.promoteVaultMember(request)
                        "demote" -> StreamingApi.service.demoteVaultMember(request)
                        "reject" -> StreamingApi.service.rejectVaultMember(request)
                        else -> StreamingApi.service.banVaultMember(request)
                    }
                }
                notice = when (action) {
                    "approve" -> "Member access approved."
                    "promote" -> "Member promoted to administrator."
                    "demote" -> "Administrator privileges removed."
                    "reject" -> "Membership request rejected."
                    else -> "Member access disabled."
                }
                members = withContext(Dispatchers.IO) { StreamingApi.service.getVaultMembers() }
            } catch (exception: Exception) {
                error = exception.localizedMessage ?: "The member action failed."
            }
        }
    }

    Column(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Column {
                Text("VAULT ADMINISTRATION", color = Amber500, fontSize = 12.sp, fontWeight = FontWeight.Black)
                Text("Family: ${familyId ?: "Unknown"}", color = Parchment, fontSize = 14.sp)
            }
            TextButton(onClick = ::refresh) { Text("Refresh", color = Amber500) }
        }

        if (error != null) Text(error.orEmpty(), color = Color.Red, fontSize = 13.sp)
        if (notice != null) Text(notice.orEmpty(), color = Amber500, fontSize = 13.sp)
        if (isLoading) CircularProgressIndicator(color = Amber500)

        PrimaryTabRow(selectedTabIndex = selectedTab.ordinal) {
            VaultAdminTab.entries.forEachIndexed { index, tab ->
                Tab(
                    selected = selectedTab.ordinal == index,
                    onClick = { selectedTab = tab },
                    text = { Text(tab.label) }
                )
            }
        }

        when (selectedTab) {
            VaultAdminTab.ROSTER, VaultAdminTab.REQUESTS -> {
                val visibleMembers = members.filter { member ->
                    if (selectedTab == VaultAdminTab.REQUESTS) !member.isApproved && member.enabled
                    else true
                }
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(visibleMembers) { member ->
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            colors = CardDefaults.cardColors(containerColor = Stone900)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(member.email.ifBlank { member.username }, color = Parchment, fontWeight = FontWeight.Bold)
                                    Text(
                                        if (member.isAdmin) "Administrator" else if (member.isApproved) "Approved Member" else "Approval Pending",
                                        color = Stone400,
                                        fontSize = 12.sp
                                    )
                                }
                                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    if (!member.isCurrentUser && !member.isApproved && member.enabled) {
                                        Button(
                                            onClick = { memberAction(member, "approve") },
                                            colors = ButtonDefaults.buttonColors(containerColor = Amber500)
                                        ) { Text("Approve", color = HeritageBlack) }
                                    }
                                    if (!member.isCurrentUser && !member.isApproved && member.enabled) {
                                        OutlinedButton(onClick = { memberAction(member, "reject") }) {
                                            Text("Reject", color = Color.Red)
                                        }
                                    }
                                    if (!member.isCurrentUser && !member.isAdmin && member.isApproved && member.enabled) {
                                        OutlinedButton(onClick = { memberAction(member, "promote") }) {
                                            Text("Promote", color = Amber500)
                                        }
                                    }
                                    if (!member.isCurrentUser && member.isAdmin && member.enabled) {
                                        OutlinedButton(onClick = { memberAction(member, "demote") }) {
                                            Text("Demote", color = Amber500)
                                        }
                                    }
                                    if (!member.isCurrentUser && (member.isApproved || member.isAdmin) && member.enabled) {
                                        OutlinedButton(onClick = { memberAction(member, "ban") }) {
                                            Text("Ban", color = Color.Red)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            VaultAdminTab.VIDEOS -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(videos) { video ->
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(8.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(video.title, color = Parchment, fontWeight = FontWeight.Bold)
                                Text("${video.genre} · ${video.releaseYear}", color = Stone400, fontSize = 12.sp)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                OutlinedButton(onClick = { selectedVideo = video }) { Text("Edit", color = Parchment) }
                                OutlinedButton(onClick = {
                                    scope.launch {
                                        try {
                                            withContext(Dispatchers.IO) {
                                                StreamingApi.service.deleteVaultVideo(video.id, video.familyId)
                                            }
                                            notice = "Video moved to trash."
                                            refresh()
                                        } catch (exception: Exception) {
                                            error = exception.localizedMessage ?: "Unable to delete video."
                                        }
                                    }
                                }) { Text("Delete", color = Color.Red) }
                            }
                        }
                    }
                }
            }
            VaultAdminTab.SETTINGS -> {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Text("USER PROFILE & PREFERENCES", color = Amber500, fontSize = 12.sp, fontWeight = FontWeight.Black)
                    Text("Account Email: ${userEmail ?: "Signed in"}", color = Parchment, fontSize = 14.sp)
                    Text("Role: ${if (isAdmin) "Vault Administrator" else "Member"}", color = Parchment, fontSize = 14.sp)

                    HorizontalDivider(color = Parchment.copy(alpha = 0.2f))

                    // Subscription Tier & Storage Quota Card
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(containerColor = Stone900),
                        border = BorderStroke(1.dp, Amber500.copy(alpha = 0.5f))
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                text = "CURRENT PLAN: ${subInfo?.displayName ?: "Free Starter"}",
                                color = Amber500,
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp
                            )
                            Text(
                                text = "Storage Capacity: ${(subInfo?.maxStorageBytes ?: 2147483648L) / (1024 * 1024 * 1024)} GB",
                                color = Parchment,
                                fontSize = 13.sp
                            )
                            Text(
                                text = "Max Clip Duration: ${if (subInfo?.maxVideoDurationSec == -1) "Unlimited" else "${(subInfo?.maxVideoDurationSec ?: 300) / 60} Mins"}",
                                color = Parchment,
                                fontSize = 13.sp
                            )
                            Text(
                                text = "Weekly AI Tokens: ${if (subInfo?.aiTokensRemaining == -1) "Unlimited" else "${subInfo?.aiTokensRemaining ?: 10} / 10 Tokens"}",
                                color = Amber500,
                                fontSize = 13.sp
                            )
                            Text(
                                text = "Member Limit: ${if (subInfo?.maxVaultMembers == -1) "Unlimited" else "Up to ${subInfo?.maxVaultMembers ?: 4} Members"}",
                                color = Parchment,
                                fontSize = 13.sp
                            )

                            if (isAdmin) {
                                Button(
                                    onClick = { showUpgradeDialog = true },
                                    modifier = Modifier.padding(top = 8.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = Amber500)
                                ) {
                                    Text("Upgrade Subscription Plan", color = HeritageBlack, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }

                    HorizontalDivider(color = Parchment.copy(alpha = 0.2f))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Light Mode Theme", color = Parchment, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            Text("Switch to warm parchment light theme", color = Amber500, fontSize = 12.sp)
                        }
                        Switch(
                            checked = !isDarkTheme,
                            onCheckedChange = { isLight -> themeViewModel.setDarkTheme(!isLight) },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = Amber500,
                                checkedTrackColor = Parchment.copy(alpha = 0.3f)
                            )
                        )
                    }
                }
            }
        }
    }

    if (showUpgradeDialog) {
        AlertDialog(
            onDismissRequest = { showUpgradeDialog = false },
            title = { Text("Select New Subscription Tier", color = Amber500, fontWeight = FontWeight.Bold) },
            text = {
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(SubscriptionConfig.TIER_OPTIONS) { tier ->
                        Button(
                            onClick = {
                                scope.launch {
                                    try {
                                        val res = withContext(Dispatchers.IO) {
                                            StreamingApi.service.upgradeSubscription(UpgradeSubscriptionRequest(tier.tierKey))
                                        }
                                        subInfo = res
                                        notice = res.message
                                        showUpgradeDialog = false
                                    } catch (e: Exception) {
                                        error = e.localizedMessage ?: "Failed to upgrade subscription tier."
                                    }
                                }
                            },
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (subInfo?.subscriptionTier == tier.tierKey) Stone900 else Amber500
                            )
                        ) {
                            Text(
                                text = if (subInfo?.subscriptionTier == tier.tierKey) "${tier.label} (Active)" else tier.label,
                                color = if (subInfo?.subscriptionTier == tier.tierKey) Stone400 else HeritageBlack,
                                fontSize = 11.sp
                            )
                        }
                    }
                }
            },
            confirmButton = {},
            dismissButton = {
                TextButton(onClick = { showUpgradeDialog = false }) {
                    Text("Close", color = Parchment)
                }
            }
        )
    }

    selectedVideo?.let { video ->
        VideoMetadataDialog(
            video = video,
            onDismiss = { selectedVideo = null },
            onSave = { title, genre, releaseYear, description ->
                scope.launch {
                    try {
                        withContext(Dispatchers.IO) {
                            StreamingApi.service.updateVaultVideo(
                                video.id,
                                VaultVideoMetadataRequest(title, genre, releaseYear, description, video.tags)
                            )
                        }
                        notice = "Video metadata updated."
                        refresh()
                    } catch (exception: Exception) {
                        error = exception.localizedMessage ?: "Unable to update video metadata."
                    } finally {
                        selectedVideo = null
                    }
                }
            }
        )
    }
}

@Composable
private fun VideoMetadataDialog(
    video: MediaFile,
    onDismiss: () -> Unit,
    onSave: (String, String, String, String) -> Unit
) {
    var title by remember(video) { mutableStateOf(video.title) }
    var genre by remember(video) { mutableStateOf(video.genre) }
    var releaseYear by remember(video) { mutableStateOf(video.releaseYear.toString()) }
    var description by remember(video) { mutableStateOf(video.description) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Edit Metadata", color = Amber500) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Title") }
                )
                OutlinedTextField(
                    value = genre,
                    onValueChange = { genre = it },
                    label = { Text("Genre") }
                )
                OutlinedTextField(
                    value = releaseYear,
                    onValueChange = { releaseYear = it },
                    label = { Text("Release Year") }
                )
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("Description") }
                )
            }
        },
        confirmButton = {
            Button(onClick = { onSave(title, genre, releaseYear, description) }) {
                Text("Save")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
