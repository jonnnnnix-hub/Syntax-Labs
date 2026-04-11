import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import axios from 'axios';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function useAnalytics() {
  const sessionId = useRef(Math.random().toString(36).substring(7));

  const trackEvent = async (
    eventType: string,
    properties?: Record<string, any>
  ) => {
    try {
      await axios.post(
        `${API_URL}/analytics/track`,
        {
          eventType,
          properties,
          metadata: {
            platform: Platform.OS as 'ios' | 'android' | 'web',
            appVersion: Constants.expoConfig?.version ?? '1.0.0',
            deviceId: Device.modelName ?? 'unknown',
            sessionId: sessionId.current,
          },
        },
        {
          timeout: 5000,
        }
      );
    } catch (error) {
      // Silently fail - analytics should never break the app
      console.debug('Analytics event failed:', eventType);
    }
  };

  // Auto-track session start
  useEffect(() => {
    trackEvent('session_start');
  }, []);

  return {
    trackEvent,
    trackScreenView: (screenName: string) => trackEvent('screen_view', { screenName }),
    trackSwipe: (direction: 'left' | 'right', pickId: string) =>
      trackEvent('pick_swipe', { direction, pickId }),
    trackTrade: (tradeData: any) => trackEvent('trade_logged', tradeData),
    trackBrokerOpen: (broker: string, ticker: string) =>
      trackEvent('broker_opened', { broker, ticker }),
  };
}
