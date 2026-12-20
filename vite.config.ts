import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/postcss';
import autoprefixer from 'autoprefixer';
import postcss from 'postcss';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerMode: 'auto',
      includeAssets: ['favicon.ico', '192x192.png', '512x512.png'],
      manifest: {
        name: 'HalKiraya',
        short_name: 'हल किराया',
        description: 'Farmers in Bihar: rent tools & sell produce',
        theme_color: '#1E293B',
        background_color: '#F8FAF8',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/hal-kiraya/',
        icons: [
          {
            src: '/hal-kiraya/192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/hal-kiraya/512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  css: {
    postcss: {
      plugins: [tailwindcss(), autoprefixer()],
    },
  },
  base: '/hal-kiraya/',
});
