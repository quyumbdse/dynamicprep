import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DynamicPrep — Kitchen Waste & Smart Prep',
    short_name: 'DynamicPrep',
    description: '5-second food waste tracking, expiry radar, and smart prep intelligence for commercial kitchens.',
    start_url: '/kitchen/waste',
    display: 'standalone',
    background_color: '#020617',
    theme_color: '#10b981',
    orientation: 'any',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
