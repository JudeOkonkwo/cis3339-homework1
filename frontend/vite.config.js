import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  // Read the backend port from the same .env file the server uses.
  const env = loadEnv(mode, fileURLToPath(new URL('..', import.meta.url)), '');

  return {
    // This project uses only the Composition API, so Vue's Options API is switched off.
    plugins: [vue({ features: { optionsAPI: false } })],
    server: {
      // During development, forward API calls to the Express server.
      proxy: {
        '/api': `http://localhost:${env.PORT || 3000}`,
      },
    },
  };
});
