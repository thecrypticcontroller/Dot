/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { isValidContactEmail } from './src/lib/validateEmail';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  // Refuse to ship a production build whose email CTAs would be dead.
  if (command === 'build' && mode === 'production' && !isValidContactEmail(env.VITE_CONTACT_EMAIL)) {
    throw new Error('VITE_CONTACT_EMAIL is missing or not a valid email address. Copy .env.example to .env.local and fill it in (see README).');
  }
  return {
    plugins: [react()],
    build: { target: 'es2020', cssCodeSplit: false },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      env: { VITE_CONTACT_EMAIL: 'studio@example.test' },
    },
  };
});
