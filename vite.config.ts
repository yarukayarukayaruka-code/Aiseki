import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/Aiseki/',
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: {
        name: '僕たちの相席',
        short_name: '僕たちの相席',
        description: '相席屋の記録と仲間との共有',
        lang: 'ja',
        start_url: '/Aiseki/',
        scope: '/Aiseki/',
        display: 'standalone',
        background_color: '#F1F3EE',
        theme_color: '#F1F3EE',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      injectManifest: { globPatterns: ['**/*.{js,css,html,png,svg}'] }
    })
  ]
})
