import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePerformance } from '../../hooks/usePerformance';
import { colors, typography, spacing, borderRadius } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PERIODS = [
  { value: '1w' as const, label: '1W' },
  { value: '1m' as const, label: '1M' },
  { value: '3m' as const, label: '3M' },
  { value: 'all' as const, label: 'All' },
];

export default function PerformanceScreen() {
  const { performance, isLoading, period, changePeriod } = usePerformance();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Performance</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.mint} />
        </View>
      </View>
    );
  }

  const monthlyData = performance?.monthlyBreakdown?.map((item) => ({
    month: item?.month ?? 'N/A',
    wins: item?.wins ?? 0,
    losses: item?.losses ?? 0,
  })) ?? [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Performance</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.periodSelector}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p.value}
              style={[
                styles.periodButton,
                period === p.value && styles.periodButtonActive,
              ]}
              onPress={() => changePeriod(p.value)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  period === p.value && styles.periodButtonTextActive,
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* P&L Timeline Simple Visualization */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>P&L Overview</Text>
          <View style={styles.pnlDisplay}>
            <Text style={[styles.pnlValue, { color: (performance?.totalPnl ?? 0) >= 0 ? colors.mint : colors.red }]}>
              ${Math.abs(performance?.totalPnl ?? 0).toFixed(2)}
            </Text>
            <Text style={styles.pnlLabel}>
              {(performance?.totalPnl ?? 0) >= 0 ? 'Total Profit' : 'Total Loss'}
            </Text>
          </View>
          {(performance?.pnlTimeline?.length ?? 0) > 0 && (
            <View style={styles.timelineList}>
              {performance?.pnlTimeline?.slice(-5).reverse().map((item, index) => (
                <View key={index} style={styles.timelineItem}>
                  <Text style={styles.timelineDate}>
                    {item?.date ? new Date(item.date).toLocaleDateString() : 'N/A'}
                  </Text>
                  <Text
                    style={[
                      styles.timelinePnl,
                      { color: (item?.cumulativePnl ?? 0) >= 0 ? colors.mint : colors.red },
                    ]}
                  >
                    ${(item?.cumulativePnl ?? 0).toFixed(2)}
                  </Text>
                </View>
              )) ?? []}
            </View>
          )}
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statCardInner}>
              <Text style={styles.statLabel}>Total Trades</Text>
              <Text style={styles.statValue}>{performance?.totalTrades ?? 0}</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statCardInner}>
              <Text style={styles.statLabel}>Win Rate</Text>
              <Text style={[styles.statValue, { color: colors.mint }]}>
                {(performance?.winRate ?? 0).toFixed(0)}%
              </Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statCardInner}>
              <Text style={styles.statLabel}>Avg Win</Text>
              <Text style={[styles.statValue, { color: colors.mint }]}>
                ${(performance?.avgWin ?? 0).toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statCardInner}>
              <Text style={styles.statLabel}>Avg Loss</Text>
              <Text style={[styles.statValue, { color: colors.red }]}>
                ${Math.abs(performance?.avgLoss ?? 0).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Monthly Win/Loss Simple Bars */}
        {(monthlyData?.length ?? 0) > 0 && (
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Monthly Win/Loss</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.monthlyBars}>
                {monthlyData?.map((data, index) => {
                  const total = (data.wins ?? 0) + (data.losses ?? 0);
                  const winHeight = total > 0 ? ((data.wins ?? 0) / total) * 100 : 0;
                  return (
                    <View key={index} style={styles.monthlyBar}>
                      <View style={styles.barContainer}>
                        <View style={[styles.barWins, { height: `${winHeight}%` }]} />
                        <View style={[styles.barLosses, { height: `${100 - winHeight}%` }]} />
                      </View>
                      <Text style={styles.monthLabel}>{data.month ?? 'N/A'}</Text>
                      <Text style={styles.monthStats}>
                        {data.wins ?? 0}W/{data.losses ?? 0}L
                      </Text>
                    </View>
                  );
                }) ?? []}
              </View>
            </ScrollView>
          </View>
        )}

        {(performance?.bestTrade || performance?.worstTrade) && (
          <View style={styles.tradesRow}>
            {performance?.bestTrade && (
              <View style={styles.tradeCard}>
                <LinearGradient
                  colors={[colors.mint, colors.cyan]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.tradeGradient}
                >
                  <Text style={styles.tradeLabel}>Best Trade</Text>
                  <Text style={styles.tradeTicker}>{performance.bestTrade.ticker ?? 'N/A'}</Text>
                  <Text style={styles.tradeValue}>
                    +${(performance.bestTrade.pnl ?? 0).toFixed(2)}
                  </Text>
                </LinearGradient>
              </View>
            )}

            {performance?.worstTrade && (
              <View style={styles.tradeCard}>
                <LinearGradient
                  colors={[colors.red, colors.orange]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.tradeGradient}
                >
                  <Text style={styles.tradeLabel}>Worst Trade</Text>
                  <Text style={styles.tradeTicker}>{performance.worstTrade.ticker ?? 'N/A'}</Text>
                  <Text style={styles.tradeValue}>
                    -${Math.abs(performance.worstTrade.pnl ?? 0).toFixed(2)}
                  </Text>
                </LinearGradient>
              </View>
            )}
          </View>
        )}
      </ScrollView>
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
  content: {
    padding: spacing.lg,
  },
  periodSelector: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: colors.mint,
    borderColor: colors.mint,
  },
  periodButtonText: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
  },
  periodButtonTextActive: {
    fontFamily: 'Outfit-Bold',
    color: colors.background,
  },
  chartContainer: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  chartTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  pnlDisplay: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  pnlValue: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 36,
  },
  pnlLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  timelineList: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  timelineDate: {
    ...typography.caption,
    color: colors.textMuted,
  },
  timelinePnl: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 14,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    width: (SCREEN_WIDTH - spacing.lg * 2 - spacing.md) / 2,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  statCardInner: {
    backgroundColor: colors.card,
    padding: spacing.md,
    minHeight: 80,
    justifyContent: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  statValue: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 20,
    color: colors.textPrimary,
  },
  monthlyBars: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  monthlyBar: {
    alignItems: 'center',
  },
  barContainer: {
    width: 40,
    height: 100,
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  barWins: {
    backgroundColor: colors.mint,
    width: '100%',
  },
  barLosses: {
    backgroundColor: colors.red,
    width: '100%',
  },
  monthLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  monthStats: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textSecondary,
  },
  tradesRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  tradeCard: {
    flex: 1,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  tradeGradient: {
    padding: spacing.md,
    minHeight: 100,
  },
  tradeLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tradeTicker: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tradeValue: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 18,
    color: colors.textPrimary,
  },
});
