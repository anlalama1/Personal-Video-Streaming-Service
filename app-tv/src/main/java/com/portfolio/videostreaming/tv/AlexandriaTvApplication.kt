package com.portfolio.videostreaming.tv

import android.app.Application
import android.util.Log
import com.amplifyframework.auth.cognito.AWSCognitoAuthPlugin
import com.amplifyframework.core.Amplify

class AlexandriaTvApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        try {
            Amplify.addPlugin(AWSCognitoAuthPlugin())
            Amplify.configure(applicationContext)
            Log.i("AlexandriaTvApp", "Initialized Amplify Auth for Smart TV.")
        } catch (error: Exception) {
            Log.e("AlexandriaTvApp", "Could not initialize Amplify Auth for Smart TV", error)
        }
    }
}
