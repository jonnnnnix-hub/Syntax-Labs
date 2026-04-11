import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { usePositions } from '../../hooks/usePositions';
import { colors, typography, spacing, borderRadius } from '../../constants/theme';
import LogTradeSheet from '../../components/LogTradeSheet';
import { Position } from '../../types';

export default function PortfolioScreen() {
  const { positions: allPositions, isLoading } = usePositions();
  const [showLogTradeSheet, setShowLogTradeSheet] = useState(false);
  const [showClosed, setShowClosed] = useState(false);

  const activePositions = allPositions?.filter((p) => p?.status === 'active') ?? [];
  const closedPositions = allPositions?.filter((p) => p?.status === 'closed') ?? [];

  const totalPnl = allPositions?.reduce((sum, p) => sum + (p?.pnl ?? 0), 0) ?? 0;
  const totalTrades = allPositions?.length ?? 0;
  const wins = closedPositions?.filter((p) => (p?.pnl ?? 0) > 0)?.length ?? 0;
  const winRate = closedPositions?.length ? ((wins / closedPositions.length) * 100) : 0;

  const renderPositionCard = (position: Position) => (
    <View key={position?.id ?? Math.random().toString()} style={styles.positionCard}>
      <View style={styles.positionHeader}>
        <View>
          <Text style={styles.ticker}>{position?.ticker ?? 'N/A'}</Text>
          <View style={styles.strategyBadge}>
            <LinearGradient
              colors={[colors.violet, colors.cyan]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.strategyGradient}
            >
              <Text style={styles.strategyText}>{position?.strategy ?? 'N/A'}</Text>
            </LinearGradient>
          </View>
        </View>
        <View style={styles.pnlContainer}>
          <Text style={[styles.pnlValue, { color: (position?.pnl ?? 0) >= 0 ? colors.mint : colors.red }]}>
            ${Math.abs(position?.pnl ?? 0).toFixed(2)}
          </Text>
          <Text style={styles.pnlLabel}>{(position?.pnl ?? 0) >= 0 ? 'Profit' : 'Loss'}</Text>
        </View>
      </View>

      <View style={styles.positionDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Entry</Text>
          <Text style={styles.detailValue}>${position?.entryPrice?.toFixed(2) ?? '0.00'}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Exit</Text>
          <Text style={styles.detailValue}>
            {position?.exitPrice ? `$${position.exitPrice.toFixed(2)}` : '-'}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Qty</Text>
          <Text style={styles.detailValue}>{position?.quantity ?? 0}</Text>
        </View>
      </View>

      {position?.status === 'active' && (
        <View style={styles.checklist}>
          <View style={styles.checklistItem}>
            <Ionicons
              name={position?.checkEntry ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={position?.checkEntry ? colors.mint : colors.textMuted}
            />
            <Text style={styles.checklistText}>Entry</Text>
          </View>
          <View style={styles.checklistItem}>
            <Ionicons
              name={position?.checkStopLoss ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={position?.checkStopLoss ? colors.mint : colors.textMuted}
            />
            <Text style={styles.checklistText}>Stop Loss</Text>
          </View>
          <View style={styles.checklistItem}>
            <Ionicons
              name={position?.checkTarget ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={position?.checkTarget ? colors.mint : colors.textMuted}
            />
            <Text style={styles.checklistText}>Target</Text>
          </View>
        </View>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Portfolio</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.mint} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Portfolio</Text>
        <TouchableOpacity onPress={() => setShowLogTradeSheet(true)}>
          <Ionicons name="add-circle" size={28} color={colors.mint} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <LinearGradient
              colors={totalPnl >= 0 ? [colors.mint, colors.cyan] : [colors.red, colors.orange]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.summaryGradient}
            >
              <Text style={styles.summaryLabel}>Total P&L</Text>
              <Text style={styles.summaryValue}>${Math.abs(totalPnl).toFixed(2)}</Text>
            </LinearGradient>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryCardInner}>
              <Text style={styles.summaryLabel}>Win Rate</Text>
              <Text style={styles.summaryValue}>{winRate.toFixed(0)}%</Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryCardInner}>
              <Text style={styles.summaryLabel}>Active</Text>
              <Text style={styles.summaryValue}>{activePositions?.length ?? 0}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Positions</Text>
          {(activePositions?.length ?? 0) > 0 ? (
            activePositions?.map(renderPositionCard) ?? []
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No active positions</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.closedToggle}
          onPress={() => setShowClosed(!showClosed)}
        >
          <Text style={styles.closedToggleText}>Closed Positions</Text>
          <Ionicons
            name={showClosed ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {showClosed && (
          <View style={styles.section}>
            {(closedPositions?.length ?? 0) > 0 ? (
              closedPositions?.map(renderPositionCard) ?? []
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No closed positions</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <LogTradeSheet
        visible={showLogTradeSheet}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  content: {
    padding: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  summaryCard: {
    flex: 1,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  summaryGradient: {
    padding: spacing.md,
    minHeight: 80,
    justifyContent: 'center',
  },
  summaryCardInner: {
    backgroundColor: colors.card,
    padding: spacing.md,
    minHeight: 80,
    justifyContent: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 20,
    color: colors.textPrimary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  positionCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  positionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  ticker: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  strategyBadge: {
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    alignSelf: 'flex-start',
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
  pnlContainer: {
    alignItems: 'flex-end',
  },
  pnlValue: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 20,
  },
  pnlLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  positionDetails: {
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
  checklist: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  checklistText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  closedToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  closedToggleText: {
    ...typography.h3,
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
