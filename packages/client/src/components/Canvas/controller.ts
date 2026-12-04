import withBase from '../../helpers/withBase'
import { IGame } from './interfaces'

class CanvasController {
  animationFrameId?: number
  isPause = false
  backgroundX = 0 // Pd346
  backgroundImage: HTMLImageElement
  backgroundLoaded = false

  constructor(public canvas: HTMLCanvasElement, private game: IGame) {
    this.game.canvas = this
    this.game.init()

    this.backgroundImage = new Image()
    this.backgroundImage.src = withBase('/images/game-background.webp')
  }

  initAnimate() {
    const ctx = this.canvas.getContext('2d')
    if (!ctx) {
      return
    }
    ctx.imageSmoothingEnabled = false

    let lastFrameTime = performance.now()
    const fpsInterval = 1000 / 60

    const animate = (timestamp: number) => {
      this.animationFrameId = requestAnimationFrame(animate)

      const elapsed = timestamp - lastFrameTime

      if (elapsed > fpsInterval) {
        lastFrameTime = timestamp - (elapsed % fpsInterval)

        if (!this.isPause) {
          this.clearCanvas(ctx)
          this.game.render(ctx)
        }
      }
    }

    this.animationFrameId = requestAnimationFrame(animate)
  }

  resize(width: number, height: number) {
    this.canvas.width = width
    this.canvas.height = height

    // Resizing resets the context state, smoothing would blur the pixel art
    const ctx = this.canvas.getContext('2d')
    if (ctx) {
      ctx.imageSmoothingEnabled = false
    }
  }

  private clearCanvas(ctx: CanvasRenderingContext2D) {
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  stop() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
    }
    // Always destroy: the game may still be waiting for sprites to load
    this.game.destroy()
  }

  pause() {
    this.isPause = true
  }

  resume() {
    this.isPause = false
  }
}

export default CanvasController
