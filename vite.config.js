import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' + HashRouter: hasil build bisa diletakkan di folder mana pun (GitHub Pages, Netlify, dll.)
export default defineConfig({ plugins: [react()], base: './' });
