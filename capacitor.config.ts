import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fmcg.store',
  appName: 'NFwholesale',
  webDir: 'dist',
  server: {
    url: 'https://nrwholesale.onrender.com',
    cleartext: false
  }
};

export default config;
