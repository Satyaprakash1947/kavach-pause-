package com.kavachpause.app.ui.screens

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.kavachpause.app.ui.MicStatus
import com.kavachpause.app.ui.theme.Navy900
import com.kavachpause.app.ui.theme.Navy950
import com.kavachpause.app.ui.theme.Slate800
import com.kavachpause.app.ui.theme.Teal400
import com.kavachpause.app.ui.theme.Teal500

@Composable
fun PermissionScreen(
    micStatus: MicStatus,
    onMicStatusChange: (MicStatus, String?) -> Unit,
    onBack: () -> Unit
) {
    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            onMicStatusChange(MicStatus.GRANTED, "Microphone permission granted.")
        } else {
            onMicStatusChange(
                MicStatus.DENIED,
                "Microphone permission denied. You can still type or paste text."
            )
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            text = "Microphone & Privacy",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Current status: ${micStatus.name}",
            color = Teal400,
            fontWeight = FontWeight.SemiBold
        )

        Card(
            colors = CardDefaults.cardColors(containerColor = Navy900),
            border = BorderStroke(1.dp, Slate800),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("Why we ask for microphone access", fontWeight = FontWeight.Bold)
                Text(
                    "• Listening starts ONLY when you tap Start Listening.",
                    style = MaterialTheme.typography.bodyMedium
                )
                Text(
                    "• Raw audio is never saved or uploaded to any server.",
                    style = MaterialTheme.typography.bodyMedium
                )
                Text(
                    "• KavachPause does NOT access ordinary cellular or WhatsApp call audio.",
                    style = MaterialTheme.typography.bodyMedium
                )
                Text(
                    "• You can stop listening at any time or simply type/paste text instead.",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }

        Spacer(modifier = Modifier.height(4.dp))
        Button(
            onClick = { launcher.launch(Manifest.permission.RECORD_AUDIO) },
            colors = ButtonDefaults.buttonColors(
                containerColor = Teal500,
                contentColor = Navy950
            ),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text("Grant Microphone Permission", fontWeight = FontWeight.Bold)
        }

        OutlinedButton(
            onClick = onBack,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
        ) {
            Text("Back")
        }
    }
}
