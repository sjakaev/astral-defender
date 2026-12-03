import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button, Grid, List, ListItem, Typography } from '@mui/material'
import { Helmet } from 'react-helmet'
import clsx from 'clsx'
import LayoutWithBgImage from '../../components/LayoutWithBgImage'
import styles from './styles.module.scss'
import convertSeconds from '../../helpers/convertSeconds'
import withBase from '../../helpers/withBase'
import { ScoreRecord, loadLeaderboard } from '../../helpers/leaderboard'

const GameOver = () => {
  const location = useLocation()
  // No router state on a direct load or refresh: only the leaderboard is shown
  const result = location.state
  const [leaderboard, setLeaderboard] = useState<ScoreRecord[]>([])

  // Read after mount to keep the first render equal to SSR
  useEffect(() => {
    setLeaderboard(loadLeaderboard())
  }, [])

  return (
    <LayoutWithBgImage>
      <Helmet>
        <meta charSet="utf-8" />
        <title>Result</title>
        <meta name="description" content="Result of attempt" />
      </Helmet>
      <Grid item className={styles.title}>
        <Typography variant="h1" component="h1">
          Astral
        </Typography>
        <Typography variant="h2" component="h1">
          Defender
        </Typography>
      </Grid>
      {result && (
        <List sx={{ width: '100%' }}>
          <ListItem className={styles.listItem}>
            <img src={withBase('/images/time.png')} alt="time" />
            <span className={styles.listTextLabel}>time</span>
            {convertSeconds(result.time)}
          </ListItem>
          <ListItem className={styles.listItem}>
            <img src={withBase('/images/monsters.png')} alt="monsters" />
            <span className={styles.listTextLabel}>monsters</span>
            {result.diedEnemies}
          </ListItem>
          <ListItem className={styles.listItem}>
            <img src={withBase('/images/levels.png')} alt="levels" />
            <span className={styles.listTextLabel}>levels</span>
            {result.level}
          </ListItem>
        </List>
      )}
      <div className={styles.leaderboard}>
        <Typography variant="h4" component="h2">
          Leaderboard
        </Typography>
        {leaderboard.length === 0 ? (
          <p className={styles.empty}>No records yet</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Mode</th>
                <th>Time</th>
                <th>Kills</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((record, index) => (
                <tr
                  key={record.id}
                  className={clsx(
                    record.id === result?.recordId && styles.current
                  )}>
                  <td>{index + 1}</td>
                  <td className={styles.name}>{record.nickname}</td>
                  <td>
                    {record.difficulty}
                    {record.doubleSpeed && ' x2'}
                  </td>
                  <td>{convertSeconds(record.time)}</td>
                  <td>{record.diedEnemies}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Button
        sx={{
          marginRight: 'auto',
        }}
        variant="contained"
        color="primary"
        href="/game">
        {result ? 'Restart' : 'Start'}
      </Button>
      <Button variant="contained" color="secondary" href="/">
        Main menu
      </Button>
    </LayoutWithBgImage>
  )
}

export default GameOver
