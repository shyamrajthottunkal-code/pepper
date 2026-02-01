import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'PEPPER AI Assistant',
        short_name: 'PEPPER',
        description: 'Advanced AI Assistant by SHYAM RAJ',
        theme_color: '#020610',
        background_color: '#020610',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    proxy: {
      '/api/n8n': {
        target: 'https://shyamraj.app.n8n.cloud', // Base URL of n8n
        changeOrigin: true,
        rewrite: (path) => {
          // We need to keep the path but map it to value in env or handle dynamic
          // For simplicity, we'll hardcode the known path structure or just proxy everything
          // Actually, best way: proxy /api/n8n -> https://shyamraj.app.n8n.cloud/[rest]
          return path.replace(/^\/api\/n8n/, '');
        }
      }
    }
  }
})
