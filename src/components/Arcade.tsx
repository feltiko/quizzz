import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/stores/useAppStore'
import type { ComponentProps, ReactNode } from 'react'

const letters: Record<string, string[]> = {
  Г: ['111111', '111111', '110000', '110000', '110000', '110000', '110000'],
  Е: ['111111', '111111', '110000', '111110', '110000', '111111', '111111'],
  С: ['011110', '111111', '110000', '110000', '110000', '111111', '011110'],
  Р: ['111110', '111111', '110011', '111111', '111110', '110000', '110000'],
  К: ['110011', '110011', '110110', '111100', '110110', '110011', '110011'],
  Н: ['110011', '110011', '110011', '111111', '110011', '110011', '110011'],
  А: ['011110', '111111', '110011', '110011', '111111', '110011', '110011'],
  О: ['011110', '111111', '110011', '110011', '110011', '111111', '011110'],
}
function pixels(rows: string[], char = '1') {
  return rows
    .flatMap((row, y) => Array.from(row, (p, x) => (p === char ? `M${x} ${y}h1v1h-1Z` : '')))
    .join('')
}
export function Title() {
  const winter = useAppStore((s) => s.theme === 'winter')
  if (winter)
    return (
      <h1
        className={cn(
          display,
          'mb-6 text-center text-[clamp(25px,7vw,72px)] leading-none tracking-tight text-white drop-shadow-[0_4px_0_#10344a] sm:mb-8',
        )}
      >
        Гессер <span className="text-[#ffdb80]">гонка</span>
      </h1>
    )
  let x = 1
  const glyphs = Array.from('ГЕССЕР ГОНКА', (ch, i) => {
    if (ch === ' ') {
      x += 3
      return null
    }
    const rows = letters[ch]
    const pos = x
    x += rows[0].length + 1
    return (
      <g key={i} transform={`translate(${pos} 1)`}>
        <path
          d={pixels(rows)}
          fill={i < 7 ? '#9571dc' : '#ce5721'}
          transform="translate(0 1)"
          stroke="#130d32"
          strokeWidth="1.2"
        />
        <path d={pixels(rows)} fill={i < 7 ? '#a582ee' : '#db6426'} transform="translate(0 .75)" />
        <path d={pixels(rows)} fill={i < 7 ? 'url(#pearl)' : 'url(#gold)'} />
      </g>
    )
  })
  return (
    <h1 className="mx-auto mb-6 w-full max-w-[620px] sm:mb-8" aria-label="Гессер гонка">
      <svg aria-hidden viewBox={`0 0 ${x} 10`} className="w-full drop-shadow-[0_4px_0_#140e34]">
        <defs>
          {[
            ['pearl', '#fff', '#e4d8ff'],
            ['gold', '#ffe977', '#ffb627'],
          ].map(([id, a, b]) => (
            <linearGradient key={id} id={id} x2="0" y2="100%">
              <stop offset="50%" stopColor={a} />
              <stop offset="50%" stopColor={b} />
            </linearGradient>
          ))}
        </defs>
        {glyphs}
      </svg>
    </h1>
  )
}
export const colors = ['#ff637f', '#47c5ff', '#57e59f', '#ffca45', '#bb89ff', '#ff904f', '#fa89df', '#c4f44f']
const heads = [
  ['010000000010', '001000000100', '000111111000', '001111111100'],
  ['000001100000', '000001100000', '001111111100', '011111111110'],
  ['001000000100', '011100001110', '011111111110', '011111111110'],
  ['000000000000', '000011110000', '001111111100', '011111111110'],
  ['100000000001', '110000000011', '111111111111', '011111111110'],
  ['000100001000', '001110011100', '001111111100', '011111111110'],
  ['010001100010', '011011110110', '011111111110', '001111111100'],
  ['110000000011', '011000000110', '001111111100', '111111111111'],
]
export function Sprite({ id, className }: { id: number; className?: string }) {
  const winter = useAppStore((s) => s.theme === 'winter')
  if (winter)
    return (
      <svg aria-hidden viewBox="0 0 40 40" className={cn('size-8 shrink-0 drop-shadow-sm', className)}>
        <circle cx="20" cy="22" r="15" fill="#fff" />
        <path d="M4 19Q3 4 22 4Q36 4 36 19Z" fill={colors[id]} />
        <circle cx="22" cy="4" r="4" fill="white" />
        <rect x="2" y="14" width="36" height="7" rx="3" fill={colors[id]} />
        <path d="M6 17H34" stroke="white" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx="14" cy="25" r="2" fill="#0c2531" />
        <circle cx="26" cy="25" r="2" fill="#0c2531" />
        <path d="M18 26 25 29 18 30Z" fill="#eb7621" />
        <path d="M9 33Q20 38 31 33" stroke={colors[id]} strokeWidth="7" strokeLinecap="round" fill="none" />
      </svg>
    )
  const rows = [
    ...heads[id],
    '011111111110',
    '111001100111',
    '111001100111',
    '111111111111',
    '101111111101',
    '101111111101',
    '001100001100',
    '011100001110',
  ]
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      className={cn('size-8 shrink-0 drop-shadow-[0_3px_0_#100c2c]', className)}
      shapeRendering="crispEdges"
    >
      <path fill={colors[id]} d={pixels(rows)} />
      <path fill="#fff" opacity=".55" d="M3 3h4v1H3zM2 4h1v1H2z" />
      <path fill="#1b103e" opacity=".32" d="M2 9h8v1H2zM1 11h3v1H1zM8 11h3v1H8z" />
    </svg>
  )
}
export const panel = 'rounded-2xl border-2 border-(--game-frame) bg-(--game-panel) shadow-(--game-shadow)'
export const display = 'font-[family-name:var(--game-display)] font-[number:var(--game-weight)]'
export function Action({ className, ...props }: ComponentProps<typeof Button>) {
  const winter = useAppStore((s) => s.theme === 'winter')
  return (
    <Button
      className={cn(
        display,
        'h-12 w-full rounded-xl border-2 text-lg active:translate-y-1',
        winter
          ? 'border-[#ff9585] bg-[#d43345] text-white shadow-[0_4px_0_#891a34] hover:bg-[#ec4352]'
          : 'border-[#ffea84] bg-[#ffce40] text-[#2b1844] shadow-[0_4px_0_#d47721,0_7px_0_#100b2d] hover:bg-[#ffdd64]',
        className,
      )}
      {...props}
    />
  )
}
interface ModalProps {
  title: string
  close: () => void
  children: ReactNode
}
export function Modal({ title, close, children }: ModalProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className={cn(
          panel,
          'max-h-[88dvh] overflow-y-auto text-white sm:max-w-xl 2xl:max-w-[38vw]',
          "font-['Golos_Text_Variable']",
        )}
      >
        <DialogTitle className={cn(display, 'pr-6 text-xl text-[#ffdb60]')}>{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  )
}
