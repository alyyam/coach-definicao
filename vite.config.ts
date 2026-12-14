import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // PWA: manifesto (app instalável) e service worker (telas guardadas no aparelho).
    // Só age no `npm run build`; no `npm run dev` fica desligado.
    VitePWA({
      // Versão nova publicada → o app se atualiza sozinho na próxima abertura.
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Coach de Definição',
        short_name: 'Coach',
        description: 'Meta do dia, cardápio, treino, check-in e progresso do plano de definição.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'fullscreen',
        background_color: '#0E1116',
        theme_color: '#0E1116',
        // Gerados por `npm run gerar-icones` a partir de public/icone.svg.
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Guarda as telas, estilos, fontes e ícones. Os dados do Supabase NÃO são guardados:
        // sempre vêm da internet.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Endereços como /treino abrem o app mesmo sem internet.
        navigateFallback: '/index.html',
      },
    }),
  ],
})
