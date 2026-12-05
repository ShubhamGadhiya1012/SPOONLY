import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// the live admin sits at /admin on the same domain as the website; local dev stays at /
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/admin/' : '/',
  plugins: [react()],
  server: { port: 5174, open: true },
}));
