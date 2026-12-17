export function KeratonCorners({ className = 'text-sun/80' }) {
  return (
    <>
      {[
        'top-3 left-3',
        'top-3 right-3 rotate-90',
        'bottom-3 right-3 rotate-180',
        'bottom-3 left-3 -rotate-90',
      ].map((pos) => (
        <svg
          key={pos}
          aria-hidden="true"
          viewBox="0 0 28 28"
          fill="none"
          className={`pointer-events-none absolute h-6 w-6 ${className} ${pos}`}
        >
          <path d="M2 18V2H18" stroke="currentColor" strokeWidth="1.6" />
          <path d="M6 13V6H13" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          <circle cx="6" cy="6" r="1.8" fill="currentColor" />
        </svg>
      ))}
    </>
  )
}

export function KawungTopStrip({ id = 'book-kawung' }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none h-5 w-full overflow-hidden opacity-[0.14]"
    >
      <svg className="h-full w-full text-mint-deep" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
            <ellipse
              cx="12"
              cy="6"
              rx="3"
              ry="5.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <ellipse
              cx="12"
              cy="18"
              rx="3"
              ry="5.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <ellipse
              cx="6"
              cy="12"
              rx="5.5"
              ry="3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <ellipse
              cx="18"
              cy="12"
              rx="5.5"
              ry="3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="12" cy="12" r="1.2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  )
}

export function CoverHeritageWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute top-1/2 left-1/2 h-[78%] w-auto -translate-x-1/2 -translate-y-1/2 text-sun opacity-[0.09]"
    >
      <path
        d="M160 18C142 54 118 82 94 124C64 176 34 234 30 308C28 340 40 364 62 378H258C280 364 292 340 290 308C286 234 256 176 226 124C202 82 178 54 160 18Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M160 44C144 76 123 102 102 138C76 184 52 234 48 298C46 324 55 344 72 358H248C265 344 274 324 272 298C268 234 244 184 218 138C197 102 176 76 160 44Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />
      <path d="M160 356V102" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M160 272C130 264 106 246 88 220M160 272C190 264 214 246 232 220"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M160 218C134 210 115 192 102 168M160 218C186 210 205 192 218 168"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M112 356V302L134 282H186L208 302V356"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="160" cy="86" r="6" fill="currentColor" />
    </svg>
  )
}
