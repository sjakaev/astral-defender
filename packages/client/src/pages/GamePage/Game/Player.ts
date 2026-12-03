import withBase from '../../../helpers/withBase'
import Game from '.'
import { isPointInsideCircle } from '../utils'
import { SoundPlayer } from './SoundPlayer'
import recolorSuit from '../../../helpers/recolorSuit'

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
  frameSize = 16
  frameLine = 0
  frame = 0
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
  spriteIsLoaded = false

  constructor(game: Game) {
    this.game = game
    this.soundPlayer = new SoundPlayer(this.game.audioContext)
    this.soundPlayer.setVolume(0.2)

    this.sprite = new Image()
    this.sprite.src = withBase('/images/game/player.png')

    this.hp = this.game.difficulty.hp
    this.suitSprite = this.sprite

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

      ctx.drawImage(
        this.suitSprite,
        this.frame,
        this.frameLine,
        this.frameSize,
        this.frameSize,
        Math.floor(this.x + this.game.Camera.x),
        Math.floor(this.y + this.game.Camera.y),
        this.width,
        this.height
      )

      ctx.globalAlpha = 1

      this.renderNickname(ctx)

      ctx.save()
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, this.game.CanvasWidth, 10)
      ctx.fillStyle = 'rgb(55, 150, 155)'
      ctx.fillRect(0, 0, (this.exp / this.nextExp) * this.game.CanvasWidth, 10)

      this.x += this.vx
      this.y += this.vy

      if (this.vx === 0 && this.vy === 0) {
        this.frame = 0
      } else {
        let angle = Math.atan2(-this.vy, this.vx) * (180 / Math.PI)
        if (angle < 0) angle += 360

        let frameLineIndex = 0

        if (angle >= 247.5 && angle < 292.5) {
          frameLineIndex = 0
        } else if (angle >= 202.5 && angle < 247.5) {
          frameLineIndex = 1
        } else if (angle >= 157.5 && angle < 202.5) {
          frameLineIndex = 2
        } else if (angle >= 112.5 && angle < 157.5) {
          frameLineIndex = 3
        } else if (angle >= 67.5 && angle < 112.5) {
          frameLineIndex = 4
        } else if (angle >= 22.5 && angle < 67.5) {
          frameLineIndex = 5
        } else if (
          (angle >= 0 && angle < 22.5) ||
          (angle >= 337.5 && angle <= 360)
        ) {
          frameLineIndex = 6
        } else if (angle >= 292.5 && angle < 337.5) {
          frameLineIndex = 7
        }

        this.frameLine = frameLineIndex * this.frameSize

        const magnitude = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
        if (magnitude !== 0) {
          this.lastDirectionX = this.vx / magnitude
          this.lastDirectionY = this.vy / magnitude
        }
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

  private renderNickname(ctx: CanvasRenderingContext2D) {
    const { nickname } = this.game.settings
    if (!nickname) {
      return
    }

    ctx.save()
    ctx.font = '12px "Press Start 2P"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillStyle = '#242424'
    ctx.fillText(
      nickname,
      Math.floor(this.x + this.game.Camera.x + this.width / 2),
      Math.floor(this.y + this.game.Camera.y)
    )
    ctx.restore()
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
