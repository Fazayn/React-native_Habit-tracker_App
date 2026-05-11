// src/storage/asyncStorageClient.js
import AsyncStorage from '@react-native-async-storage/async-storage'; // [web:10][web:24]

export async function getItem(key) {
  try {
    const json = await AsyncStorage.getItem(key);
    return json ? JSON.parse(json) : null;
  } catch (e) {
    console.log('getItem error', key, e);
    return null;
  }
}

export async function setItem(key, value) {
  try {
    const json = JSON.stringify(value);
    await AsyncStorage.setItem(key, json);
  } catch (e) {
    console.log('setItem error', key, e);
  }
}

export async function removeItem(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.log('removeItem error', key, e);
  }
}
