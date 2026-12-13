import type { CapacitorConfig } from '@capacitor/core'

const config: CapacitorConfig = {
  appId: 'vn.digitalshield.app',
  appName: 'Khiên Số Hóa',
  webDir: 'out',
  server: {
    androidScheme: 'https',
  },
  android: {
    buildOptions: {
      keystorePath: 'release.keystore',
      keystorePassword: 'digitalshield2026',
      keystoreAlias: 'digitalshield',
      keystoreAliasPassword: 'digitalshield2026',
      releaseType: 'APK',
    },
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#060D0A',
      androidScaleType: 'CENTER_CROP',
    },
  },
}

export default config
