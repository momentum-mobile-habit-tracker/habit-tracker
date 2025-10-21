import React, { useState, useEffect } from 'react';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import { Id } from './convex/_generated/dataModel';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

export default function App() {
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  // Check for saved session on app start
  useEffect(() => {
    checkSavedSession();
  }, []);

  const checkSavedSession = async () => {
    try {
      const savedUserId = await AsyncStorage.getItem('userId');
      const savedUserName = await AsyncStorage.getItem('userName');
      
      if (savedUserId && savedUserName) {
        setUserId(savedUserId as Id<"users">);
        setUserName(savedUserName);
      }
    } catch (error) {
      console.error('Error loading saved session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (newUserId: string, token: string, name: string) => {
    try {
      // Save to AsyncStorage for persistence
      await AsyncStorage.setItem('userId', newUserId);
      await AsyncStorage.setItem('userName', name);
      await AsyncStorage.setItem('token', token);
      
      // Update state
      setUserId(newUserId as Id<"users">);
      setUserName(name);
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const handleLogout = async () => {
    try {
      // Clear AsyncStorage
      await AsyncStorage.multiRemove(['userId', 'userName', 'token']);
      
      // Clear state
      setUserId(null);
      setUserName('');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  // Show loading screen while checking for saved session
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <ConvexProvider client={convex}>
      {userId ? (
        <HomeScreen 
          userId={userId} 
          userName={userName}
          onLogout={handleLogout}
        />
      ) : (
        <LoginScreen onLogin={handleLogin} />
      )}
    </ConvexProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
});