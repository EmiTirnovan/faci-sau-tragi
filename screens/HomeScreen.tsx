import React, { useEffect, useState } from 'react';
import {
  View,
  ImageBackground,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HomeScreen = ({ navigation }: any) => {
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    const loadPlayers = async () => {
      try {
        const json = await AsyncStorage.getItem('@players');
        if (json) {
          setPlayers(JSON.parse(json));
        }
      } catch (e) {
        console.error('Eroare la încărcarea jucătorilor:', e);
      }
    };
    loadPlayers();
  }, []);

  const handlePlayGame = () => {
    if (players.length === 0) {
      Alert.alert(
        'Niciun jucător!',
        'Trebuie să adaugi jucători mai întâi pentru a putea juca!',
        [
          {
            text: 'Adaugă jucători',
            onPress: () => navigation.navigate('Jucatori')
          },
          {
            text: 'Anulează',
            style: 'cancel'
          }
        ]
      );
    } else {
      navigation.navigate('Joaca', { players });
    }
  };

  return (
    <ImageBackground
      source={require('../assets/bg/home-bg.png')}
      style={styles.background}
    >
      <View style={styles.container}>
        <TouchableOpacity onPress={handlePlayGame}>
          <Image
            source={require('../assets/btn/btn-joaca.png')}
            style={styles.buttonImage}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Jucatori')}>
          <Image
            source={require('../assets/btn/btn-jucatori.png')}
            style={styles.buttonImage}
          />
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: -10,
    top: 10,
  },
  buttonImage: {
    width: 250,
    height: 180,
    resizeMode: 'contain',
  },
});

export default HomeScreen;