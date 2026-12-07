import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { Helmet } from 'react-helmet'
import { Typography } from '@mui/material'
import PreviousPageBtn from '../../components/PreviousPageBtn'
import styles from './styles.module.scss'
import withBase from '../../helpers/withBase'
import { DEFAULT_SETTINGS, loadSettings } from '../../helpers/settings'

const breakpointSizes = {
  fontSize: {
    xxl: '2rem',
    xl: '2rem',
    lg: '2rem',
    md: '1rem',
    sm: '1rem',
    xs: '1rem',
  },
}

const Guide = () => {
  const [twinStick, setTwinStick] = useState(DEFAULT_SETTINGS.twinStick)

  // Read after mount to keep the first render equal to SSR
  useEffect(() => {
    setTwinStick(loadSettings().twinStick)
  }, [])

  return (
    <section className={styles.section}>
      <Helmet>
        <meta charSet="utf-8" />
        <title>Guide</title>
        <meta name="description" content="Guide" />
      </Helmet>
      <div className={styles.progressbar} />
      <div className={clsx('container', styles.wrapper)}>
        <div className={styles.header}>
          <PreviousPageBtn />
          <Typography sx={breakpointSizes} variant="h4">
            Level progress
          </Typography>
        </div>
        <div className={styles.keyboardControls}>
          <img
            className={styles.image}
            src={withBase('/images/guide.png')}
            alt=""
          />
          <p>
            {twinStick
              ? 'WASD to move, arrows to shoot'
              : 'WASD or arrows to move. You shoot where you move'}
          </p>
        </div>
        <div className={styles.touchControls}>
          <div className={styles.joysticks}>
            <div className={styles.joystick}>
              <span />
            </div>
            {twinStick && (
              <div className={clsx(styles.joystick, styles.aim)}>
                <span />
              </div>
            )}
          </div>
          <p>
            {twinStick
              ? 'Left thumb moves, right thumb shoots'
              : 'Drag the joystick to move. You shoot where you move'}
          </p>
        </div>
        <ul className={styles.monsterList}>
          <li className={styles.monsterListItem}>
            <img
              className={styles.monsterListImage}
              src={withBase('/images/monster1.png')}
              alt="monster-john"
            />
            <span>1 lvl</span>
            <span>2 hp</span>
            <span>0 min</span>
          </li>
          <li className={styles.monsterListItem}>
            <img
              className={styles.monsterListImage}
              src={withBase('/images/monster2.png')}
              alt="monster-arnold"
            />
            <span>2 lvl</span>
            <span>6 hp</span>
            <span>2 min</span>
          </li>
          <li className={styles.monsterListItem}>
            <img
              className={styles.monsterListImage}
              src={withBase('/images/monster3.png')}
              alt="monster-pit"
            />
            <span>3 lvl</span>
            <span>10 hp</span>
            <span>4 min</span>
          </li>
          <li className={styles.monsterListItem}>
            <img
              className={styles.monsterListImage}
              src={withBase('/images/monster4.png')}
              alt="monster-alex"
            />
            <span>4 lvl</span>
            <span>14 hp</span>
            <span>6 min</span>
          </li>
        </ul>
      </div>
    </section>
  )
}

export default Guide
