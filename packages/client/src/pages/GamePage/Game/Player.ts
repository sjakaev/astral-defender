import withBase from '../../../helpers/withBase'
import Game from '.'
import { isPointInsideCircle } from '../utils'
import { SoundPlayer } from './SoundPlayer'
import recolorSuit from '../../../helpers/recolorSuit'
import { DIFFICULTY_HP } from '../../../helpers/settings'

// The helmet of a standing frame; on step frames it is lifted by one pixel
const HELMET_TOP = 1
const HELMET_HEIGHT = 8
// Helmet center in each sprite row: the rows are not aligned with each other
const HELMET_CENTERS = [7.5, 7, 6.5, 6.5, 7.5, 8.5, 8.5, 8]

// Sprite rows go clockwise by 45 degrees, starting from the one looking down
const getFrameRow = (x: number, y: number) => {
  const degrees = Math.atan2(y, x) * (180 / Math.PI)
  return (Math.round((degrees - 90) / 45) + 8) % 8
}

class Player {
  game: Game
  soundPlayer: SoundPlayer

  width = 70
  height = 70
  x = 0
  y = 0
  speed = 3 //max speed 16
  vx = 0
  vy = 0
  // Twin-stick aim, screen coordinates; zero when the player is not shooting
  aimX = 0
  aimY = 0
  frameSize = 16
  frameLine = 0
  frame = 0
  // Sprite row of the helmet, differs from the body when running and shooting apart
  helmetLine = 0
  lastDirectionX = 0
  lastDirectionY = 1
  reloadTime = 65
  damage = 1 //max damage 11
  level = 0
  exp = 0
  nextExp = 2
  expRadius = 100
  flameThrow = 0
  hp: number
  deadless = 100

  sprite: HTMLImageElement
  // The sprite repainted to the suit color from the settings
  suitSprite: CanvasImageSource
  // One assembled frame: the helmet and the body may come from different rows
  private frameCanvas = document.createElement('canvas')
  spriteIsLoaded = false

  constructor(game: Game) {
    this.game = game
    this.soundPlayer = new SoundPlayer(this.game.audioContext)
    this.soundPlayer.setVolume(0.2)

    this.sprite = new Image()
    this.sprite.src = withBase('/images/game/player.png')

    this.hp = DIFFICULTY_HP[this.game.settings.difficulty]
    this.suitSprite = this.sprite
    this.frameCanvas.width = this.frameSize
    this.frameCanvas.height = this.frameSize

    this.sprite.onload = () => {
      this.suitSprite = recolorSuit(this.sprite, this.game.settings.suitColor)
      this.spriteIsLoaded = true
    }
  }

