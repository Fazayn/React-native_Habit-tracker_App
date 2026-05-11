import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const [theme, setTheme] = useState('light');

  const handleClearData = async () => {
    Alert.alert(
      'Clear data',
      'Are you sure? This will delete all habits and stats.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
          },
        },
      ],
    );
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    // for now just store locally if you want
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <Pressable style={styles.row} onPress={toggleTheme}>
        <Text>Theme</Text>
        <Text>{theme === 'light' ? 'Light' : 'Dark'}</Text>
      </Pressable>

      <Pressable style={[styles.row, styles.danger]} onPress={handleClearData}>
        <Text style={{ color: '#B91C1C' }}>Clear all data</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  danger: { marginTop: 24, borderBottomWidth: 0 },
});
