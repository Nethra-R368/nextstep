import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // During development, calls to /api are passed on to the Express server.
  server: { port: 5173, strictPort: true, proxy: { '/api': 'http://localhost:5000' } },
});
