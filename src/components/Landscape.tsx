import { useEffect, useRef } from 'react'

// Draw at console resolution, then enlarge without smoothing.
function paint(c: CanvasRenderingContext2D) {
  let seed = 812
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  function disc(x: number, y: number, r: number, color: string) {
    for (let i = -r; i <= r; i++) {
      const width = Math.round(Math.sqrt(r * r - i * i))
      box(x - width, y + i, width * 2 + 1, 1, color)
    }
  }
  const sky = c.createLinearGradient(0, 0, 0, 220)
  ;['#100e36', '#211858', '#442688', '#9050ce', '#f57bba', '#ffbc9b'].forEach((color, i) =>
    sky.addColorStop(i / 5, color),
  )
  c.fillStyle = sky
  c.fillRect(0, 0, 480, 300)
  for (let i = 0; i < 320; i++) {
    const x = rand() * 480,
      y = rand() * 148
    box(x, y, 1, 1, rand() < 0.5 ? '#b8a2fb88' : '#fdeeff')
    if (i % 11 === 0) {
      box(x - 1, y, 3, 1, '#ffdedb')
      box(x, y - 2, 1, 5, '#ffdedb')
      box(x, y, 1, 1, 'white')
    }
  }
  for (let r = 25; r > 10; r -= 3) disc(451, 65, r, '#ffd9fc09')
  for (let i = -11; i <= 11; i++) {
    const w = Math.round(Math.sqrt(121 - i * i))
    const cut = Math.round(Math.sqrt(Math.max(0, 100 - (i + 4) ** 2)))
    box(451 - w, 65 + i, Math.min(w + 1, 6 - cut) + w, 1, '#ffe9ac')
  }
  function cloud(x: number, y: number, size: number) {
    for (let n = 0; n < 9; n++) {
      const r = Math.round((4 + rand() * 9) * size)
      const cx = x + n * 7 * size
      for (let i = 0; i < r; i += 2) {
        const w = Math.round(Math.sqrt(r * r - i * i))
        box(cx - w, y - i, 2 * w, 2, '#ac65d7')
        box(cx - w, y - i + 2, 2 * w, 2, '#7744b9')
      }
    }
    for (let i = 0; i < 8; i++) box(x - 12 + rand() * 60 * size, y + rand() * 7, rand() * 34, 1, '#9952c8')
  }
  cloud(-34, 96, 1.35)
  cloud(62, 117, 0.7)
  cloud(428, 101, 1.2)
  cloud(337, 132, 1)
  cloud(-40, 153, 2)
  cloud(397, 161, 1.8)
  for (let i = 0; i < 85; i++) box(rand() * 480, 158 + rand() * 50, rand() * 45, 1 + rand(), '#ffc2cd55')
  box(0, 217, 480, 83, '#9366d6')
  for (let i = 0; i < 300; i++) box(rand() * 480, 217 + rand() * 83, rand() * 24, 1, '#ffc2d255')
  function mountain(cx: number, top: number, base: number, shade: string, light: string, cap: string) {
    let edge = 0
    for (let i = 0; i < base - top; i++) {
      edge += rand() * 3 - 1.6
      const w = i * 1.14 + rand() * 3
      box(cx - w, top + i, w * 2, 1, shade)
      box(cx + edge, top + i, w - edge, 1, light)
      if (i < 14) {
        box(cx - w, top + i, w * 2, 1, cap)
        box(cx - w, top + i, w + edge, 1, '#9863c2')
      }
      for (let j = 0; j < 4; j++)
        if (i > 6)
          box(cx + w * (j * 0.44 - 0.8) + rand() * 3, top + i, rand() * i * 0.16, 1, i < 16 ? shade : light)
    }
  }
  mountain(21, 137, 219, '#533291', '#7543ad', '#fe99cf')
  mountain(109, 157, 220, '#673da4', '#9652bd', '#ffabd2')
  mountain(371, 148, 220, '#5d3899', '#8146b3', '#ffc0d8')
  mountain(466, 127, 219, '#502f8c', '#7845a8', '#ffa9ce')
  function pine(x: number, y: number, h: number, color: string) {
    box(x, y - h, 2, h, color)
    for (let i = 2; i < h * 0.9; i++) {
      const w = Math.floor(i * 0.24 * (0.55 + ((i % (h / 6)) / (h / 6)) * 0.65) + rand())
      box(x - w, y - h + i, 2 * w + 2, 1, color)
    }
  }
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) {
      c.translate(480, 0)
      c.scale(-1, 1)
    }
    for (let layer = 0; layer < 3; layer++) {
      const color = ['#482985', '#2b1d65', '#1a1548'][layer]
      for (let x = 0; x < 200; x++) {
        const y = 176 + layer * 11 + x * 0.31 + Math.sin(x * 0.09) * 6
        box(x, y, 1, 300 - y, color)
        if (rand() < 0.24) pine(x, y + 3, 6 + rand() * 15, color)
      }
    }
    pine(5, 232, 103, '#181344')
    pine(20, 225, 65, '#201651')
    pine(30, 218, 46, '#201651')
    for (let x = 0; x < 158; x++) {
      const y =
        x < 90 ? 222 : x < 100 ? 226 : x < 109 ? 241 : x < 117 ? 262 : 284 + Math.floor((x - 117) / 8) * 4
      box(x, y, 1, 300 - y, '#130f31')
      for (let j = 0; j < 9; j++)
        if (rand() < 0.3) box(x, y + 6 + rand() * 67, rand() * 5, rand() * 8, '#251747')
      box(x, y, 1, 7 + rand() * 6, '#39206a')
      box(x, y, 1, 4 + rand() * 4, '#236276')
      box(x, y, 1, 3 + rand() * 2, '#31b595')
      box(x, y, 1, 1 + rand() * 2, '#91e98d')
      if (rand() < 0.33) box(x, y - rand() * 3, 1, 3, '#60d990')
    }
    for (const x of [8, 17, 26, 81, 86]) {
      const y = 216 + rand() * 4
      box(x, y, 1, 222 - y, '#3ac796')
      disc(x, y, 1, x % 2 ? '#ff84ae' : '#ffce4d')
      box(x, y, 1, 1, '#fffab9')
    }
    c.restore()
  }
  // Checkered finish flag
  box(407, 171, 3, 51, '#171237')
  box(408, 172, 1, 49, '#eee1ff')
  for (let x = 0; x < 30; x++) {
    const y = 175 + Math.round(Math.sin(x * 0.22) * 2)
    box(410 + x, y - 1, 1, 22, '#171237')
    for (let j = 0; j < 4; j++)
      box(410 + x, y + j * 5, 1, 5, (Math.floor(x / 5) + j) % 2 ? '#201843' : '#fff4fa')
  }
  disc(408, 170, 2, '#ffb03d')
  box(407, 169, 2, 1, '#fff6ab')
  // Ivory die
  for (let i = 0; i < 3; i++) {
    const x = 39 + i,
      y = 195 + i,
      w = 27 - 2 * i
    const color = ['#130d38', '#ae8fe3', '#fff6f5'][i]
    box(x + 3, y, w - 6, w, color)
    box(x, y + 3, w, w - 6, color)
    box(x + 1, y + 1, w - 2, w - 2, color)
  }
  box(41, 216, 23, 3, '#cdbaef')
  for (const [x, y] of [
    [46, 201],
    [58, 201],
    [52, 207],
    [46, 213],
    [58, 213],
  ])
    disc(x, y, 2, '#302156')
  for (const [x, y] of [
    [43, 181],
    [59, 176],
    [75, 181],
    [445, 211],
    [389, 212],
  ]) {
    disc(x, y, 4, '#743052')
    disc(x, y, 3, '#ffad23')
    box(x - 2, y - 2, 4, 1, '#fff287')
    box(x - 1, y - 1, 1, 4, '#fff287')
    box(x + 1, y - 1, 1, 4, '#ce651b')
  }
}
export function Landscape() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = ref.current?.getContext('2d')
    if (context) paint(context)
  }, [])
  return (
    <canvas
      aria-hidden
      ref={ref}
      width={480}
      height={300}
      className="fixed inset-0 -z-10 h-full w-full object-cover md:object-fill [image-rendering:pixelated]"
    />
  )
}
