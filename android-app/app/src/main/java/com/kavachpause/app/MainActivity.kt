package com.kavachpause.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.kavachpause.app.ui.KavachViewModel
import com.kavachpause.app.ui.screens.LiveProtectionScreen
import com.kavachpause.app.ui.screens.PermissionScreen
import com.kavachpause.app.ui.screens.RecoveryCentreScreen
import com.kavachpause.app.ui.screens.SettingsScreen
import com.kavachpause.app.ui.screens.SimpleHomeScreen
import com.kavachpause.app.ui.screens.WelcomeScreen
import com.kavachpause.app.ui.theme.KavachPauseTheme
import com.kavachpause.app.ui.theme.Navy900
import com.kavachpause.app.ui.theme.Navy950
import com.kavachpause.app.ui.theme.Teal400

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            KavachPauseTheme {
                KavachAndroidApp()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun KavachAndroidApp(vm: KavachViewModel = viewModel()) {
    val navController = rememberNavController()
    val state by vm.uiState.collectAsState()
    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route ?: "welcome"

    val showBottomBar = currentRoute in setOf("home", "live", "recovery", "settings")

    Scaffold(
        containerColor = Navy950,
        topBar = {
            if (showBottomBar) {
                TopAppBar(
                    title = {
                        Text(
                            text = "KavachPause • BREAK THE SPELL",
                            fontWeight = FontWeight.Bold
                        )
                    },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = Navy900,
                        titleContentColor = Teal400
                    )
                )
            }
        },
        bottomBar = {
            if (showBottomBar) {
                NavigationBar(containerColor = Navy900) {
                    NavigationBarItem(
                        selected = currentRoute == "home",
                        onClick = { navController.navigate("home") { launchSingleTop = true } },
                        icon = { Icon(Icons.Default.Home, contentDescription = "Home") },
                        label = { Text("Home") }
                    )
                    NavigationBarItem(
                        selected = currentRoute == "live",
                        onClick = { navController.navigate("live") { launchSingleTop = true } },
                        icon = { Icon(Icons.Default.Mic, contentDescription = "Live") },
                        label = { Text("Live") }
                    )
                    NavigationBarItem(
                        selected = currentRoute == "recovery",
                        onClick = { navController.navigate("recovery") { launchSingleTop = true } },
                        icon = { Icon(Icons.Default.Shield, contentDescription = "Recovery") },
                        label = { Text("Recovery") }
                    )
                    NavigationBarItem(
                        selected = currentRoute == "settings",
                        onClick = { navController.navigate("settings") { launchSingleTop = true } },
                        icon = { Icon(Icons.Default.Settings, contentDescription = "Settings") },
                        label = { Text("Settings") }
                    )
                }
            }
        }
    ) { padding ->
        NavHost(
            navController = navController,
            startDestination = "welcome",
            modifier = Modifier.padding(padding)
        ) {
            composable("welcome") {
                WelcomeScreen(
                    onContinueToHome = {
                        navController.navigate("home") {
                            popUpTo("welcome") { inclusive = true }
                        }
                    },
                    onOpenPermissions = { navController.navigate("permissions") }
                )
            }
            composable("home") {
                SimpleHomeScreen(
                    language = state.language,
                    largeText = state.largeText,
                    onOpenLiveProtection = { navController.navigate("live") },
                    onOpenRecovery = { navController.navigate("recovery") }
                )
            }
            composable("live") {
                LiveProtectionScreen(
                    state = state,
                    onMicStatusChange = vm::updateMicStatus,
                    onTranscriptChange = vm::setTranscript,
                    onAppendSegment = vm::appendTranscriptSegment,
                    onClearTranscript = vm::clearTranscript,
                    onAnalyze = vm::analyzeTranscript,
                    onOpenPermissions = { navController.navigate("permissions") },
                    onOpenRecovery = { navController.navigate("recovery") }
                )
            }
            composable("permissions") {
                PermissionScreen(
                    micStatus = state.micStatus,
                    onMicStatusChange = { status, msg -> vm.updateMicStatus(status, false, msg) },
                    onBack = { navController.popBackStack() }
                )
            }
            composable("recovery") {
                RecoveryCentreScreen()
            }
            composable("settings") {
                SettingsScreen(
                    state = state,
                    onSelectLanguage = vm::setLanguage,
                    onToggleLargeText = vm::toggleLargeText,
                    onBackendUrlChange = vm::setBackendBaseUrl
                )
            }
        }
    }
}
