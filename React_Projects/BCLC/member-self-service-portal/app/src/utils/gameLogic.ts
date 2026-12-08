// Create a standard deck of 52 cards
export const createDeck = () => {
  const suits = ['♥', '♦', '♠', '♣'];
  const values = ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'K', 'Q', 'J']; // 1=A, 11=J, 12=Q, 13=K

  let deck = [];

  for (let suit of suits) {
    for (let value of values) {
      deck.push({ suit, value });
    }
  }

  // Shuffle the deck
  return shuffleDeck(deck);
};

// Fisher-Yates shuffle algorithm
const shuffleDeck = (deck: any) => {
  let currentIndex = deck.length;
  let temporaryValue, randomIndex;

  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex -= 1;

    temporaryValue = deck[currentIndex];
    deck[currentIndex] = deck[randomIndex];
    deck[randomIndex] = temporaryValue;
  }

  return deck;
};

// Deal initial cards (2 each to player and dealer)
export const dealCards = (deck: any) => {
  const playerCards = [deck.pop(), deck.pop()];
  const dealerCards = [deck.pop(), deck.pop()];

  return {
    updatedDeck: deck,
    playerCards,
    dealerCards
  };
};

// Calculate the value of a hand
export const calculateHandValue = (hand: any) => {
  let value = 0;


  for (let card of hand) {
    if (card.value === 'A') {
      value += 11;
    } else if (['K', 'Q', 'J'].includes(card.value)) {
      value += 10;
    } else {
      value += card.value;
    }
  }

  return value;
};
