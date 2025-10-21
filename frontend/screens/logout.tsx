// utils/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const logout = async () => {
  await AsyncStorage.multiRemove(['userId', 'userName']);
};
