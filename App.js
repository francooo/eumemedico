import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/components/AppNavigator';

export default function App() {
  return (
    <>
      <StatusBar style="dark" backgroundColor="#f6f8f7" translucent={false} />
      <AppNavigator />
    </>
  );
}
