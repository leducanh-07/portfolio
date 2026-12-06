import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const alt = 'Duc Anh — Creative Developer & UI Engineer';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 68px',
          backgroundColor: '#050408',
          backgroundImage:
            'radial-gradient(circle at 18% 20%, rgba(168, 85, 247, 0.34), transparent 52%), radial-gradient(circle at 86% 80%, rgba(236, 72, 153, 0.30), transparent 54%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row: Monogram & Status Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '18px',
                backgroundImage:
                  'linear-gradient(135deg, #a855f7 0%, #d946ef 52%, #ec4899 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px',
                fontWeight: 700,
                fontStyle: 'italic',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              }}
            >
              DA
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <span
                style={{
                  fontSize: '20px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: '#f5f3ff',
                }}
              >
                DUC ANH
              </span>
              <span
                style={{
                  fontSize: '14px',
                  letterSpacing: '0.16em',
                  color: '#e9d5ff',
                }}
              >
                CREATIVE DEVELOPER &amp; UI ENGINEER
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              borderRadius: '9999px',
              border: '1px solid rgba(244, 114, 182, 0.45)',
              backgroundColor: 'rgba(168, 85, 247, 0.14)',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: 600,
              letterSpacing: '0.12em',
              color: '#fbcfe8',
            }}
          >
            AVAILABLE · 2026
          </div>
        </div>

        {/* Center Editorial Headline */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '74px',
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}
          >
            CRAFTING DIGITAL EXPERIENCES
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '42px',
              fontWeight: 700,
              lineHeight: 1.1,
              color: '#f472b6',
            }}
          >
            Editorial Web · 60fps Motion · Interactive Audio
          </div>
        </div>

        {/* Bottom Location & Aesthetic Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(192, 132, 252, 0.28)',
            paddingTop: '24px',
            fontSize: '16px',
            letterSpacing: '0.18em',
            color: 'rgba(233, 213, 255, 0.82)',
          }}
        >
          <span>HO CHI MINH CITY, VIETNAM</span>
          <span style={{ color: '#f9a8d4' }}>PORTFOLIO · NEXT.JS 16</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
