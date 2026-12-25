import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DynamicPrep Kitchen OS',
    short_name: 'DynamicPrep',
    description: 'Zero-Waste Kitchen OS, Expiry Radar & StamOpskrift Cards',
    start_url: '/',
    display: 'standalone',
    background_color: '#020617',
    theme_color: '#10b981',
    icons: [
      {
        src: '/icon',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
