import { useEffect, useState } from 'react'
import clsx from 'clsx'
import styles from './style.module.scss'
import { generateRandomNumbers } from '../../utils'

interface CardDescription {
  id: number
  text: string
}

interface CardsProps {
  upgradePick: (id: number) => void
}

const CardsDescription: CardDescription[] = [
  {
    id: 0,
    text: 'increases the players speed by 10%',
  },
  {
    id: 1,
    text: 'adds 1 heart to the player',
  },
  {
    id: 2,
    text: 'upgrade weapon by 1 level',
  },
  {
    id: 3,
    text: 'increases the players reload speed by 25%',
  },
  {
    id: 4,
    text: 'increases crystal collection range by 20%',
  },
  {
    id: 5,
    text: 'Thanos snap...',
  },
  {
    id: 6,
    text: '10 SECONDS OF FLAMETHROWER',
  },
  {
    id: 7,
    text: '10 SECONDS OF IMMORTALITY',
  },
]

const PREV_KEYS = ['ArrowLeft', 'KeyA']
const NEXT_KEYS = ['ArrowRight', 'KeyD']
const PICK_KEYS = ['Enter', 'NumpadEnter', 'Space']

function Cards({ upgradePick }: CardsProps) {
  const [cards, setCards] = useState<CardDescription[]>([])
  // The middle card is selected first
  const [selected, setSelected] = useState(1)

  useEffect(() => {
    const randCards = generateRandomNumbers(0, 7)
    const resultCardsArray = []
    for (let i = 0; i < randCards.length; i++) {
      resultCardsArray.push(CardsDescription[randCards[i]])
    }
    setCards(resultCardsArray)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // A key held down for moving when the cards appeared must not flip through them
      if (event.repeat || cards.length === 0) {
        return
      }

      if (PREV_KEYS.includes(event.code)) {
        setSelected(index => Math.max(0, index - 1))
      } else if (NEXT_KEYS.includes(event.code)) {
        setSelected(index => Math.min(cards.length - 1, index + 1))
      } else if (PICK_KEYS.includes(event.code)) {
        // Keeps Enter from also pressing a focused button
        event.preventDefault()
        upgradePick(cards[Math.min(selected, cards.length - 1)].id)
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [cards, selected, upgradePick])

  return (
    <div className={styles.cards_container}>
      {cards.map((el, index) => (
        <div
          className={clsx(styles.card, index === selected && styles.selected)}
          style={{ backgroundColor: el.id > 4 ? '#c8adf4' : '#96c4f9' }}
          onMouseEnter={() => setSelected(index)}
          onClick={() => upgradePick(el.id)}
          key={'card' + el.id}>
          <div
            className={styles.card_image}
            style={{ '--card-id': el.id } as React.CSSProperties}
          />
          <p>{el.text}</p>
        </div>
      ))}
    </div>
  )
}

export default Cards
