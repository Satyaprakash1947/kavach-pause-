package com.kavachpause.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.kavachpause.app.ui.theme.Navy900
import com.kavachpause.app.ui.theme.Navy950
import com.kavachpause.app.ui.theme.Rose500
import com.kavachpause.app.ui.theme.Slate800
import com.kavachpause.app.ui.theme.Teal400
import com.kavachpause.app.ui.theme.Teal500

@Composable
fun RecoveryCentreScreen() {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = "Indian Cybercrime Recovery Centre",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Reporting early improves the chance of tracing funds, though recovery is never guaranteed.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        RecoveryCard(
            title = "A. No Loss & No Credentials Shared (Chakshu)",
            route = "CHAKSHU_PRE_LOSS",
            body = "Hang up, block the number, and report the suspected fraud call or SMS on Sanchar Saathi Chakshu."
        )
        RecoveryCard(
            title = "B. Credentials Shared, No Money Lost Yet",
            route = "BANK_FIRST",
            body = "Call your bank immediately using ONLY the official number on the back of your card to freeze cards/UPI, remove any remote-access app, and change passwords from a clean device."
        )
        RecoveryCard(
            title = "C. Money Lost or Unauthorized Debit",
            route = "BANK_AND_1930",
            body = "Contact your bank/payment provider immediately, call Helpline 1930 promptly with your UTR/transaction ID, and file at cybercrime.gov.in."
        )

        Button(
            onClick = {
                context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:1930")))
            },
            colors = ButtonDefaults.buttonColors(containerColor = Rose500),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text("Call 1930 National Helpline", fontWeight = FontWeight.Bold)
        }

        Button(
            onClick = {
                context.startActivity(
                    Intent(Intent.ACTION_VIEW, Uri.parse("https://sancharsaathi.gov.in/sfc/"))
                )
            },
            colors = ButtonDefaults.buttonColors(containerColor = Teal500, contentColor = Navy950),
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp)
        ) {
            Text("Open Sanchar Saathi — Chakshu", fontWeight = FontWeight.Bold)
        }

        OutlinedButton(
            onClick = {
                context.startActivity(
                    Intent(Intent.ACTION_VIEW, Uri.parse("https://cybercrime.gov.in/"))
                )
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp)
        ) {
            Text("Open cybercrime.gov.in")
        }
    }
}

@Composable
private fun RecoveryCard(title: String, route: String, body: String) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Navy900),
        border = BorderStroke(1.dp, Slate800),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(route, style = MaterialTheme.typography.labelSmall, color = Teal400)
            Text(title, fontWeight = FontWeight.Bold)
            Text(body, style = MaterialTheme.typography.bodySmall)
        }
    }
}
