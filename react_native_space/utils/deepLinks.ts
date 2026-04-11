import * as Linking from 'expo-linking';
import { Alert, Platform } from 'react-native';
import { BROKERS } from '../constants/brokers';

export const openInBroker = async (brokerId: string, ticker: string): Promise<void> => {
  const broker = BROKERS.find(b => b.id === brokerId);
  if (!broker) return;

  const deepLink = broker.deepLink(ticker);
  const webUrl = broker.webUrl(ticker);

  try {
    const canOpen = await Linking.canOpenURL(deepLink);
    if (canOpen) {
      await Linking.openURL(deepLink);
    } else {
      // Fallback to web URL
      await Linking.openURL(webUrl);
    }
  } catch (error) {
    console.error('Failed to open broker:', error);
    if (Platform.OS !== 'web') {
      Alert.alert('Error', 'Could not open broker app. Please try again.');
    }
  }
};
