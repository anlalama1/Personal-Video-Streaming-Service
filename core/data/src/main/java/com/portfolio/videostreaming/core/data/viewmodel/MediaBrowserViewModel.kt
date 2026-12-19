package com.portfolio.videostreaming.core.data.viewmodel

import android.app.Application
import android.util.Log
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.portfolio.videostreaming.core.data.model.MediaFile
import com.portfolio.videostreaming.core.data.network.PublishVideoRequest
import com.portfolio.videostreaming.core.data.network.StreamingApi
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * ============================================================================
 * Shared Media Browser ViewModel (MVVM Architecture Layer)
 * ============================================================================
 * Enterprise Architecture Strategy: Shared ViewModel Layer across Mobile & TV.
 * Exposes immutable StateFlow to UI layers while keeping MutableStateFlow private.
 */
class MediaBrowserViewModel(application: Application) : AndroidViewModel(application) {

    private val _videoList = MutableStateFlow<List<MediaFile>>(emptyList())
    val videoList = _videoList.asStateFlow()

    private val _reviewQueue = MutableStateFlow<List<MediaFile>>(emptyList())
    val reviewQueue = _reviewQueue.asStateFlow()

    private val _genres = MutableStateFlow<List<String>>(emptyList())
    val genres = _genres.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading = _isLoading.asStateFlow()

    private val _errorMessage = MutableStateFlow<String?>(null)
    val errorMessage = _errorMessage.asStateFlow()

    private val _selectedVideo = MutableStateFlow<MediaFile?>(null)
    val selectedVideo = _selectedVideo.asStateFlow()

    init {
        loadVideos()
    }

    fun selectVideo(video: MediaFile) {
        _selectedVideo.value = video
    }

    fun loadVideos() {
        loadVideos(tvDeviceCode = null)
    }

    fun loadTvVideos(deviceCode: String) {
        loadVideos(tvDeviceCode = deviceCode)
    }

    private fun loadVideos(tvDeviceCode: String?) {
        viewModelScope.launch {
            _isLoading.value = true
            _errorMessage.value = null
            try {
                val (dtos, genreNames) = withContext(Dispatchers.IO) {
                    val catalog = if (tvDeviceCode.isNullOrBlank()) {
                        StreamingApi.service.getCatalog()
                    } else {
                        StreamingApi.service.getTvCatalog(tvDeviceCode)
                    }
                    val genres = if (tvDeviceCode.isNullOrBlank()) {
                        StreamingApi.service.getGenres().map { it.genreName }
                    } else {
                        catalog.map { it.genre }.distinct()
                    }
                    catalog to genres
                }
                _genres.value = genreNames.distinct()
                
                _videoList.value = dtos.map { dto ->
                    MediaFile(
                        id = dto.videoId,
                        title = dto.title,
                        genre = dto.genre,
                        releaseYear = dto.releaseYear.toIntOrNull() ?: 0,
                        thumbnailUrl = dto.thumbnailUrl,
                        videoUrl = dto.videoUrl,
                        description = dto.description ?: "",
                        tags = dto.tags ?: emptyList(),
                        transcodeStatus = dto.transcodeStatus,
                        useAi = dto.useAi,
                        aiTitle = dto.aiTitle.orEmpty(),
                        aiGenre = dto.aiGenre.orEmpty(),
                        aiTags = dto.aiTags ?: emptyList(),
                        aiDescription = dto.aiDescription.orEmpty(),
                        familyId = dto.familyId,
                        tenantId = dto.tenantId,
                        videoKey = dto.videoKey,
                        lastUpdated = dto.lastUpdated,
                        aiTokenExhausted = dto.aiTokenExhausted == true
                    )
                }
            } catch (e: Exception) {
                Log.e("MediaBrowserVM", "Error loading catalog", e)
                _errorMessage.value = "Connection Error: ${e.localizedMessage ?: "Unknown error"}"
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun loadReviewQueue() {
        viewModelScope.launch {
            _isLoading.value = true
            _errorMessage.value = null
            try {
                val dtos = withContext(Dispatchers.IO) {
                    StreamingApi.service.getReviewQueue()
                }
                _reviewQueue.value = dtos
                    .filter { it.transcodeStatus in setOf("REVIEW_PENDING", "UPLOADING", "PROCESSING") }
                    .map { dto ->
                    MediaFile(
                        id = dto.videoId,
                        title = dto.title,
                        genre = dto.genre,
                        releaseYear = dto.releaseYear.toIntOrNull() ?: 0,
                        thumbnailUrl = dto.thumbnailUrl,
                        videoUrl = dto.videoUrl,
                        description = dto.description ?: "",
                        tags = dto.tags ?: emptyList(),
                        transcodeStatus = dto.transcodeStatus,
                        useAi = dto.useAi,
                        aiTitle = dto.aiTitle.orEmpty(),
                        aiGenre = dto.aiGenre.orEmpty(),
                        aiTags = dto.aiTags ?: emptyList(),
                        aiDescription = dto.aiDescription.orEmpty(),
                        familyId = dto.familyId,
                        tenantId = dto.tenantId,
                        videoKey = dto.videoKey,
                        aiTokenExhausted = dto.aiTokenExhausted == true
                    )
                }
            } catch (e: Exception) {
                Log.e("MediaBrowserVM", "Error loading family review queue", e)
                _errorMessage.value = "Connection Error: ${e.localizedMessage ?: "Unknown error"}"
            } finally {
                _isLoading.value = false
            }
        }
    }

    suspend fun publishReview(
        video: MediaFile,
        title: String,
        genre: String,
        releaseYear: String,
        description: String
    ) = withContext(Dispatchers.IO) {
        StreamingApi.service.publishVideo(
            PublishVideoRequest(
                videoId = video.id,
                familyId = video.familyId,
                oldFamilyId = video.familyId,
                videoKey = video.videoKey,
                title = title,
                genre = genre,
                releaseYear = releaseYear,
                description = description,
                tags = if (video.useAi && video.aiTags.isNotEmpty()) video.aiTags else video.tags
            )
        )
    }

    suspend fun rejectReview(video: MediaFile) = withContext(Dispatchers.IO) {
        StreamingApi.service.rejectReviewItem(video.id, video.familyId)
    }
}
