import { motion } from 'framer-motion'
import { display } from '@/components/Arcade'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

// Each face rotates from the front. Undo that rotation to show the rolled value.
const faces = [
  { x: 0, y: 0, dots: [4] },
  { x: 0, y: 90, dots: [0, 8] },
  { x: 90, y: 0, dots: [0, 4, 8] },
  { x: -90, y: 0, dots: [0, 2, 6, 8] },
  { x: 0, y: -90, dots: [0, 2, 4, 6, 8] },
  { x: 0, y: 180, dots: [0, 2, 3, 5, 6, 8] },
]

interface DiceRollProps {
  value: number
  reduced: boolean
  onFinish: () => void
}

export function DiceRoll({ value, reduced, onFinish }: DiceRollProps) {
  const face = faces[value - 1]
  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="pointer-events-none border-0 bg-transparent p-0 shadow-none duration-0"
      >
        <motion.div
          className="grid justify-items-center gap-[5vmin] [--edge:23vmin] [perspective:100vmin]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: reduced ? 1.7 : 2.6, times: [0, 0.05, 0.95, 1] }}
          onAnimationComplete={onFinish}
        >
          <motion.div
            aria-hidden
            className="relative size-[var(--edge)] [transform-style:preserve-3d]"
            initial={reduced ? false : { rotateX: -410, rotateY: -485, y: '-12vmin' }}
            animate={{
              rotateX: -face.x,
              rotateY: -face.y,
              y: reduced ? 0 : ['-12vmin', '2vmin', '-4vmin', '0vmin'],
            }}
            transition={{ duration: reduced ? 0 : 0.95, ease: 'easeOut' }}
          >
            {faces.map(({ x, y, dots }, i) => (
              <div
                key={i}
                className="absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center rounded-[12%] border-[0.5vmin] border-amber-100 bg-gradient-to-br from-yellow-100 via-amber-300 to-amber-400 p-[9%] shadow-[inset_0_-1vmin_0_#df851c] backface-hidden"
                style={{ transform: `rotateX(${x}deg) rotateY(${y}deg) translateZ(calc(var(--edge) / 2))` }}
              >
                {dots.map((dot) => (
                  <span
                    key={dot}
                    className="size-[70%] rounded-full bg-(--game-panel) shadow-[0_0.4vmin_0_#fff3ad]"
                    style={{ gridRow: Math.floor(dot / 3) + 1, gridColumn: (dot % 3) + 1 }}
                  />
                ))}
              </div>
            ))}
          </motion.div>
          <DialogTitle asChild>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduced ? 0 : 0.85, duration: 0.12 }}
              className={cn(
                display,
                'rounded-xl bg-(--game-well) px-6 py-2 text-[clamp(24px,5vmin,96px)] text-white',
              )}
            >
              Выпало: {value}
            </motion.div>
          </DialogTitle>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
