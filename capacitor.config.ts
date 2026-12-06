import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yigit.cigdemfit3d',
  appName: 'Çiğdem Fit 3D',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0c0a14',
  },
  ios: {
    backgroundColor: '#0c0a14',
    contentInset: 'never',
    preferredContentMode: 'mobile',
    scheme: 'CigdemFit3D',
  },
};

export default config;
