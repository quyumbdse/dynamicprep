import { ImageResponse } from 'next/og'

export const size = { width: 512, height: 512 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#020617',
          borderRadius: '112px',
          border: '16px solid #10b981',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          width="320"
          height="320"
          viewBox="0 0 24 24"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.5 12a8.5 8.5 0 1 1-4.8-7.65" stroke="#10b981" strokeWidth="2.4" />
          <circle cx="19" cy="5.5" r="2.3" fill="#fbbf24" />
          <path
            d="M8.5 15.5L15.5 8.5c1.1 1.1 1.1 3 0 4.1l-4.4 4.4-2.6-1.5z"
            fill="#34d399"
            stroke="#34d399"
            strokeWidth="2"
          />
          <path d="M6.5 17.5l2-2" stroke="#ffffff" strokeWidth="2.4" />
        </svg>
      </div>
    ),
    { ...size }
  )
}
