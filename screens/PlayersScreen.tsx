import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ImageBackground,
  Image,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Font from 'expo-font';

const stockImages = [
  require('../assets/pfp/pfp-0.jpeg'),
  require('../assets/pfp/pfp-1.jpeg'),
  require('../assets/pfp/pfp-2.jpeg'),
  require('../assets/pfp/pfp-3.jpeg'),
  require('../assets/pfp/pfp-4.jpeg'),
  require('../assets/pfp/pfp-5.jpeg'),
  require('../assets/pfp/pfp-6.jpeg'),
];

const backgroundImage = require('../assets/bg/players-bg.jpg');

type Player = {
  id: string;
  name: string;
  imageUri: string | null;
};

export default function PlayersScreen() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState('');
  const [selectedStockImage, setSelectedStockImage] = useState<number | null>(null);
  const [galleryImageUri, setGalleryImageUri] = useState<string | null>(null);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // Load font
  useEffect(() => {
    const loadFont = async () => {
      await Font.loadAsync({
        'ComicNeue-Bold': require('../assets/fonts/ComicNeue-Bold.ttf'),
      });
      setFontsLoaded(true);
    };
    loadFont();
  }, []);

  // Load players
  useEffect(() => {
    const loadPlayers = async () => {
      try {
        const json = await AsyncStorage.getItem('@players');
        if (json) setPlayers(JSON.parse(json));
      } catch (e) {
        console.error('Eroare la încărcarea jucătorilor:', e);
      }
    };
    loadPlayers();
  }, []);

  // Save players
  useEffect(() => {
    const savePlayers = async () => {
      try {
        await AsyncStorage.setItem('@players', JSON.stringify(players));
      } catch (e) {
        console.error('Eroare la salvarea jucătorilor:', e);
      }
    };
    savePlayers();
  }, [players]);

  const pickImageFromGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Permisiune la galerie necesară!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setGalleryImageUri(result.assets[0].uri);
      setSelectedStockImage(null);
    }
  };

  const addPlayer = (playerName: string, imageUri: string | null = null) => {
    if (playerName === '') return;

    const newPlayer: Player = {
      id: Date.now().toString(),
      name: playerName,
      imageUri,
    };

    setPlayers((prev) => [...prev, newPlayer]);
    setName('');
    setSelectedStockImage(null);
    setGalleryImageUri(null);
  };

  const addPlayerWithSelectedImage = () => {
    if (name.trim() === '') return;
    if (selectedStockImage !== null) {
      addPlayer(name.trim(), `stock-${selectedStockImage}`);
    } else if (galleryImageUri) {
      addPlayer(name.trim(), galleryImageUri);
    }
  };

  const deletePlayer = (id: string) => {
    Alert.alert('Ștergere jucător', 'Ești sigur că vrei să ștergi acest jucător?', [
      { text: 'Anulează', style: 'cancel' },
      {
        text: 'Șterge',
        style: 'destructive',
        onPress: () => {
          setPlayers(players.filter((p) => p.id !== id));
        },
      },
    ]);
  };

  const getPlayerImage = (imageUri: string | null) => {
    if (!imageUri) return require('../assets/pfp/pfp-0.jpeg');
    if (imageUri.startsWith('stock-')) {
      const index = parseInt(imageUri.split('-')[1], 10);
      return stockImages[index] || stockImages[0];
    }
    return { uri: imageUri };
  };

  const renderPlayer = ({ item, index }: { item: Player; index: number }) => {
    const isLastOdd = players.length % 2 === 1 && index === players.length - 1;

    return (
      <TouchableOpacity
        style={[styles.playerItem, isLastOdd && styles.playerItemDouble]}
        onLongPress={() => deletePlayer(item.id)}
      >
        <Image source={getPlayerImage(item.imageUri)} style={styles.playerImage} />
        <Text style={styles.playerText}>{item.name}</Text>
      </TouchableOpacity>
    );
  };

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: 'white', marginTop: 10 }}>Se încarcă fonturile...</Text>
      </View>
    );
  }

  return (
    <ImageBackground source={backgroundImage} style={styles.container}>
      <Text style={styles.title}>Adaugă Jucători</Text>

      <View style={styles.inputContainer}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nume jucător"
          style={styles.input}
          placeholderTextColor="#888"
        />
        <Button title="Alege din galerie" onPress={pickImageFromGallery} />
      </View>

      <Text style={styles.subtitle}>Sau alege o poză stock:</Text>

      <View style={styles.stockImageContainer}>
        {stockImages.map((img, i) => (
          <TouchableOpacity
            key={i}
            style={[
              styles.stockImageWrapper,
              selectedStockImage === i && styles.stockImageSelected,
            ]}
            onPress={() => {
              setSelectedStockImage(i);
              setGalleryImageUri(null);
            }}
          >
            <Image source={img} style={styles.stockImage} />
          </TouchableOpacity>
        ))}
      </View>

      <Button
        title="Adaugă jucător"
        onPress={addPlayerWithSelectedImage}
        disabled={
          name.trim() === '' || (selectedStockImage === null && !galleryImageUri)
        }
      />

      <FlatList
        data={players}
        keyExtractor={(item) => item.id}
        renderItem={renderPlayer}
        numColumns={2}
        contentContainerStyle={styles.list}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'white',
    textAlign: 'center',
    fontFamily: 'ComicNeue-Bold',
  },
  subtitle: {
    fontSize: 16,
    marginVertical: 10,
    color: 'white',
    textAlign: 'center',
    fontFamily: 'ComicNeue-Bold',
    fontWeight: 'bold',
    fontFamily: 'ComicNeue-Bold',
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 6,
    height: 40,
    paddingHorizontal: 10,
    marginRight: 10,
    backgroundColor: 'white',
    fontFamily: 'ComicNeue-Bold',
  },
  stockImageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 10,
  },
  stockImageWrapper: {
    margin: 5,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 6,
  },
  stockImageSelected: {
    borderColor: '#00f',
  },
  stockImage: {
    width: 60,
    height: 60,
    borderRadius: 6,
  },
  playerItem: {
    flex: 1,
    margin: 5,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 8,
    alignItems: 'center',
    padding: 10,
    maxWidth: '48%',
  },
  playerItemDouble: {
    maxWidth: '98%',
  },
  playerImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  playerText: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'ComicNeue-Bold',
  },
  list: {
    paddingVertical: 10,
  },
});
