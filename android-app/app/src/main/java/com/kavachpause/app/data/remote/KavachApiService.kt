package com.kavachpause.app.data.remote

import com.kavachpause.app.data.model.AnalyzeRequest
import com.kavachpause.app.data.model.AnalyzeResponse
import com.kavachpause.app.data.model.HealthResponse
import okhttp3.OkHttpClient
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import java.util.concurrent.TimeUnit

interface KavachApiService {
    @GET("api/health")
    suspend fun health(): Response<HealthResponse>

    @POST("api/analyze")
    suspend fun analyze(@Body request: AnalyzeRequest): Response<AnalyzeResponse>

    companion object {
        // 10.0.2.2 reaches localhost:3001 from the Android Emulator; can be changed in Settings
        const val DEFAULT_BASE_URL = "http://10.0.2.2:3001/"

        fun create(baseUrl: String): KavachApiService {
            val normalized = if (baseUrl.endsWith("/")) baseUrl else "$baseUrl/"
            val client = OkHttpClient.Builder()
                .connectTimeout(8, TimeUnit.SECONDS)
                .readTimeout(16, TimeUnit.SECONDS)
                .writeTimeout(8, TimeUnit.SECONDS)
                .build()

            return Retrofit.Builder()
                .baseUrl(normalized)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
                .create(KavachApiService::class.java)
        }
    }
}
