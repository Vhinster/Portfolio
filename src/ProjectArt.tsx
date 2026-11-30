import { useEffect, useRef } from 'react'
import './project-art.css'

const WIDTH = 720
const HEIGHT = 400
type Point = [number, number]

function elevation(x: number, y: number) {
  return (
    Math.sin(x / 150 + y / 95) * 1.25 +
    Math.cos(y / 73 - x / 162) +
    Math.sin(x / 63 - y / 127) * 0.45 +
    Math.cos((x + y) / 42) * 0.18
  )
}

function drawContours(ctx: CanvasRenderingContext2D) {
  const step = 10
  const columns = WIDTH / step + 1
  const rows = HEIGHT / step + 1
  const heights = Array.from({ length: rows }, (_, y) =>
    Array.from({ length: columns }, (_, x) => elevation(x * step, y * step))
  )

  for (let level = -20; level <= 20; level++) {
    const threshold = level * 0.14
    ctx.beginPath()
    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < columns - 1; x++) {
        const corners: Point[] = [
          [x, y],
          [x + 1, y],
          [x + 1, y + 1],
          [x, y + 1],
        ]
        const crossings: Point[] = []
        for (let edge = 0; edge < 4; edge++) {
          const [ax, ay] = corners[edge]
          const [bx, by] = corners[(edge + 1) % 4]
          const a = heights[ay][ax]
          const b = heights[by][bx]
          if (a < threshold === b < threshold) continue
          const t = (threshold - a) / (b - a)
          crossings.push([
            (ax + (bx - ax) * t) * step,
            (ay + (by - ay) * t) * step,
          ])
        }
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          ctx.moveTo(...crossings[i])
          ctx.lineTo(...crossings[i + 1])
        }
      }
    }
    ctx.strokeStyle = level % 5 === 0 ? '#35626c' : '#254852'
    ctx.lineWidth = level % 5 === 0 ? 1.05 : 0.65
    ctx.stroke()
  }
}

function drawCampus(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.translate(345, 214)
  ctx.rotate(-0.33)
  const avenues = [
    'M -540 66 L -160 66 Q -140 66 -130 51 L -112 26 Q -106 14 -86 14 L 141 14 Q 165 14 177 -5 L 297 -180',
    'M -24 -175 V 5 Q -24 14 -15 14 M -23 17 V 225',
    'M -163 -84 H 81 Q 94 -84 94 -71 V 117 Q 94 132 78 132 H -177',
  ]
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const path of avenues) {
    const road = new Path2D(path)
    ctx.lineWidth = 9
    ctx.strokeStyle = '#375964'
    ctx.stroke(road)
    ctx.lineWidth = 6
    ctx.strokeStyle = '#122c35'
    ctx.stroke(road)
  }
  const buildings = [
    'M -151 -69 H -113 V -55 H -137 V -25 H -151 Z',
    'M -93 -66 H -44 V -51 H -75 V -31 H -93 Z',
    'M -9 -64 H 64 V -45 H 9 V -23 H -9 Z',
    'M 113 -53 H 151 V -14 H 137 V -38 H 113 Z',
    'M -8 37 H 61 V 52 H 7 V 82 H -8 Z',
    'M 44 66 H 72 V 112 H 44 Z',
    'M -118 77 H -85 V 104 H -118 Z',
    'M -77 73 H -44 V 104 H -77 Z',
    'M -172 86 H -140 V 109 H -172 Z',
  ]
  for (const footprint of buildings) {
    const shape = new Path2D(footprint)
    ctx.fillStyle = '#183740'
    ctx.strokeStyle = '#4b7480'
    ctx.lineWidth = 1.2
    ctx.fill(shape)
    ctx.stroke(shape)
  }
  ctx.strokeStyle = '#84edec'
  ctx.lineWidth = 2.4
  ctx.setLineDash([3, 5])
  ctx.stroke(
    new Path2D(
      'M -175 66 H -158 Q -140 66 -130 51 L -112 26 Q -106 14 -86 14 H 75 Q 83 14 83 6 V -32'
    )
  )
  ctx.setLineDash([])
  ctx.fillStyle = '#b6ffff'
  ctx.beginPath()
  ctx.arc(-175, 66, 3.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.translate(83, -32)
  ctx.rotate(0.33)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 62)
  glow.addColorStop(0, '#64f7f64d')
  glow.addColorStop(1, '#64f7f600')
  ctx.fillStyle = glow
  ctx.fillRect(-62, -62, 124, 124)
  for (const radius of [16, 32, 47]) {
    ctx.beginPath()
    ctx.ellipse(0, 0, radius, radius * 0.62, 0, 0, Math.PI * 2)
    ctx.strokeStyle = radius === 16 ? '#90edeb' : '#52acae'
    ctx.lineWidth = 1
    ctx.stroke()
  }
  ctx.fillStyle = '#a6fbf6'
  ctx.fill(
    new Path2D(
      'M 0 0 C -3 -5 -16 -17 -16 -28 A 16 16 0 1 1 16 -28 C 16 -17 3 -5 0 0 Z'
    )
  )
  ctx.beginPath()
  ctx.arc(0, -28, 5.2, 0, Math.PI * 2)
  ctx.fillStyle = '#102f38'
  ctx.fill()
  ctx.restore()
}

export default function ProjectArt() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.save()
    ctx.scale(2, 2)
    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    drawContours(ctx)
    drawCampus(ctx)
    ctx.restore()
  }, [])

  return (
    <div
      className="campus-illustration"
      role="img"
      aria-label="Concept illustration of a campus walking route ending at a location marker"
    >
      <canvas
        ref={canvasRef}
        width={WIDTH * 2}
        height={HEIGHT * 2}
        aria-hidden="true"
      />
      <span className="campus-illustration__corners" aria-hidden="true" />
    </div>
  )
}
