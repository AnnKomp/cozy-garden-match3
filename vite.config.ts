import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/cozy-garden-match3/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      pwaAssets: {
        preset: 'minimal-2023',
        image: 'public/icon.svg',
        overrideManifestIcons: true,
      },
      manifest: {
        name: 'Уютный сад',
        short_name: 'Сад',
        description: 'Спокойная офлайн-игра три в ряд',
        display: 'standalone',
        background_color: '#F4EFE6',
        theme_color: '#F4EFE6',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
    }),
  ],
});
