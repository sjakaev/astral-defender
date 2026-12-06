import withBase from '../../../helpers/withBase'
import { NavigateFunction } from 'react-router-dom'
import CanvasController from '../../../components/Canvas/controller'
import { IGame } from '../../../components/Canvas/interfaces'
import convertSeconds from '../../../helpers/convertSeconds'
import Camera from './Camera'
import TextParticles from './TextParticles'
import Player from './Player'
import Enemies from './Enemies'
import Exps from './Exp'
import Bullets from './Bullets'
import Background from './Background'
import { IJoystickUpdateEvent } from '../../../components/JoystickComponent/interfaces'
import { loadSettings } from '../../../helpers/settings'
import { getAudioContext } from '../../../helpers/audioContext'
import { DEFAULT_NICKNAME, addScoreRecord } from '../../../helpers/leaderboard'

// Shorter screen side, in game pixels: smaller screens get a zoomed-out view
const MIN_VIEW_SIZE = 640

class Game implements IGame {
  Camera: Camera
  TextParticles: TextParticles
  Player: Player
  Enemies: Enemies
  Exp: Exps
  Bullets: Bullets
  audioContext: AudioContext
  settings = loadSettings()
  // Game ticks per rendered frame
  speed = this.settings.doubleSpeed ? 2 : 1
  music?: HTMLAudioElement
  canvas?: CanvasController
  CanvasWidth = 0
  CanvasHeight = 0
  // Screen pixels per game pixel
  viewScale = 1
  GameTick = 0
  timer = 0
  lastTimerUpdate?: number
  backgroundSpeed = 2
  background: Background

  pause = false
  // Paused by the player, unlike `pause` which is set while upgrade cards are shown
  userPaused = false
  finished = false
  spawnRate = 100
  minEnemyLevel = 1
  maxEnemyLevel = 1
  bossChance = 1000

  destroyers: Array<() => void> = []
  // Changes on every init/destroy so a stale pending init can detect it was cancelled
  private initId = 0

  constructor(
    public setShowCards: React.Dispatch<React.SetStateAction<boolean>>,
    public navigate: NavigateFunction,
    public setPaused: React.Dispatch<React.SetStateAction<boolean>>
  ) {
    this.audioContext = getAudioContext()
    this.updateViewSize()
    this.background = new Background(withBase('/images/game-background.webp'))
    this.Camera = new Camera(this)
    this.TextParticles = new TextParticles(this)
    this.Player = new Player(this)
    this.Enemies = new Enemies(this)
    this.Exp = new Exps(this)
    this.Bullets = new Bullets(this)

    if (this.settings.music) {
      this.music = new Audio(withBase('/audio/monster-hunt.m4a'))
      this.music.loop = true
      this.music.volume = 0.5
    }
  }

  private updateViewSize = () => {
    const { innerWidth, innerHeight } = window
    this.viewScale = Math.min(
      1,
      Math.min(innerWidth, innerHeight) / MIN_VIEW_SIZE
    )
    this.CanvasWidth = Math.round(innerWidth / this.viewScale)
    this.CanvasHeight = Math.round(innerHeight / this.viewScale)
    this.canvas?.resize(this.CanvasWidth, this.CanvasHeight)
  }

  private playMusic() {
    // The browser may block playback until the page gets a user gesture
    this.music?.play().catch(() => undefined)
  }

  init() {
    const initId = ++this.initId

    Promise.all(
      [this.Player, this.Enemies, this.Bullets, this.Exp].map(
        component =>
          new Promise<void>((resolve, reject) => {
            const { sprite } = component
            const onLoad = () => {
              component.spriteIsLoaded = true
              resolve()
            }

            // The sprite starts loading in the constructor and may already be done
            if (sprite.complete && sprite.naturalWidth > 0) {
              onLoad()
              return
            }
            sprite.addEventListener('load', onLoad, { once: true })
            sprite.addEventListener(
              'error',
              () => reject(new Error(`Failed to load sprite: ${sprite.src}`)),
              { once: true }
            )
          })
      )
    ).then(() => {
      if (initId !== this.initId) {
        return
      }

      this.initAnimate()
      this.playMusic()

      this.destroyers.push(this.initListeners())

      this.lastTimerUpdate = performance.now()
      this.updateTimer()
    })
  }