  renderPlayer(ctx: CanvasRenderingContext2D) {
    if (this.spriteIsLoaded) {
      if (this.deadless > 0) {
        ctx.globalAlpha = 0.5

        this.deadless--
      }

      const splitFrame = this.getSplitFrame()

      ctx.drawImage(
        splitFrame ?? this.suitSprite,
        splitFrame ? 0 : this.frame,
        splitFrame ? 0 : this.frameLine,
        this.frameSize,
        this.frameSize,
        Math.floor(this.x + this.game.Camera.x),
        Math.floor(this.y + this.game.Camera.y),
        this.width,
        this.height
      )

      ctx.globalAlpha = 1

      ctx.save()
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, this.game.CanvasWidth, 10)
      ctx.fillStyle = 'rgb(55, 150, 155)'
      ctx.fillRect(0, 0, (this.exp / this.nextExp) * this.game.CanvasWidth, 10)
      ctx.restore()

      this.x += this.vx
      this.y += this.vy

      const isMoving = this.vx !== 0 || this.vy !== 0
      const isAiming = this.aimX !== 0 || this.aimY !== 0

      // The helmet looks where he shoots, the body goes where he runs
      if (isAiming) {
        this.helmetLine = getFrameRow(this.aimX, this.aimY) * this.frameSize
      }
      if (isMoving) {
        this.frameLine = getFrameRow(this.vx, this.vy) * this.frameSize
      } else {
        this.frame = 0
        // Standing still, he turns to the target with the whole body
        if (isAiming) {
          this.frameLine = this.helmetLine
        }
      }
      if (!isAiming) {
        this.helmetLine = this.frameLine
      }

      const magnitude = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
      if (magnitude !== 0) {
        this.lastDirectionX = this.vx / magnitude
        this.lastDirectionY = this.vy / magnitude
      }

      if (
        this.game.GameTick % (18 - this.speed) == 0 &&
        (this.vx != 0 || this.vy != 0)
      ) {
        this.frame += this.frameSize
        if (this.frame >= 16 * 4) {
          this.frame = 0
        }
      }

      const filteredEnemies = this.game.Enemies.state.filter(enemy =>
        isPointInsideCircle(
          enemy.x + enemy.width / 2,
          enemy.y + enemy.height / 2,
          this.x + this.width / 2,
          this.y + this.height / 2,
          50
        )
      )

      if (filteredEnemies.length > 0) {
        if (this.deadless == 0) {
          this.hp--
          this.deadless = 200
          this.game.Camera.y -= 20
          this.soundPlayer.playSound(100, 0.03, 'square')
        }
      }

      if (this.exp >= this.nextExp) {
        this.game.setShowCards(true)
        this.exp = 0
        this.level++
        this.nextExp += (this.level + 1) / 2
        this.game.canvas?.pause()
        this.game.pause = true
      }
    }
  }

  // The current frame with the helmet turned apart from the body, if it is
  private getSplitFrame() {
    const ctx = this.frameCanvas.getContext('2d')
    if (!ctx || this.helmetLine === this.frameLine) {
      return null
    }

    const size = this.frameSize
    const lift = (this.frame / size) % 2
    const neck = HELMET_TOP + HELMET_HEIGHT - lift
    const shift = Math.round(
      HELMET_CENTERS[this.frameLine / size] -
        HELMET_CENTERS[this.helmetLine / size]
    )

    ctx.clearRect(0, 0, size, size)
    ctx.drawImage(
      this.suitSprite,
      this.frame,
      this.frameLine + neck,
      size,
      size - neck,
      0,
      neck,
      size,
      size - neck
    )
    ctx.drawImage(
      this.suitSprite,
      0,
      this.helmetLine + HELMET_TOP,
      size,
      HELMET_HEIGHT,
      shift,
      HELMET_TOP - lift,
      size,
      HELMET_HEIGHT
    )

    return this.frameCanvas
  }

  upgrade(id: number) {
    this.soundPlayer.playSound(450, 0.05, 'triangle')
    setTimeout(() => {
      this.soundPlayer.playSound(650, 0.05, 'triangle')
    }, 50)
    switch (id) {
      //increase speed
      case 0:
        {
          if (this.speed < 16) {
            this.speed++
            this.game.TextParticles.createTextParticles(
              '+1 speed',
              this.x + this.width / 2,
              this.y + this.height / 2,
              'gold'
            )
          }
        }
        break

      //add 1 hp
      case 1:
        {
          this.hp++
          this.game.TextParticles.createTextParticles(
            '+1 hp',
            this.x + this.width / 2,
            this.y + this.height / 2,
            'gold'
          )
        }
        break

      //increase damage
      case 2:
        {
          if (this.damage < 11) {
            this.damage++
            this.game.TextParticles.createTextParticles(
              '+1 damage',
              this.x + this.width / 2,
              this.y + this.height / 2,
              'gold'
            )
          }
        }
        break

      //increase reload speed
      case 3:
        {
          this.reloadTime = Math.max(1, Math.floor(this.reloadTime / 1.25))
          this.game.TextParticles.createTextParticles(
            '-25% reload time',
            this.x + this.width / 2,
            this.y + this.height / 2,
            'gold'
          )
        }
        break

      case 4:
        {
          this.expRadius = Math.floor(this.expRadius * 1.2)
          this.game.TextParticles.createTextParticles(
            '+20% magnet radius',
            this.x + this.width / 2,
            this.y + this.height / 2,
            'gold'
          )
        }
        break

      //kill all
      case 5:
        {
          for (let i = 0; i < this.game.Enemies.state.length; i++) {
            if (i % 2 == 0) {
              this.game.Enemies.state[i].hp = 0
              this.game.TextParticles.createTextParticles(
                'ULTRA KILL',
                this.x + this.width / 2,
                this.y + this.height / 2,
                'red'
              )
            }
          }
        }
        break

      //fire
      case 6:
        {
          this.flameThrow = 500
          this.game.TextParticles.createTextParticles(
            'FLAMETHROW',
            this.x + this.width / 2,
            this.y + this.height / 2,
            'red'
          )
        }
        break

      //deadless
      case 7: {
        this.deadless = 900
        this.game.TextParticles.createTextParticles(
          'DEADLESS',
          this.x + this.width / 2,
          this.y + this.height / 2,
          'red'
        )
      }
    }
  }
}

export default Player
