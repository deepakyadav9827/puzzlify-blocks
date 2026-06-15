
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Puzzlify Blocks',
    short_name: 'Puzzlify',
    description: 'Premium Block Puzzle Experience',
    start_url: '/',
    display: 'standalone',
    background_color: '#05070a',
    theme_color: '#3b82f6',
    icons: [
      {
        src: '/icon?size=192',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon?size=512',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
