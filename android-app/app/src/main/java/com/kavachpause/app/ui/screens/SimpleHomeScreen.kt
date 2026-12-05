package com.kavachpause.app.ui.screens

import android.content.Intent
import android.net.Uri
import android.speech.tts.TextToSpeech
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CurrencyRupee
import androidx.compose.material.icons.filled.PhoneDisabled
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kavachpause.app.data.AppLanguage
import com.kavachpause.app.data.SimpleScenario
import com.kavachpause.app.data.Strings
import com.kavachpause.app.ui.theme.Amber400
import com.kavachpause.app.ui.theme.Navy900
import com.kavachpause.app.ui.theme.Navy950
import com.kavachpause.app.ui.theme.Rose500
import com.kavachpause.app.ui.theme.Slate800
import com.kavachpause.app.ui.theme.Teal400
import com.kavachpause.app.ui.theme.Teal500
import java.util.Locale

@Composable
fun SimpleHomeScreen(
    language: AppLanguage,
    largeText: Boolean,
    onOpenLiveProtection: () -> Unit,
    onOpenRecovery: () -> Unit
) {
    val context = LocalContext.current
    var selectedScenario by remember { mutableStateOf<SimpleScenario?>(null) }

    var tts by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(language) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                engine?.language = Locale.forLanguageTag(language.bcp47)
            }
        }
        tts = engine
        onDispose {
            engine.stop()
            engine.shutdown()
        }
    }

    val titleSize = if (largeText) 20.sp else 16.sp
    val bodySize = if (largeText) 17.sp else 14.sp

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (selectedScenario == null) {
            Text(
                text = Strings.heading(language),
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = "Tap the option that matches what is happening right now.",
                fontSize = bodySize,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            GiantActionCard(
                icon = Icons.Default.PhoneDisabled,
                accent = Amber400,
                title = Strings.scenario(language, SimpleScenario.SUSPICIOUS_CALL).title,
                subtitle = Strings.scenario(language, SimpleScenario.SUSPICIOUS_CALL).subtitle,
                titleSize = titleSize,
                bodySize = bodySize,
                onClick = { selectedScenario = SimpleScenario.SUSPICIOUS_CALL }
            )

            GiantActionCard(
                icon = Icons.Default.CurrencyRupee,
                accent = Color(0xFFFB923C),
                title = Strings.scenario(language, SimpleScenario.ASKING_MONEY).title,
                subtitle = Strings.scenario(language, SimpleScenario.ASKING_MONEY).subtitle,
                titleSize = titleSize,
                bodySize = bodySize,
                onClick = { selectedScenario = SimpleScenario.ASKING_MONEY }
            )

            GiantActionCard(
                icon = Icons.Default.Warning,
                accent = Rose500,
                title = Strings.scenario(language, SimpleScenario.SCAMMED).title,
                subtitle = Strings.scenario(language, SimpleScenario.SCAMMED).subtitle,
                titleSize = titleSize,
                bodySize = bodySize,
                onClick = { selectedScenario = SimpleScenario.SCAMMED }
            )

            Spacer(modifier = Modifier.height(4.dp))
            OutlinedButton(
                onClick = onOpenLiveProtection,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
            ) {
                Text("Open Live Protection (Mic / Transcript)")
            }
        } else {
            val copy = Strings.scenario(language, selectedScenario!!)

            OutlinedButton(
                onClick = {
                    tts?.stop()
                    selectedScenario = null
                },
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(48.dp)
            ) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Back")
            }

            Text(
                text = copy.title,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold
            )

            Card(
                colors = CardDefaults.cardColors(containerColor = Navy900),
                border = BorderStroke(1.dp, Teal500.copy(alpha = 0.5f)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = copy.spokenGuide,
                        fontSize = bodySize,
                        color = Color(0xFFCCFBF1)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Button(
                        onClick = {
                            tts?.speak(copy.spokenGuide, TextToSpeech.QUEUE_FLUSH, null, "calm_guide")
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Teal500,
                            contentColor = Navy950
                        ),
                        modifier = Modifier.height(48.dp)
                    ) {
                        Icon(Icons.AutoMirrored.Filled.VolumeUp, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Listen / Replay", fontWeight = FontWeight.Bold)
                    }
                }
            }

            copy.steps.forEachIndexed { idx, step ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = Navy900),
                    border = BorderStroke(1.dp, Slate800),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "${idx + 1}. $step",
                        fontSize = bodySize,
                        modifier = Modifier.padding(14.dp)
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Button(
                    onClick = {
                        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:1930")))
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Rose500),
                    modifier = Modifier
                        .weight(1f)
                        .height(52.dp)
                ) {
                    Icon(Icons.Default.Call, contentDescription = null)
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Call 1930", fontWeight = FontWeight.Bold)
                }
                OutlinedButton(
                    onClick = onOpenRecovery,
                    modifier = Modifier
                        .weight(1f)
                        .height(52.dp)
                ) {
                    Text("Recovery Centre")
                }
            }
        }
    }
}

@Composable
private fun GiantActionCard(
    icon: ImageVector,
    accent: Color,
    title: String,
    subtitle: String,
    titleSize: androidx.compose.ui.unit.TextUnit,
    bodySize: androidx.compose.ui.unit.TextUnit,
    onClick: () -> Unit
) {
    Card(
        onClick = onClick,
        colors = CardDefaults.cardColors(containerColor = Navy900),
        border = BorderStroke(1.5.dp, accent.copy(alpha = 0.5f)),
        shape = RoundedCornerShape(18.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = accent,
                modifier = Modifier.size(36.dp)
            )
            Spacer(modifier = Modifier.width(14.dp))
            Column {
                Text(
                    text = title,
                    fontSize = titleSize,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = subtitle,
                    fontSize = bodySize,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
