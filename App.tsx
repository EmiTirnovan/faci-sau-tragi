import React, { useCallback, useEffect, useState } from 'react';
import { Text, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Font from 'expo-font';

import HomeScreen from './screens/HomeScreen';
import PlayersScreen from './screens/PlayersScreen';
import GameScreen from './screens/GameScreen';
import CategoriesScreen from './screens/CategoriesScreen';

type RootStackParamList = {
  'Faci Sau Tragi': undefined;
  Jucatori: undefined;
  Joaca: undefined;
  Categorii: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  const loadFonts = async () => {
    await Font.loadAsync({
      'ComicNeue-Bold': require('./assets/fonts/ComicNeue-Bold.ttf'),
    });
    setFontsLoaded(true);
  };

  useEffect(() => {
    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  Text.defaultProps = Text.defaultProps || {};
  Text.defaultProps.style = { fontFamily: 'ComicNeue-Bold' };

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Faci Sau Tragi"
        screenOptions={{
          headerTitleStyle: {
            fontFamily: 'ComicNeue-Bold',
          },
        }}
      >
        <Stack.Screen name="Faci Sau Tragi" component={HomeScreen} />
        <Stack.Screen name="Jucatori" component={PlayersScreen} />
        <Stack.Screen name="Joaca" component={GameScreen} />
        <Stack.Screen name="Categorii" component={CategoriesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
