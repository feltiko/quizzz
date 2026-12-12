import { memo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const bulbs = ['#ffd270', '#ff7275', '#74ebce', '#fff1b4']

function Fir({
  x,
  y,
  scale,
  decorated = false,
}: {
  x: number
  y: number
  scale: number
  decorated?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-13" y="-58" width="26" height="65" rx="5" fill="#624039" />
      {[0, 1, 2, 3].map((level) => (
        <g key={level} transform={`translate(0 ${-42 - level * 70}) scale(${1 - level * 0.15})`}>
          <path
            d="M0 -186 Q-26 -97 -124 -5 Q-125 9 -67 5 Q0 44 67 5 Q125 9 124 -5 Q25 -97 0 -186"
            fill={level % 2 ? '#105857' : '#0a474b'}
          />
          <path
            d="M0 -186 Q-26 -97 -124 -5 Q-114 9 -80 -12 Q-58 5 -33 -14 Q-7 12 23 -21 Q45 -4 75 -19 Q113 9 124 -5 Q25 -97 0 -186"
            fill="#afdfe9"
          />
          <path
            d="M0 -186 Q-21 -106 -114 -14 Q-87 -20 -84 -29 Q-61 -15 -33 -32 Q-3 -14 22 -41 Q45 -22 71 -41 L109 -20 Q25 -97 0 -186"
            fill="#ebfbff"
          />
          <path
            d="M0 -154 Q-15 -108 -55 -67 L-29 -78 L-41 -52 L-13 -65 L0 -42 L16 -67 L48 -53 L34 -83 L56 -70 Q19 -109 0 -154"
            fill="#146460"
          />
          {decorated && (
            <>
              <path d="M-78 -55 Q0 5 78 -55" fill="none" stroke="#f4b959" strokeWidth="3" />
              {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
                <g key={i} transform={`translate(${i * 25} ${-20 - i * i * 3.4})`}>
                  <circle r="17" fill="url(#glow)" />
                  <circle r="8" fill={bulbs[(i + level + 4) % 4]} />
                  <circle r="2.5" cx="-2" cy="-3" fill="white" />
                </g>
              ))}
            </>
          )}
        </g>
      ))}
      {decorated && (
        <g transform="translate(0 -359)">
          <circle r="66" fill="url(#glow)" />
          <path
            d="M0 -34 9 -11 34 -10 15 6 21 31 0 17 -21 31 -15 6 -34 -10 -9 -11Z"
            fill="#ffcd55"
            stroke="#fff2b1"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  )
}

export const WinterScene = memo(function WinterScene() {
  const reduced = useReducedMotion()
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#041b32" />
          <stop offset=".48" stopColor="#155576" />
          <stop offset=".83" stopColor="#5ab4bd" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="#ffde88" />
          <stop offset="1" stopColor="#ffad3b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="snow" x2=".4" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#b0d7ef" />
        </linearGradient>
        <pattern id="forest" width="105" height="240" patternUnits="userSpaceOnUse">
          <path
            d="M0 240V195L20 130H10L28 80L55 162 44 160 60 196 80 46 100 149 92 147 105 192V240Z"
            fill="#215876"
          />
        </pattern>
        <pattern id="flakes" width="283" height="280" patternUnits="userSpaceOnUse">
          {Array.from({ length: 42 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 139 + i * i * 27) % 283}
              cy={(i * 53 + 13) % 280}
              r={i % 7 === 0 ? 3 : 1.5}
              fill="white"
              opacity={0.28 + (i % 5) * 0.14}
            />
          ))}
          <path d="M40 118 42 129 51 131 42 133 40 144 38 133 29 131 38 129Z" fill="#fff5c3" />
        </pattern>
      </defs>
      <rect width="1440" height="900" fill="url(#sky)" />
      <circle cx="1250" cy="210" r="152" fill="url(#glow)" opacity=".55" />
      <circle cx="1250" cy="210" r="56" fill="#fff4ca" />
      <path d="M0 516 154 380 333 544 490 410 930 492 1100 375 1320 520 1440 398V800H0Z" fill="#65a8be" />
      <path d="M0 560Q180 464 460 632T980 640Q1200 475 1440 552V810H0Z" fill="#31718c" />
      <rect y="516" width="1440" height="204" fill="url(#forest)" />
      <path d="M0 606Q660 803 1440 598V900H0Z" fill="#abd8ef" />
      <Fir x={30} y={711} scale={1.22} />
      <Fir x={305} y={682} scale={0.65} />
      <Fir x={1435} y={690} scale={1.12} />
      <Fir x={1128} y={682} scale={0.75} />
      <path d="M0 710Q380 620 840 785Q1260 657 1440 695V900H0Z" fill="url(#snow)" />
      <Fir x={1259} y={782} scale={1.18} decorated />
      <g transform="translate(165 595)">
        <ellipse cy="202" rx="129" ry="15" fill="#95bedb" />
        <path
          d="M-70 83 -140 27 M-122 41 -119 16 M76 77 142 6 M116 35 151 26"
          stroke="#643e32"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <ellipse cy="103" rx="100" ry="103" fill="url(#snow)" />
        <circle r="74" cy="-7" fill="url(#snow)" />
        <g fill="#143047">
          <circle cx="-24" cy="-15" r="7" />
          <circle cx="29" cy="-15" r="7" />
          <circle cy="107" r="8" />
          <circle cy="147" r="8" />
        </g>
        <path d="M-18 17Q5 38 29 17" stroke="#17334b" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M1 -6 54 1 1 9Q-9 0 1 -6" fill="#ef802a" />
        <path d="M-65 -43 Q-60 -145 45 -122 L88 -80Q30 -112 62 -45Z" fill="#d53345" />
        <circle cx="88" cy="-80" r="18" fill="#fff" />
        <path d="M-68 -43Q-3 -66 66 -45" fill="none" stroke="white" strokeWidth="28" strokeLinecap="round" />
        <path
          d="M-65 42 Q0 75 68 42M-36 62Q-28 109 -61 136"
          fill="none"
          stroke="#be253d"
          strokeWidth="32"
          strokeLinecap="round"
        />
        <path d="M-64 39Q0 68 67 39" stroke="#ff6a63" strokeWidth="7" strokeLinecap="round" fill="none" />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${1163 + i * 90} ${745 + (i % 2) * 20})`}>
          <rect width="76" height="65" rx="6" fill={['#cb3044', '#088878', '#e94751'][i]} />
          <path
            d="M-3 15H79M38 0V65M38 0C-15 -28 38 -32 38 0C38 -32 91 -28 38 0"
            fill="none"
            stroke="#ffcf63"
            strokeWidth="10"
          />
        </g>
      ))}
      <path d="M0 819 Q220 766 489 875 T1020 853 Q1245 791 1440 815V900H0Z" fill="url(#snow)" />
      <motion.rect
        width="1440"
        height="1180"
        fill="url(#flakes)"
        animate={reduced ? {} : { y: [-280, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 480} -14)`}>
          <path d="M0 0 Q240 160 480 0" fill="none" stroke="#172933" strokeWidth="5" />
          {Array.from({ length: 12 }, (_, j) => {
            const x = j * 40 + 20
            return (
              <g key={j} transform={`translate(${x} ${(x * (480 - x)) / 720}) rotate(${(240 - x) / 8})`}>
                <circle cy="20" r="31" fill="url(#glow)" opacity=".65" />
                <rect x="-5" width="10" height="13" fill="#253b37" />
                <ellipse cy="19" rx="8" ry="12" fill={bulbs[j % 4]} />
                <ellipse cy="18" rx="3" ry="7" fill="#ffffdd" />
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
})
