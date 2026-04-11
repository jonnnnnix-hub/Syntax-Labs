import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useState } from 'react';
import { colors, typography, spacing, borderRadius } from '../../constants/theme';
import { WatchlistItem } from '../../types';
import BrokerSheet from '../../components/BrokerSheet';
import { copyTradeDetails } from '../../utils/clipboard';
import LogTradeSheet from '../../components/LogTradeSheet';

export default function WatchlistScreen() {
  const { watchlist, isLoading, removeFromWatchlist } = useWatchlist();
  const [showBrokerSheet, setShowBrokerSheet] = useState(false);
  const [showLogTradeSheet, setShowLogTradeSheet] = useState(false);
  const [selectedTicker, setSelectedTicker] = useState('');
  const [selectedPick, setSelectedPick] = useState<any>(null);

  const handleRemove = async (itemId: string) => {
    try {
      await removeFromWatchlist(itemId);
    } catch (error) {
      console.error('Failed to remove:', error);
      if (Platform.OS === 'web') {
        alert('Failed to remove from watchlist');
      } else {
        Alert.alert('Error', 'Failed to remove from watchlist');
      }
    }
  };

  const handleLogTrade = (item: WatchlistItem) => {
    setSelectedPick(item?.pick ?? null);
    setShowLogTradeSheet(true);
  };

  const handleOpenBroker = (ticker: string) => {
    setSelectedTicker(ticker);
    setShowBrokerSheet(true);
  };

  const handleCopy = async (item: WatchlistItem) => {
    try {
      await copyTradeDetails(item?.pick ?? {});
      if (Platform.OS === 'web') {
        alert('Trade details copied!');
      } else {
        Alert.alert('Success', 'Trade details copied!');
      }
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Watchlist</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.mint} />
        </View>
      </View>
    );
  }

  if ((watchlist?.length ?? 0) === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Watchlist</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark-outline" size={64} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Your watchlist is empty</Text>
          <Text style={styles.emptyText}>
            Swipe right on AI Picks to add to your watchlist
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Watchlist</Text>
      </View>

      <FlatList
        data={watchlist}
        keyExtractor={(item) => item?.id ?? Math.random().toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardHeaderLeft}>
                <Text style={styles.ticker}>{item?.pick?.ticker ?? 'N/A'}</Text>
                <View style={styles.strategyBadge}>
                  <LinearGradient
                    colors={[colors.violet, colors.cyan]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.strategyGradient}
                  >
                    <Text style={styles.strategyText}>{item?.pick?.strategy ?? 'N/A'}</Text>
                  </LinearGradient>
                </View>
              </View>
              <TouchableOpacity onPress={() => handleRemove(item?.id ?? '')}>
                <Ionicons name="close-circle" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.details}>
              <View style={styles.detailRow}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Strike</Text>
                  <Text style={styles.detailValue}>
                    ${item?.pick?.strikePrice?.toFixed(2) ?? '0.00'}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Expiry</Text>
                  <Text style={styles.detailValue}>
                    {item?.pick?.expiry
                      ? new Date(item.pick.expiry).toLocaleDateString()
                      : 'N/A'}
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>AI Score</Text>
                  <Text style={[styles.detailValue, { color: colors.mint }]}>
                    {item?.pick?.aiScore ?? 0}
                  </Text>
                </View>
              </View>

              <View style={styles.successRate}>
                <Text style={styles.successRateLabel}>Success Rate</Text>
                <View style={styles.successRateBar}>
                  <View
                    style={[
                      styles.successRateBarFill,
                      { width: `${item?.pick?.successRate ?? 0}%` },
                    ]}
                  />
                </View>
                <Text style={styles.successRateValue}>
                  {item?.pick?.successRate ?? 0}%
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleCopy(item)}
              >
                <Ionicons name="copy-outline" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.logTradeButton}
                onPress={() => handleLogTrade(item)}
              >
                <Text style={styles.logTradeButtonText}>Log Trade</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.brokerButton}
                onPress={() => handleOpenBroker(item?.pick?.ticker ?? '')}
              >
                <LinearGradient
                  colors={[colors.mint, colors.cyan]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.brokerGradient}
                >
                  <Text style={styles.brokerButtonText}>Open</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <BrokerSheet
        visible={showBrokerSheet}
        ticker={selectedTicker}
        onClose={() => setShowBrokerSheet(false)}
      />

      <LogTradeSheet
        visible={showLogTradeSheet}
        pick={selectedPick}
        onClose={() => setShowLogTradeSheet(false)}
      />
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
    textAlign: 'center',
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  ticker: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  strategyBadge: {
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  strategyGradient: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  strategyText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 10,
    color: colors.textPrimary,
  },
  details: {
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontFamily: 'JetBrainsMono-Regular',
    fontSize: 14,
    color: colors.textPrimary,
  },
  successRate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  successRateLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  successRateBar: {
    flex: 1,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  successRateBarFill: {
    height: '100%',
    backgroundColor: colors.amber,
  },
  successRateValue: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 12,
    color: colors.amber,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  actionButton: {
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logTradeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.mint,
    alignItems: 'center',
  },
  logTradeButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: colors.mint,
  },
  brokerButton: {
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
  },
  brokerGradient: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  brokerButtonText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 14,
    color: colors.background,
  },
});
