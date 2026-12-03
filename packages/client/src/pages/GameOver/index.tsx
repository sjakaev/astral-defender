import withBase from '../../helpers/withBase'
import { useLocation } from 'react-router-dom'
import { Button, Grid, Link, List, ListItem, Typography } from '@mui/material'
import { Helmet } from 'react-helmet'
import LayoutWithBgImage from '../../components/LayoutWithBgImage'
import styles from './styles.module.scss'
import convertSeconds from '../../helpers/convertSeconds'

const GameOver = () => {
  const location = useLocation()
  // No router state on a direct load or refresh
  const {
    nickname = '',
    time = 0,
    level = 0,
    diedEnemies = 0,
  } = location.state ?? {}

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
      {nickname && (
        <Typography variant="h4" component="p" sx={{ width: '100%' }}>
          {nickname}
        </Typography>
      )}
      <List sx={{ width: '100%' }}>
        <ListItem className={styles.listItem}>
          <img src={withBase('/images/time.png')} alt="time" />
          <span className={styles.listTextLabel}>time</span>
          {convertSeconds(time)}
        </ListItem>
        <ListItem className={styles.listItem}>
          <img src={withBase('/images/monsters.png')} alt="monsters" />
          <span className={styles.listTextLabel}>monsters</span>
          {diedEnemies}
        </ListItem>
        <ListItem className={styles.listItem}>
          <img src={withBase('/images/levels.png')} alt="levels" />
          <span className={styles.listTextLabel}>levels</span>
          {level}
          {/* <div>
            {hp && (
              <div className={styles.levelsItem}>
                <img src={withBase('/images/heart.png')} alt="HP" />
                <span>{hp}</span>
              </div>
            )}
            {level && (
              <div className={styles.levelsItem}>
                <img src={withBase('/images/gun.png')} alt="Gun" />
                <span>{level}</span>
              </div>
            )}
          </div> */}
        </ListItem>
      </List>
      <Button
        sx={{
          marginRight: 'auto',
        }}
        type="submit"
        variant="contained"
        color="primary"
        href="/game">
        Restart
      </Button>
      <Button type="submit" variant="contained" color="secondary">
        <Link href="/main_menu">Main menu</Link>
      </Button>
    </LayoutWithBgImage>
  )
}

export default GameOver
