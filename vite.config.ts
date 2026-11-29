import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'RecipeMaker',
        short_name: 'RecipeMaker',
        description: 'Gestiona tu despensa, tus utensilios y descubre qué recetas puedes cocinar',
        theme_color: '#f6f6f3',
        background_color: '#f6f6f3',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,ico}', '**/*latin*.woff2'],
        // Login/logout/sesión los resuelve el servidor (middleware.ts): nunca servirlos desde la caché.
        navigateFallbackDenylist: [/^\/auth\//],
      },
    }),
  ],
})
