import { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet'
import Cards from './Game/Cards'
import styles from './styles.module.scss'
import Game from './Game'
import { useNavigate } from 'react-router-dom'
import Canvas from '../../components/Canvas'
import { Button } from '@mui/material'
import clsx from 'clsx'
import IconButton from '@mui/material/IconButton'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import PauseIcon from '@mui/icons-material/Pause'
import { useFullScreen } from '../../hooks/useFullScreen'
import JoystickComponent from '../../components/JoystickComponent/JoystickComponent'
import { IJoystickUpdateEvent } from '../../components/JoystickComponent/interfaces'

function GamePage() {
  const [showCards, setShowCards] = useState(false)
  const [paused, setPaused] = useState(false)
  const navigate = useNavigate()
  const [game, setGame] = useState<Game | null>(null)
  const { isFullScreen, toggleFullScreen } = useFullScreen()
  // Shown on computers only: phones play fine without it, and iPhone has no fullscreen API
  const [canFullScreen, setCanFullScreen] = useState(false)

  useEffect(() => {
    const isSupported = Boolean(
      document.fullscreenEnabled ||
        document.documentElement.webkitRequestFullscreen
    )
    setCanFullScreen(
      isSupported && !window.matchMedia('(pointer: coarse)').matches
    )
  }, [])

  useEffect(() => {
    if (game === null && typeof window !== 'undefined') {
      setGame(new Game(setShowCards, navigate, setPaused))
    }
  }, [game, navigate])

  const handleUpgrade = useCallback(
    (id: number) => game?.handleUpgrade(id),
    [game]
  )

  const handleJoystickMove = useCallback(
    (event: IJoystickUpdateEvent) => {
      game?.handleJoystickMove(event)
    },
    [game]
  )

  const handleJoystickStop = useCallback(() => {
    game?.handleJoystickStop()
  }, [game])

  const handleAimMove = useCallback(
    (event: IJoystickUpdateEvent) => game?.handleAimMove(event),
    [game]
  )

  const handleAimStop = useCallback(() => game?.handleAimStop(), [game])

  const twinStick = game?.settings.twinStick ?? false

  return (
    <div className={styles.canvas_container}>
      <Helmet>
        <meta charSet="utf-8" />
        <title>Astral Defender</title>
        <meta name="description" content="Game Astral Defender" />
      </Helmet>
      {game && <Canvas game={game} />}
      {/* Before the overlays: the cards and the pause screen stay on top of the joystick zone */}
      <JoystickComponent
        side={twinStick ? 'left' : 'right'}
        onMove={handleJoystickMove}
        onStop={handleJoystickStop}
      />
      {twinStick && (
        <JoystickComponent
          side="right"
          variant="aim"
          onMove={handleAimMove}
          onStop={handleAimStop}
        />
      )}
      {showCards && <Cards upgradePick={handleUpgrade} />}
      {paused && (
        <div className={styles.pause}>
          <p className={styles.pause_title}>Pause</p>
          <Button
            variant="contained"
            color="primary"
            onClick={game?.togglePause}>
            Resume
          </Button>
          <p className={styles.pause_hint}>or press Esc</p>
        </div>
      )}
      <div
        className={clsx(
          styles.button_container,
          // Both bottom corners belong to the joysticks
          twinStick && styles.button_container_top
        )}>
        <IconButton
          aria-label="Pause"
          onClick={game?.togglePause}
          disableRipple={true}
          sx={{ padding: '0.3rem' }}>
          <PauseIcon sx={{ fontSize: '4rem' }} />
        </IconButton>
        {canFullScreen && (
          <IconButton
            aria-label="Fullscreen"
            onClick={toggleFullScreen}
            disableRipple={true}
            sx={{ padding: '0.3rem' }}>
            {isFullScreen ? (
              <FullscreenExitIcon sx={{ fontSize: '4rem' }} />
            ) : (
              <FullscreenIcon sx={{ fontSize: '4rem' }} />
            )}
          </IconButton>
        )}
        <Button href="/" variant="contained" color="primary">
          Exit
        </Button>
      </div>
    </div>
  )
}

export default GamePage
