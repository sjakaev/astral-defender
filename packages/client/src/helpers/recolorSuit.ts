import { SUIT_COLORS } from './settings'

// Red channel of the main suit tone in the player sprite; the shade is darker
const SPRITE_SUIT_RED = 139
// The suit is the only part of the sprite where blue clearly dominates
const SUIT_BLUE_DOMINANCE = 50

const hexToRgb = (hex: string) =>
  [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16))

// Returns the player sprite with the suit repainted to the given color
const recolorSuit = (
  sprite: HTMLImageElement,
  color: string
): CanvasImageSource => {
  if (color === SUIT_COLORS[0]) {
    return sprite
  }

  const canvas = document.createElement('canvas')
  canvas.width = sprite.naturalWidth
  canvas.height = sprite.naturalHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return sprite
  }

  ctx.drawImage(sprite, 0, 0)
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const main = hexToRgb(color)
  const { data } = image

  // Exact colors are not compared: browsers shift them by the color profile
  for (let offset = 0; offset < data.length; offset += 4) {
    const [red, green, blue] = [
      data[offset],
      data[offset + 1],
      data[offset + 2],
    ]

    if (blue - Math.max(red, green) > SUIT_BLUE_DOMINANCE) {
      const brightness = Math.min(1, red / SPRITE_SUIT_RED)
      data.set(
        main.map(channel => Math.round(channel * brightness)),
        offset
      )
    }
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

export default recolorSuit
