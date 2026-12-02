import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';

interface CardItem {
  id: number;
  symbol: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const ICON_PAIRS: string[] = ['🐾', '❤️', '🌲', '⭐', '🔔', '🎁'];

const shuffleArray = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const createGameCards = (): CardItem[] => {
  const doubledIcons = [...ICON_PAIRS, ...ICON_PAIRS];
  return shuffleArray(doubledIcons).map((icon, index) => ({
    id: index,
    symbol: icon,
    isFlipped: false,
    isMatched: false,
  }));
};

const App = () => {
  const [cards, setCards] = useState<CardItem[]>(() => createGameCards());
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [matches, setMatches] = useState<number>(0);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [gameWon, setGameWon] = useState<boolean>(false);

  const winOpacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const totalPairs = cards.length / 2;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCardPress = (pressedId: number) => {
    if (gameWon || isChecking) return;

    const currentCard = cards.find((c) => c.id === pressedId);
    if (!currentCard || currentCard.isFlipped || currentCard.isMatched) return;

    const updatedCards = cards.map((c) =>
      c.id === pressedId ? { ...c, isFlipped: true } : c
    );
    const nextSelected = [...selectedIds, pressedId];

    setCards(updatedCards);
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      setIsChecking(true);
      const [firstId, secondId] = nextSelected;
      const firstCard = updatedCards.find((c) => c.id === firstId);
      const secondCard = updatedCards.find((c) => c.id === secondId);

      if (firstCard && secondCard && firstCard.symbol === secondCard.symbol) {
        setCards(
          updatedCards.map((c) =>
            c.id === firstId || c.id === secondId ? { ...c, isMatched: true } : c
          )
        );
        setMatches((prev) => prev + 1);
        setSelectedIds([]);
        setIsChecking(false);
      } else {
        timeoutRef.current = setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              (c.id === firstId || c.id === secondId) && !c.isMatched
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setSelectedIds([]);
          setIsChecking(false);
        }, 1000);
      }
    }
  };

  useEffect(() => {
    if (matches === totalPairs && totalPairs > 0) {
      setGameWon(true);
      Animated.timing(winOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [matches, totalPairs, winOpacity]);

  const handleRestart = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    winOpacity.setValue(0);
    setCards(createGameCards());
    setSelectedIds([]);
    setMatches(0);
    setIsChecking(false);
    setGameWon(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header1}>Welcome Rehan!</Text>
      <Text style={styles.header2}>Memory Pair Game</Text>
      <Text style={styles.matchText}>
        Matches: {matches} / {totalPairs}
      </Text>

      <View style={styles.grid}>
        {cards.map((card) => {
          const showSymbol = card.isFlipped || card.isMatched;
          return (
            <TouchableOpacity
              key={card.id}
              activeOpacity={0.8}
              style={[
                styles.card,
                showSymbol && styles.cardFlipped,
                card.isMatched && styles.cardMatched,
              ]}
              onPress={() => handleCardPress(card.id)}
            >
              <Text style={styles.cardIcon}>
                {showSymbol ? card.symbol : '?'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {gameWon && (
        <Animated.View style={[styles.winMessage, { opacity: winOpacity }]}>
          <View style={styles.winMessageContent}>
            <Text style={styles.winText}>Congratulations Rehan!</Text>
            <Text style={styles.winText}>You Won! 🎉🎉</Text>
            <View style={styles.restartButton}>
              <Button title="Restart" onPress={handleRestart} />
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
  },
  header1: {
    fontSize: 36,
    marginBottom: 10,
    color: 'green',
  },
  header2: {
    fontSize: 18,
    marginBottom: 12,
    color: 'black',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  matchText: {
    fontSize: 18,
    color: 'black',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 400,
  },
  card: {
    width: 80,
    height: 80,
    margin: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'red',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'black',
  },
  cardFlipped: {
    backgroundColor: '#E8F4FF',
  },
  cardMatched: {
    borderColor: 'green',
    borderWidth: 2,
  },
  cardIcon: {
    fontSize: 34,
    color: 'black',
  },
  winMessage: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  winMessageContent: {
    backgroundColor: 'green',
    padding: 24,
    borderRadius: 10,
    alignItems: 'center',
  },
  winText: {
    fontSize: 28,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  restartButton: {
    marginTop: 16,
    color: 'white',
    backgroundColor: 'white',
    borderRadius: 5
  },
});

export default App;