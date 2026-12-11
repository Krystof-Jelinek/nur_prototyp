import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' → zostavená verzia (npm run build) funguje aj z podadresára, napr. na GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, open: true },
});
