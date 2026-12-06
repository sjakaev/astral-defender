import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Button, Typography } from '@mui/material'
import clsx from 'clsx'
import LayoutWithBgImage from '../../components/LayoutWithBgImage'
import recolorSuit from '../../helpers/recolorSuit'
import {
  DEFAULT_SETTINGS,
  DIFFICULTIES,
  NICKNAME_MAX_LENGTH,
  SUIT_COLORS,
  Settings as GameSettings,
  loadSettings,
  saveSettings,
} from '../../helpers/settings'
import withBase from '../../helpers/withBase'
import styles from './styles.module.scss'

const SPRITE_FRAME_SIZE = 16

const Settings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [sprite, setSprite] = useState<HTMLImageElement | null>(null)
  const previewRef = useRef<HTMLCanvasElement>(null)

  // Stored settings are read after mount to keep the first render equal to SSR
  useEffect(() => {
    setSettings(loadSettings())

    const image = new Image()
    image.onload = () => setSprite(image)
    image.src = withBase('/images/game/player.png')
  }, [])

  useEffect(() => {
    const ctx = previewRef.current?.getContext('2d')
    if (!ctx || !sprite) {
      return
    }

    ctx.clearRect(0, 0, SPRITE_FRAME_SIZE, SPRITE_FRAME_SIZE)
    ctx.drawImage(
      recolorSuit(sprite, settings.suitColor),
      0,
      0,
      SPRITE_FRAME_SIZE,
      SPRITE_FRAME_SIZE,
      0,
      0,
      SPRITE_FRAME_SIZE,
      SPRITE_FRAME_SIZE
    )
  }, [sprite, settings.suitColor])

  const update = (changes: Partial<GameSettings>) => {
    const nextSettings = { ...settings, ...changes }
    setSettings(nextSettings)
    saveSettings(nextSettings)
  }

  return (
    <LayoutWithBgImage>
      <Helmet>
        <meta charSet="utf-8" />
        <title>Settings</title>
        <meta name="description" content="Game settings" />
      </Helmet>
      <Typography className={styles.title} variant="h2" component="h1">
        Settings
      </Typography>
      <div className={styles.form}>
        <label className={styles.field}>
          <span className={styles.label}>Nickname</span>
          <input
            className={styles.input}
            type="text"
            value={settings.nickname}
            maxLength={NICKNAME_MAX_LENGTH}
            placeholder="Player"
            onChange={event => update({ nickname: event.target.value })}
          />
        </label>

        <div className={styles.field}>
          <span className={styles.label}>Suit color</span>
          <div className={styles.suit}>
            <canvas
              className={styles.preview}
              ref={previewRef}
              width={SPRITE_FRAME_SIZE}
              height={SPRITE_FRAME_SIZE}
            />
            <div className={styles.colors}>
              {SUIT_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Suit color ${color}`}
                  aria-pressed={settings.suitColor === color}
                  className={clsx(
                    styles.color,
                    settings.suitColor === color && styles.selected
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => update({ suitColor: color })}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Difficulty</span>
          <div className={styles.options}>
            {DIFFICULTIES.map(difficulty => (
              <button
                key={difficulty}
                type="button"
                aria-pressed={settings.difficulty === difficulty}
                className={clsx(
                  styles.option,
                  settings.difficulty === difficulty && styles.selected
                )}
                onClick={() => update({ difficulty })}>
                {difficulty}
              </button>
            ))}
          </div>
        </div>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.doubleSpeed}
            onChange={event => update({ doubleSpeed: event.target.checked })}
          />
          <span className={styles.checkmark} />
          <span>x2 game speed</span>
        </label>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.music}
            onChange={event => update({ music: event.target.checked })}
          />
          <span className={styles.checkmark} />
          <span>Music</span>
        </label>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.twinStick}
            onChange={event => update({ twinStick: event.target.checked })}
          />
          <span className={styles.checkmark} />
          <span>
            Twin-stick
            <span className={styles.hint}>
              WASD move, arrows shoot. Two joysticks on touch screens
            </span>
          </span>
        </label>
      </div>
      <Button variant="contained" color="primary" href="/game">
        Start
      </Button>
      <Button variant="contained" color="secondary" href="/">
        Main menu
      </Button>
    </LayoutWithBgImage>
  )
}

export default Settings
