import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fmcg.store.admin',
  appName: 'NR Wholesale Admin',
  webDir: 'dist',
  server: {
    url: 'https://nrwholesale.onrender.com/admin',
    cleartext: false
  }
};

export default config;
