import { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, ActivityIndicator, TouchableOpacity, Alert, Platform } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { usePicks } from '../../hooks/usePicks';
import { colors, typography, spacing, borderRadius } from '../../constants/theme';
import SwipeCard from '../../components/SwipeCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

export default function HomeScreen() {
  const { picks, isLoading, actionOnPick, refreshPicks } = usePicks();
  const [currentIndex, setCurrentIndex] = useState(0);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const currentPick = picks?.[currentIndex] ?? null;
  const nextPick = picks?.[currentIndex + 1] ?? null;

  const onSwipeComplete = async (direction: 'left' | 'right') => {
    if (!currentPick) return;

    try {
      await actionOnPick(currentPick.id, direction === 'right' ? 'save' : 'skip');
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setCurrentIndex((prev) => prev + 1);
    } catch (error) {
      console.error('Failed to action pick:', error);
      if (Platform.OS === 'web') {
        alert('Failed to save/skip pick. Please try again.');
      } else {
        Alert.alert('Error', 'Failed to save/skip pick. Please try again.');
      }
    }
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const shouldSwipeRight = event.translationX > SWIPE_THRESHOLD;
      const shouldSwipeLeft = event.translationX < -SWIPE_THRESHOLD;

      if (shouldSwipeRight) {
        translateX.value = withSpring(SCREEN_WIDTH * 1.5, {}, () => {
          runOnJS(onSwipeComplete)('right');
          translateX.value = 0;
          translateY.value = 0;
        });
      } else if (shouldSwipeLeft) {
        translateX.value = withSpring(-SCREEN_WIDTH * 1.5, {}, () => {
          runOnJS(onSwipeComplete)('left');
          translateX.value = 0;
          translateY.value = 0;
        });
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15]
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const overlayStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [0, 1]
    );

    return { opacity };
  });

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Picks</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.mint} />
        </View>
      </View>
    );
  }

  if (!currentPick) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Picks</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="checkmark-circle" size={64} color={colors.mint} />
          <Text style={styles.emptyTitle}>All caught up!</Text>
          <Text style={styles.emptyText}>No more picks right now</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={refreshPicks}>
            <Ionicons name="refresh" size={20} color={colors.background} />
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>AI Picks</Text>
      </View>

      <View style={styles.cardContainer}>
        {nextPick && (
          <View style={[styles.card, styles.nextCard]}>
            <SwipeCard pick={nextPick} />
          </View>
        )}

        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.card, cardStyle]}>
            <SwipeCard pick={currentPick} />
            <Animated.View style={[styles.overlay, styles.overlayLeft, overlayStyle]}>
              <Text style={styles.overlayText}>PASS</Text>
            </Animated.View>
            <Animated.View style={[styles.overlay, styles.overlayRight, overlayStyle]}>
              <Text style={styles.overlayText}>SAVED</Text>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionHint}>
          <View style={[styles.actionCircle, { borderColor: colors.red }]}>
            <Ionicons name="close" size={32} color={colors.red} />
          </View>
          <Text style={styles.actionText}>Skip</Text>
        </View>
        <View style={styles.actionHint}>
          <View style={[styles.actionCircle, { borderColor: colors.mint }]}>
            <Ionicons name="heart" size={32} color={colors.mint} />
          </View>
          <Text style={styles.actionText}>Save</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl + 16,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.h2,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  refreshButtonText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 16,
    color: colors.background,
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  card: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.9,
    height: '75%',
  },
  nextCard: {
    opacity: 0.5,
    transform: [{ scale: 0.95 }],
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayLeft: {
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
  },
  overlayRight: {
    backgroundColor: 'rgba(0, 229, 160, 0.3)',
  },
  overlayText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 48,
    color: colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  actionHint: {
    alignItems: 'center',
  },
  actionCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  actionText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
