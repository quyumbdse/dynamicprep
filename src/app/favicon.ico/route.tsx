import { ImageResponse } from 'next/og'

/*export const runtime = 'edge' */

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #34d399 0%, #0d9488 100%)',
          borderRadius: '8px',
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#020617"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 16h16" />
          <path d="M5 16a7 7 0 0 1 14 0" />
          <path d="M12 7v2" />
          <circle cx="12" cy="6" r="1" fill="#020617" />
          <path d="M3 20h18" />
        </svg>
      </div>
    ),
    {
      width: 32,
      height: 32,
    }
  )
}
