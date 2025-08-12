import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  ImageBackground, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as Font from 'expo-font';

// Importăm JSON-ul cu întrebări
const questionsData = require('../assets/data/questions.json');

interface Player {
  id: string;
  name: string;
  imageUri?: string | null;
}

interface Challenge {
  type: 'question' | 'challenge';
  text: string;
  targetRequired: boolean;
}

const GameScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const players: Player[] = route.params?.players || [];

  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [targetPlayer, setTargetPlayer] = useState<Player | null>(null);
  const [fontLoaded, setFontLoaded] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    // Verificăm dacă avem jucători
    if (players.length === 0) {
      Alert.alert(
        'Niciun jucător!', 
        'Trebuie să adaugi jucători mai întâi!',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Jucatori' as never)
          }
        ]
      );
      return;
    }

    // Încărcăm fontul
    Font.loadAsync({
      'ComicNeue-Bold': require('../assets/fonts/ComicNeue-Bold.ttf')
    }).then(() => setFontLoaded(true));

    // Încărcăm întrebările din JSON
    setChallenges(questionsData);
    
    // Începem jocul
    setGameStarted(true);
  }, [players, navigation]);

  useEffect(() => {
    if (challenges.length > 0 && gameStarted) {
      pickRandomChallenge();
    }
  }, [challenges, gameStarted]);

  const getPlayerImage = (imageUri: string | null | undefined) => {
    if (!imageUri) return require('../assets/pfp/pfp-0.jpeg');
    if (imageUri.startsWith('stock-')) {
      const stockImages = [
        require('../assets/pfp/pfp-0.jpeg'),
        require('../assets/pfp/pfp-1.jpeg'),
        require('../assets/pfp/pfp-2.jpeg'),
        require('../assets/pfp/pfp-3.jpeg'),
        require('../assets/pfp/pfp-4.jpeg'),
        require('../assets/pfp/pfp-5.jpeg'),
        require('../assets/pfp/pfp-6.jpeg'),
      ];
      const index = parseInt(imageUri.split('-')[1], 10);
      return stockImages[index] || stockImages[0];
    }
    return { uri: imageUri };
  };

  const pickRandomChallenge = () => {
    if (challenges.length === 0) return;
    
    const randomChallenge = challenges[Math.floor(Math.random() * challenges.length)];
    setCurrentChallenge(randomChallenge);
    
    if (randomChallenge.targetRequired && players.length > 1) {
      // Alegem un jucător diferit de cel curent ca target
      const otherPlayers = players.filter((_, index) => index !== currentPlayerIndex);
      const randomTarget = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
      setTargetPlayer(randomTarget);
    } else {
      setTargetPlayer(null);
    }
  };

  const handleAcceptChallenge = () => {
    Alert.alert(
      'Provocare acceptată!',
      'Bravo! Mergi la următorul jucător.',
      [
        {
          text: 'Următorul jucător',
          onPress: goToNextPlayer
        }
      ]
    );
  };

  const handleRefuseChallenge = () => {
    Alert.alert(
      '🍺 Shot time!',
      `${currentPlayer.name} trebuie să bea un shot pentru că nu a acceptat provocarea!`,
      [
        {
          text: 'Shot băut! Următorul',
          onPress: goToNextPlayer
        }
      ]
    );
  };

  const goToNextPlayer = () => {
    const nextIndex = (currentPlayerIndex + 1) % players.length;
    setCurrentPlayerIndex(nextIndex);
    pickRandomChallenge();
  };

  const renderChallengeText = () => {
    if (!currentChallenge) return '';
    let text = currentChallenge.text;
    if (currentChallenge.targetRequired && targetPlayer) {
      text = text.replace('{target}', targetPlayer.name);
    }
    return text;
  };

  if (!fontLoaded || !gameStarted || challenges.length === 0) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#00BFFF" />
        <Text style={styles.loadingText}>Se încarcă jocul...</Text>
      </View>
    );
  }

  if (players.length === 0) {
    return null; // Alert-ul va redirecționa
  }

  const currentPlayer = players[currentPlayerIndex];

  return (
    <ImageBackground
      source={require('../assets/bg/players-bg.jpg')} // Folosim același background ca la Players
      style={styles.container}
    >
      <View style={styles.gameContent}>
        {/* Header cu jucătorul curent */}
        <View style={styles.currentPlayerSection}>
          <Text style={styles.turnText}>Rândul lui:</Text>
          <Text style={styles.playerName}>{currentPlayer.name}</Text>
          <Image 
            source={getPlayerImage(currentPlayer.imageUri)} 
            style={styles.playerAvatar} 
          />
        </View>

        {/* Provocarea */}
        <View style={styles.challengeSection}>
          <Text style={styles.challengeType}>
            {currentChallenge?.type === 'question' ? '❓ ÎNTREBARE' : '🎭 PROVOCARE'}
          </Text>
          <Text style={styles.challengeText}>{renderChallengeText()}</Text>
        </View>

        {/* Target player dacă e necesar */}
        {targetPlayer && (
          <View style={styles.targetSection}>
            <Text style={styles.targetLabel}>Țintă:</Text>
            <View style={styles.targetPlayerInfo}>
              <Image 
                source={getPlayerImage(targetPlayer.imageUri)} 
                style={styles.targetAvatar} 
              />
              <Text style={styles.targetName}>{targetPlayer.name}</Text>
            </View>
          </View>
        )}

        {/* Butoane */}
        <View style={styles.buttonSection}>
          <TouchableOpacity 
            style={[styles.button, styles.acceptButton]} 
            onPress={handleAcceptChallenge}
          >
            <Text style={styles.buttonText}>✅ Accept!</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.refuseButton]} 
            onPress={handleRefuseChallenge}
          >
            <Text style={styles.buttonText}>🍺 Nu fac, beau shot!</Text>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <Text style={styles.infoText}>
          Jucător {currentPlayerIndex + 1} din {players.length}
        </Text>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffe5857c',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 18,
    fontFamily: 'ComicNeue-Bold',
    color: '#00BFFF',
  },
  gameContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  currentPlayerSection: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  turnText: {
    fontSize: 18,
    fontFamily: 'ComicNeue-Bold',
    color: '#666',
    marginBottom: 5,
  },
  playerName: {
    fontSize: 28,
    fontFamily: 'ComicNeue-Bold',
    color: '#00BFFF',
    marginBottom: 15,
  },

  playerAvatar: {
  width: 100,
  height: 100,
  borderRadius: 10,
  
  // Shadow pentru iOS
  shadowColor: '#00BFFF',
  shadowOffset: {
    width: 0,
    height: 15, // aproximativ media dintre 19px și 15px din CSS
  },
  shadowOpacity: 0.3, // echivalentul cu rgba(0, 0, 0, 0.3)
  shadowRadius: 25, // blur radius, aproximativ 38px din CSS
  
  // Shadow pentru Android
  elevation: 20, // controlează intensitatea umbrei pe Android
},
  
  challengeSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    minHeight: 150,
    justifyContent: 'center',
  },
  challengeType: {
    fontSize: 16,
    fontFamily: 'ComicNeue-Bold',
    color: '#00BFFF',
    textAlign: 'center',
    marginBottom: 15,
  },
  challengeText: {
    fontSize: 20,
    fontFamily: 'ComicNeue-Bold',
    textAlign: 'center',
    color: '#333',
    lineHeight: 28,
  },
  targetSection: {
    backgroundColor: 'rgba(255, 240, 245, 0.95)',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  targetLabel: {
    fontSize: 16,
    fontFamily: 'ComicNeue-Bold',
    color: '#00BFFF',
    marginBottom: 10,
  },
  targetPlayerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  targetAvatar: {
    width: 50,
    height: 50,
    borderRadius: 5,
    marginRight: 10,
  },
  targetName: {
    fontSize: 18,
    fontFamily: 'ComicNeue-Bold',
    color: '#333',
  },
  buttonSection: {
    gap: 15,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  refuseButton: {
    backgroundColor: '#FF5722',
  },
  buttonText: {
    fontSize: 18,
    fontFamily: 'ComicNeue-Bold',
    color: 'white',
  },
  infoText: {
    textAlign: 'center',
    fontSize: 14,
    fontFamily: 'ComicNeue-Bold',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 10,
  },
});

export default GameScreen;