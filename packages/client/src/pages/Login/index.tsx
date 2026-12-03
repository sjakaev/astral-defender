import { Button, Grid, Typography } from '@mui/material'
import style from './styles.module.scss'
import { Helmet } from 'react-helmet'
import Clue from '../../components/Clue'
import LayoutWithBgImage from '../../components/LayoutWithBgImage'

function Login() {
  return (
    <LayoutWithBgImage>
      <Helmet>
        <meta charSet="utf-8" />
        <title>Astral Defender</title>
        <meta name="description" content="Main menu" />
      </Helmet>
      <Grid item className={style.title}>
        <Typography variant="h1" component="h1">
          Astral
        </Typography>
        <Typography variant="h2" component="h1">
          Defender
        </Typography>
      </Grid>
      <div className={style.buttons}>
        <Button href="/game" variant="contained" color="primary" size="large">
          Start
        </Button>
        <Button
          href="/settings"
          variant="contained"
          color="secondary"
          size="large">
          Settings
        </Button>
        <Button
          href="/gameOver"
          variant="contained"
          color="secondary"
          size="large">
          Leaderboard
        </Button>
      </div>
      <Clue />
    </LayoutWithBgImage>
  )
}

export default Login
