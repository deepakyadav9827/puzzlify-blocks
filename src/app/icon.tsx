
import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const contentType = 'image/png'
export const size = { width: 512, height: 512 }

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '25%',
          border: '20px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <svg
          width="300"
          height="300"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="7" height="7" x="3" y="3" rx="1" fill="rgba(255,255,255,0.2)" />
          <rect width="7" height="7" x="14" y="3" rx="1" fill="rgba(255,255,255,0.2)" />
          <rect width="7" height="7" x="14" y="14" rx="1" fill="white" />
          <rect width="7" height="7" x="3" y="14" rx="1" fill="rgba(255,255,255,0.2)" />
        </svg>
      </div>
    ),
    { ...size }
  )
}
