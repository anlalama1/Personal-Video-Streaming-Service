package com.portfolio.videostreaming.tv.ui

import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Color as AndroidColor
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.createBitmap
import androidx.core.graphics.set
import com.google.zxing.BarcodeFormat
import com.google.zxing.qrcode.QRCodeWriter
import com.portfolio.videostreaming.core.data.network.StreamingApi
import com.portfolio.videostreaming.core.data.viewmodel.AuthViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.time.Duration.Companion.seconds

fun generateQrBitmap(contents: String, sizePx: Int = 300): Bitmap? {
    return try {
        val writer = QRCodeWriter()
        val bitMatrix = writer.encode(contents, BarcodeFormat.QR_CODE, sizePx, sizePx)
        val width = bitMatrix.width
        val height = bitMatrix.height
        val bitmap = createBitmap(width, height, Bitmap.Config.ARGB_8888)
        for (x in 0 until width) {
            for (y in 0 until height) {
                bitmap[x, y] = if (bitMatrix.get(x, y)) AndroidColor.BLACK else AndroidColor.WHITE
            }
        }
        bitmap
    } catch (_: Exception) {
        null
    }
}

@Composable
fun TvAuthScreen(
    authViewModel: AuthViewModel,
    onPaired: (String, String, String) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val activity = context as? Activity
    val scope = rememberCoroutineScope()

    val isLoading by authViewModel.isLoading.collectAsState()
    val errorMessage by authViewModel.errorMessage.collectAsState()
    val familyId by authViewModel.familyId.collectAsState()
    val isSignedIn by authViewModel.isSignedIn.collectAsState()

    var userCode by remember { mutableStateOf("") }
    var deviceCode by remember { mutableStateOf("") }
    var qrUrl by remember { mutableStateOf("") }
    var showAlternativeLogin by remember { mutableStateOf(false) }
    var isCodeLoading by remember { mutableStateOf(false) }

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var familyCodeInput by remember { mutableStateOf("") }

    // Generate 5-Digit Numeric Pairing Code on Launch
    fun requestTvCode() {
        scope.launch {
            isCodeLoading = true
            try {
                val res = withContext(Dispatchers.IO) {
                    StreamingApi.service.generateTvCode()
                }
                userCode = res.userCode
                deviceCode = res.deviceCode
                qrUrl = res.qrUrl.ifBlank { "https://www.alexandria-plus.com/begintv?code=${res.userCode}" }
            } catch (_: Exception) {
                // Fallback
            } finally {
                isCodeLoading = false
            }
        }
    }

    LaunchedEffect(Unit) {
        requestTvCode()
    }

    // Auto-Poll Device Pairing Status Every 3 Seconds
    LaunchedEffect(deviceCode) {
        if (deviceCode.isNotBlank()) {
            while (true) {
                delay(3.seconds)
                try {
                    val statusRes = withContext(Dispatchers.IO) {
                        StreamingApi.service.pollTvStatus(deviceCode)
                    }
                    if (statusRes.status == "PAIRED") {
                        if (!statusRes.familyId.isNullOrBlank()) {
                            onPaired(
                                statusRes.familyId!!,
                                statusRes.userEmail.orEmpty(),
                                deviceCode
                            )
                        } else {
                            authViewModel.checkSession()
                        }
                        break
                    }
                } catch (_: Exception) {
                    // Polling continue
                }
            }
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF0C0A09))
            .padding(32.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth(0.85f)
                .background(Color(0xFF1C1917), RoundedCornerShape(24.dp))
                .padding(32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text(
                text = "ALEXANDRIA+",
                color = Color(0xFFF59E0B),
                fontSize = 28.sp,
                fontWeight = FontWeight.Black
            )

            if (!errorMessage.isNullOrBlank()) {
                Text(
                    text = errorMessage!!,
                    color = Color.Red,
                    fontSize = 12.sp
                )
            }

            if (!isSignedIn && !showAlternativeLogin) {
                // Default 10-Foot Smart TV Code Pairing View
                Text(
                    text = "Connect Your Smart TV",
                    color = Color(0xFFFAF7F5),
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceAround,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Left Column: Instructions & 5-Digit Code
                    Column(
                        horizontalAlignment = Alignment.Start,
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.weight(1f).padding(end = 16.dp)
                    ) {
                        Text(
                            text = "1. Visit alexandria-plus.com/begintv on your smartphone or computer",
                            color = Color(0xFFA8A29E),
                            fontSize = 13.sp
                        )
                        Text(
                            text = "2. Enter this 5-digit TV code:",
                            color = Color(0xFFA8A29E),
                            fontSize = 13.sp
                        )

                        if (isCodeLoading) {
                            CircularProgressIndicator(color = Color(0xFFF59E0B))
                        } else {
                            Card(
                                colors = CardDefaults.cardColors(containerColor = Color(0xFF0C0A09)),
                                border = BorderStroke(2.dp, Color(0xFFF59E0B)),
                                shape = RoundedCornerShape(16.dp)
                            ) {
                                Text(
                                    text = userCode.ifBlank { "84920" },
                                    color = Color(0xFFF59E0B),
                                    fontSize = 32.sp,
                                    fontWeight = FontWeight.Black,
                                    letterSpacing = 8.sp,
                                    modifier = Modifier.padding(horizontal = 24.dp, vertical = 12.dp)
                                )
                            }
                        }
                    }

                    // Right Column: On-Screen QR Code Bitmap
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        val qrBitmap = remember(qrUrl) {
                            if (qrUrl.isNotBlank()) generateQrBitmap(qrUrl, 260) else null
                        }

                        if (qrBitmap != null) {
                            Card(
                                colors = CardDefaults.cardColors(containerColor = Color.White),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.padding(4.dp)
                            ) {
                                Image(
                                    bitmap = qrBitmap.asImageBitmap(),
                                    contentDescription = "Scan to Pair Smart TV",
                                    modifier = Modifier.size(140.dp).padding(6.dp)
                                )
                            }
                        }
                        Text(
                            text = "Scan to Sign In",
                            color = Color(0xFFF59E0B),
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                // Alternative Sign-In Toggle Link
                TextButton(
                    onClick = { showAlternativeLogin = true }
                ) {
                    Text(
                        text = "TV code not working? Try other login options",
                        color = Color(0xFFF59E0B),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            } else if (showAlternativeLogin) {
                // Alternative Sign-In Controls (Email/Password & Google)
                Text(
                    text = "Alternative Sign-In Options",
                    color = Color(0xFFFAF7F5),
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )

                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    label = { Text("Account Email") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(0.8f)
                )
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password") },
                    visualTransformation = PasswordVisualTransformation(),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(0.8f)
                )

                Button(
                    onClick = { authViewModel.signIn(email, password) },
                    enabled = !isLoading && email.isNotBlank() && password.isNotBlank(),
                    modifier = Modifier.fillMaxWidth(0.8f),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B))
                ) {
                    if (isLoading) {
                        CircularProgressIndicator(color = Color(0xFF0C0A09))
                    } else {
                        Text("Sign In to Smart TV", color = Color(0xFF0C0A09), fontWeight = FontWeight.Bold)
                    }
                }

                OutlinedButton(
                    onClick = {
                        if (activity != null) {
                            authViewModel.signInWithGoogle(activity)
                        }
                    },
                    enabled = !isLoading,
                    modifier = Modifier.fillMaxWidth(0.8f),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFFFAF7F5)),
                    border = BorderStroke(1.dp, Color(0xFF44403C))
                ) {
                    Text("Continue with Google", color = Color(0xFFFAF7F5), fontWeight = FontWeight.Bold)
                }

                TextButton(
                    onClick = { showAlternativeLogin = false }
                ) {
                    Text(
                        text = "← Back to 5-Digit TV Code Pairing",
                        color = Color(0xFFF59E0B),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            } else if (familyId.isNullOrBlank()) {
                Text(
                    text = "Enter Family Vault Code",
                    color = Color(0xFFFAF7F5),
                    fontSize = 14.sp
                )
                OutlinedTextField(
                    value = familyCodeInput,
                    onValueChange = { familyCodeInput = it },
                    label = { Text("Vault Code (e.g. FAM_LALAMA)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(0.8f)
                )
                Button(
                    onClick = { authViewModel.joinVault(familyCodeInput) },
                    enabled = !isLoading && familyCodeInput.isNotBlank(),
                    modifier = Modifier.fillMaxWidth(0.8f),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B))
                ) {
                    Text("Connect Vault", color = Color(0xFF0C0A09), fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
