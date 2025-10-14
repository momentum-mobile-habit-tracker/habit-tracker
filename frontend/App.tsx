import { ConvexProvider, ConvexReactClient } from 'convex/react';
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Id } from './convex/_generated/dataModel';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

function AppContent() {
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUserId = await AsyncStorage.getItem('userId');
      const savedUserName = await AsyncStorage.getItem('userName');
      const savedToken = await AsyncStorage.getItem('token');
      
      if (savedUserId && savedToken) {
        setUserId(savedUserId as Id<"users">);
        setUserName(savedUserName || 'User');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (newUserId: string, token: string, name: string) => {
    try {
      await AsyncStorage.setItem('userId', newUserId);
      await AsyncStorage.setItem('userName', name);
      await AsyncStorage.setItem('token', token);
      
      setUserId(newUserId as Id<"users">);
      setUserName(name);
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['userId', 'userName', 'token']);
      setUserId(null);
      setUserName('');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!userId) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <HomeScreen userId={userId} userName={userName} />;
}

export default function App() {
  return (
    <ConvexProvider client={convex}>
      <AppContent />
    </ConvexProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});