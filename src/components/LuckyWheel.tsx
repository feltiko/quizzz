import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { Action, display } from '@/components/Arcade'
import { wheelSectors } from '@/lib/game'
import { cn } from '@/lib/utils'

interface LuckyWheelProps {
  sector: number
  score: number
  animate: boolean
  route: string
  onConfirm: () => void
}

export function LuckyWheel({ sector, score, animate, route, onConfirm }: LuckyWheelProps) {
  const reduced = useReducedMotion()
  const [spinning, setSpinning] = useState(animate && !reduced)
  const multiplier = wheelSectors[sector]
  const angle = 1800 - sector * 60
  return (
    <div className="grid justify-items-center gap-4 pb-2 text-center">
      <h3 className={cn(display, 'text-2xl text-amber-300')}>Колесо удачи</h3>
      <div className="relative mt-2 size-[min(34dvh,60vw)]">
        <motion.svg
          aria-hidden
          viewBox="0 0 200 200"
          className="size-full drop-shadow-lg"
          initial={{ rotate: spinning ? 0 : angle }}
          animate={{ rotate: angle }}
          transition={{ duration: 3.2, ease: [0.12, 0.6, 0.18, 1] }}
          onAnimationComplete={() => setSpinning(false)}
        >
          {wheelSectors.map((value, i) => (
            <g key={i} transform={`rotate(${i * 60} 100 100)`}>
              <path
                d="M100 100 52 16.86 A96 96 0 0 1 148 16.86Z"
                fill={['#9f2948', '#285792', '#087654'][value]}
                stroke="#ffda86"
                strokeWidth="2"
              />
              <text x="100" y="46" textAnchor="middle" fill="white" fontSize="23" fontWeight="bold">
                ×{value}
              </text>
            </g>
          ))}
          <circle cx="100" cy="100" r="13" fill="#ffda86" stroke="#fff4d6" strokeWidth="3" />
        </motion.svg>
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 border-x-[14px] border-t-[28px] border-x-transparent border-t-yellow-300 drop-shadow-md" />
      </div>
      <p className={cn(display, 'text-2xl')} aria-live="polite">
        {spinning ? 'Крутим…' : `Шаги за задание: ${score} × ${multiplier} = ${score * multiplier}`}
      </p>
      {!spinning && <p className="text-violet-200">{route}</p>}
      <Action disabled={spinning} onClick={onConfirm}>
        Подтвердить
      </Action>
    </div>
  )
}
