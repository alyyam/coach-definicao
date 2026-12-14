import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Gera os ícones do app a partir de public/icone.svg (npm run gerar-icones):
// pwa-64x64, pwa-192x192, pwa-512x512, maskable-icon-512x512,
// apple-touch-icon-180x180 e favicon.ico, todos em public/.
//
// O desenho já tem fundo escuro e o "C" já está na área segura, então:
// sem margem e, se precisar preencher algo, com a cor do fundo (nunca branco).
const fundo = { background: '#0E1116' }

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: fundo },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: fundo },
  },
  images: ['public/icone.svg'],
})