  private initAnimate() {
    if (this.canvas) {
      this.canvas.resize(this.CanvasWidth, this.CanvasHeight)
      this.canvas.initAnimate()
    }
  }

  private initListeners() {
    const pressedKeys: Record<string, boolean> = {}

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape' && !event.repeat) {
        this.togglePause()
        return
      }

      pressedKeys[event.code] = true
      updatePlayerVelocity()
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      pressedKeys[event.code] = false
      updatePlayerVelocity()
    }

    // -1, 0 or 1 along one axis
    const axis = (negative: string[], positive: string[]) =>
      Number(positive.some(code => pressedKeys[code])) -
      Number(negative.some(code => pressedKeys[code]))

    // Twin-stick keeps the arrows for shooting
    const { twinStick } = this.settings
    const moveKeys = {
      left: twinStick ? ['KeyA'] : ['KeyA', 'ArrowLeft'],
      right: twinStick ? ['KeyD'] : ['KeyD', 'ArrowRight'],
      up: twinStick ? ['KeyW'] : ['KeyW', 'ArrowUp'],
      down: twinStick ? ['KeyS'] : ['KeyS', 'ArrowDown'],
    }

    const updatePlayerVelocity = () => {
      this.Player.vx = axis(moveKeys.left, moveKeys.right) * this.Player.speed
      this.Player.vy = axis(moveKeys.up, moveKeys.down) * this.Player.speed

      if (twinStick) {
        this.Player.aimX = axis(['ArrowLeft'], ['ArrowRight'])
        this.Player.aimY = axis(['ArrowUp'], ['ArrowDown'])
      }
    }

    // Mobile browsers start sound only after the player touches the page
    const handlePointerDown = () => {
      this.audioContext.resume().catch(() => undefined)
      if (!this.userPaused && this.music?.paused) {
        this.playMusic()
      }
    }

    // A call or an app switch on the phone must not cost the run
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        return
      }
      if (!this.userPaused) {
        this.togglePause()
      }
      this.music?.pause()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('resize', this.updateViewSize)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('resize', this.updateViewSize)
    }
  }

  togglePause = () => {
    // Upgrade cards already hold the game and must be answered first
    if (this.pause || this.finished) {
      return
    }

    this.userPaused = !this.userPaused
    if (this.userPaused) {
      this.music?.pause()
      this.canvas?.pause()
    } else {
      // The time spent on pause must not count as a played second
      this.lastTimerUpdate = performance.now()
      this.playMusic()
      this.canvas?.resume()
    }
    this.setPaused(this.userPaused)
  }

  handleJoystickMove = (event: IJoystickUpdateEvent) => {
    const { x, y } = event

    const magnitude = Math.hypot(x, y)
    if (magnitude === 0) {
      this.handleJoystickStop()
      return
    }

    const normalizedX = x / magnitude
    const normalizedY = y / magnitude

    this.Player.vx = normalizedX * this.Player.speed
    this.Player.vy = -normalizedY * this.Player.speed
  }

  handleJoystickStop = () => {
    this.Player.vx = 0
    this.Player.vy = 0
  }

  handleAimMove = ({ x, y }: IJoystickUpdateEvent) => {
    this.Player.aimX = x
    this.Player.aimY = -y
  }

  handleAimStop = () => {
    this.Player.aimX = 0
    this.Player.aimY = 0
  }

  private updateTimer() {
    if (!this.pause && this.lastTimerUpdate) {
      const now = performance.now()
      if (now - this.lastTimerUpdate >= 1000 / this.speed) {
        this.lastTimerUpdate = now
        this.timer++

        if (this.bossChance > 10) {
          this.bossChance -= 2
        }
        if (this.timer % 60 === 0) {
          if (this.timer % 120 === 0 && this.maxEnemyLevel < 4) {
            this.maxEnemyLevel += 1
          }
          this.spawnRate = Math.floor(this.spawnRate / 1.2) + 1
        }
      }
    }
  }

  render(ctx: CanvasRenderingContext2D) {
    for (let tick = 0; tick < this.speed; tick++) {
      if (tick > 0) {
        ctx.clearRect(0, 0, this.CanvasWidth, this.CanvasHeight)
      }
      this.tick(ctx)

      // A level up or the end of the game stops the remaining ticks of the frame
      if (this.pause || this.Player.hp === 0) {
        break
      }
    }
  }

  private tick(ctx: CanvasRenderingContext2D) {
    this.Camera.cameraMovement()
    this.background.draw(
      ctx,
      -this.Camera.x,
      -this.Camera.y,
      this.CanvasWidth,
      this.CanvasHeight
    )
    this.Bullets.renderBullet(ctx)
    this.Bullets.createBullet()
    this.Enemies.renderEnemies(ctx)
    this.Exp.renderExp(ctx)
    this.Camera.cameraMovement()
    this.Player.renderPlayer(ctx)
    this.TextParticles.renderTextParticles(ctx)
    this.Enemies.createEnemy()
    this.drawTimer(ctx)
    this.updateTimer()

    if (this.Player.hp === 0) {
      this.finishGame()
    }

    this.GameTick++
  }

  destroy() {
    this.initId++
    this.music?.pause()
    this.destroyers.forEach(func => func())
    this.destroyers = []
  }

  handleUpgrade(id: number) {
    this.pause = false
    this.canvas?.resume()
    this.setShowCards(false)
    this.Player.upgrade(id)
  }

  private drawTimer(ctx: CanvasRenderingContext2D) {
    ctx.save()
    ctx.strokeStyle = 'white'
    ctx.fillStyle = '#242424'

    // Calculate the font size as 2% of the height of the canvass
    // At least 14 screen pixels, also on zoomed-out phone screens
    const fontSize = Math.max(14 / this.viewScale, this.CanvasHeight * 0.025)
    ctx.font = `${fontSize}px pixel`
    ctx.textBaseline = 'top'

    // Scale-aware text positioning
    // Use relative positions based on fontSize
    const timerText = convertSeconds(this.timer)
    const hpText = `HP: ${this.Player.hp}`
    const lvlText = `LVL: ${this.Player.level}`

    // Timer center
    const timerX = this.CanvasWidth / 2 - ctx.measureText(timerText).width / 2
    const timerY = fontSize + 10 // Top indent

    // HP on the right
    const hpX = this.CanvasWidth - ctx.measureText(lvlText).width - 10
    const hpY = fontSize + 10

    // LVL on the left
    const lvlX = 10
    const lvlY = fontSize + 10

    // Timer rendering
    ctx.fillText(timerText, timerX, timerY)
    ctx.strokeText(timerText, timerX, timerY)

    // HP rendering
    ctx.fillText(hpText, hpX, hpY)
    ctx.strokeText(hpText, hpX, hpY)

    // LVL rendering
    ctx.fillText(lvlText, lvlX, lvlY)
    ctx.strokeText(lvlText, lvlX, lvlY)

    ctx.restore()
  }

  private finishGame() {
    // Called on every tick until the page changes: the result is saved once
    if (this.finished) {
      return
    }
    this.finished = true

    const result = {
      time: this.timer,
      level: this.Player.level,
      diedEnemies: this.Enemies.diedEnemies,
    }
    const recordId = addScoreRecord({
      ...result,
      nickname: this.settings.nickname.trim() || DEFAULT_NICKNAME,
      difficulty: this.settings.difficulty,
      doubleSpeed: this.settings.doubleSpeed,
    })

    this.navigate('/gameOver', { state: { ...result, recordId } })
  }
}

export default Game
