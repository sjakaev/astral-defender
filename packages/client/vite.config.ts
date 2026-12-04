import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { VitePWA } from 'vite-plugin-pwa'
import dotenv from 'dotenv'
dotenv.config({ path: '../../.env' })

// https://vitejs.dev/config/
const basePath = process.env.BASE_PATH || '/'

export default defineConfig({
  base: basePath,
  server: {
    port: Number(process.env.CLIENT_PORT) || 3000,
  },
  build: {
    outDir: path.join(__dirname, 'dist/client'),
  },
  ssr: {
    format: 'cjs',
  },
  define: {
    __NODE_ENV__: JSON.stringify(process.env.NODE_ENV),
    __DOMAIN__: JSON.stringify(process.env.DOMAIN),
    __CLIENT_PORT__: JSON.stringify(process.env.CLIENT_PORT),
    __BASE_PATH__: JSON.stringify(basePath),
  },
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      // Precached for offline play; the error page images load only when shown
      includeAssets: [
        'images/**/*.png',
        'images/game-background.webp',
        'svg/clue.svg',
      ],
      // Added to a phone home screen, the game opens without browser toolbars
      manifest: {
        name: 'Astral Defender',
        short_name: 'Astral Defender',
        description: 'A 2D survival shooter in space',
        display: 'fullscreen',
        orientation: 'any',
        background_color: '#120626',
        theme_color: '#120626',
        icons: [
          {
            src: 'images/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'images/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      injectManifest: {
        // Every current browser uses woff2, older font formats stay for fallback only
        globPatterns: ['**/*.{js,css,html,woff2}'],
      },
    }),
  ],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData(source, fp) {
          if (fp.endsWith('mixins.scss')) return source
          return `@import "./src/assets/scss/mixins";` + source
        },
      },
    },
  },
})
