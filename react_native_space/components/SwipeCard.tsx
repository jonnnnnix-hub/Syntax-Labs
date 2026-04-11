import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { Pick } from '../types';
import { copyTradeDetails } from '../utils/clipboard';
import BrokerSheet from './BrokerSheet';

interface SwipeCardProps {
  pick: Pick;
}

export default function SwipeCard({ pick }: SwipeCardProps) {
  const [showBrokerSheet, setShowBrokerSheet] = useState(false);

  const handleCopy = async () => {
    try {
      await copyTradeDetails(pick);
      if (Platform.OS === 'web') {
        alert('Trade details copied to clipboard!');
      } else {
        Alert.alert('Success', 'Trade details copied to clipboard!');
      }
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.ticker}>{pick?.ticker ?? 'N/A'}</Text>
        <View style={styles.strategyBadge}>
          <LinearGradient
            colors={[colors.violet, colors.cyan]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.strategyGradient}
          >
            <Text style={styles.strategyText}>{pick?.strategy ?? 'N/A'}</Text>
          </LinearGradient>
        </View>
      </View>

      <View style={styles.scoreContainer}>
        <View style={styles.scoreRing}>
          <LinearGradient
            colors={[colors.violet, colors.cyan]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.scoreGradient}
          >
            <View style={styles.scoreInner}>
              <Text style={styles.scoreNumber}>{pick?.aiScore ?? 0}</Text>
            </View>
          </LinearGradient>
        </View>
        <Text style={styles.scoreLabel}>AI Score</Text>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Strike</Text>
            <Text style={styles.detailValue}>${pick?.strikePrice?.toFixed(2) ?? '0.00'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Expiry</Text>
            <Text style={styles.detailValue}>
              {pick?.expiry ? new Date(pick.expiry).toLocaleDateString() : 'N/A'}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Entry</Text>
            <Text style={[styles.detailValue, { color: colors.mint }]}>
              ${pick?.entryPrice?.toFixed(2) ?? '0.00'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Target</Text>
            <Text style={[styles.detailValue, { color: colors.mint }]}>
              ${pick?.targetPrice?.toFixed(2) ?? '0.00'}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Stop Loss</Text>
            <Text style={[styles.detailValue, { color: colors.red }]}>
              ${pick?.stopLoss?.toFixed(2) ?? '0.00'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Success Rate</Text>
            <View style={styles.successRateContainer}>
              <Text style={[styles.detailValue, { color: colors.amber }]}>
                {pick?.successRate ?? 0}%
              </Text>
              <View style={styles.successBar}>
                <View
                  style={[
                    styles.successBarFill,
                    { width: `${pick?.successRate ?? 0}%` },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.copyButton} onPress={handleCopy}>
          <Ionicons name="copy-outline" size={20} color={colors.mint} />
          <Text style={styles.copyButtonText}>Copy Trade</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.brokerButton}
          onPress={() => setShowBrokerSheet(true)}
        >
          <LinearGradient
            colors={[colors.mint, colors.cyan]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.brokerGradient}
          >
            <Text style={styles.brokerButtonText}>Open in Broker</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <BrokerSheet
        visible={showBrokerSheet}
        ticker={pick?.ticker ?? ''}
        onClose={() => setShowBrokerSheet(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  ticker: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 28,
    color: colors.textPrimary,
  },
  strategyBadge: {
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  strategyGradient: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  strategyText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 12,
    color: colors.textPrimary,
  },
  scoreContainer: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  scoreRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    padding: 4,
  },
  scoreGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreNumber: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 32,
    color: colors.textPrimary,
  },
  scoreLabel: {
    ...typography.caption,
    marginTop: spacing.sm,
  },
  details: {
    flex: 1,
    gap: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    gap: spacing.md,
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
    fontSize: 16,
    color: colors.textPrimary,
  },
  successRateContainer: {
    gap: spacing.xs,
  },
  successBar: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  successBarFill: {
    height: '100%',
    backgroundColor: colors.amber,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  copyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.mint,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
  },
  copyButtonText: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 14,
    color: colors.mint,
  },
  brokerButton: {
    flex: 1,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  brokerGradient: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brokerButtonText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 14,
    color: colors.background,
  },
});
