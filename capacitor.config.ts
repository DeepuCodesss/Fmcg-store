import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fmcg.store',
  appName: 'NrWholesale',
  webDir: 'dist',
  server: {
    url: 'https://nrwholesale.onrender.com',
    cleartext: false
  }
};

export default config;
