import { PointerEvent, useRef, useState } from 'react'
import clsx from 'clsx'
import { JoystickComponentProps } from './interfaces'
import styles from './styles.module.scss'

// Keep in sync with the base size in styles.module.scss
const RADIUS = 75
// Tiny finger shifts around the center do not move the player
const DEAD_ZONE = 0.15

interface Point {
  x: number
  y: number
}

// Appears wherever the finger touches its half of the screen
const JoystickComponent = ({
  onMove,
  onStop,
  side = 'right',
  variant = 'move',
}: JoystickComponentProps) => {
  const pointerId = useRef<number | null>(null)
  const originRef = useRef<Point | null>(null)
  const [origin, setOrigin] = useState<Point | null>(null)
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 })

  const toZonePoint = (event: PointerEvent<HTMLDivElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // A second finger must not take over the joystick
    if (pointerId.current !== null) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    pointerId.current = event.pointerId
    originRef.current = toZonePoint(event)
    setOrigin(originRef.current)
    setOffset({ x: 0, y: 0 })
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const base = originRef.current
    if (event.pointerId !== pointerId.current || !base) {
      return
    }

    const point = toZonePoint(event)
    const dx = point.x - base.x
    const dy = point.y - base.y
    const distance = Math.hypot(dx, dy)
    // The stick stays inside the base, the finger may go further
    const scale = distance > RADIUS ? RADIUS / distance : 1
    setOffset({ x: dx * scale, y: dy * scale })

    if (distance < RADIUS * DEAD_ZONE) {
      onStop()
      return
    }
    onMove({ x: (dx * scale) / RADIUS, y: (-dy * scale) / RADIUS })
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== pointerId.current) {
      return
    }

    pointerId.current = null
    originRef.current = null
    setOrigin(null)
    setOffset({ x: 0, y: 0 })
    onStop()
  }

  return (
    <div
      className={clsx(styles.zone, styles[side])}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}>
      <div
        className={clsx(
          styles.base,
          variant === 'aim' && styles.paired,
          origin && styles.active
        )}
        style={origin ? { left: origin.x, top: origin.y } : undefined}>
        <div
          className={clsx(styles.stick, styles[variant])}
          style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
        />
      </div>
    </div>
  )
}

export default JoystickComponent
