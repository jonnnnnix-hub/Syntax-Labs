import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StrategyEducation } from '../constants/strategyEducation';
import { theme } from '../constants/theme';

interface Props {
  strategy: StrategyEducation;
  onClose: () => void;
}

export const StrategyEducationSheet: React.FC<Props> = ({ strategy, onClose }) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return theme.colors.green;
      case 'Intermediate': return theme.colors.amber;
      case 'Advanced': return theme.colors.red;
      default: return theme.colors.textPrimary;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{strategy.name}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={theme.colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.metaRow}>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(strategy.difficulty) + '20' }]}>
            <Text style={[styles.difficultyText, { color: getDifficultyColor(strategy.difficulty) }]}>
              {strategy.difficulty}
            </Text>
          </View>
          <Text style={styles.marketCondition}>{strategy.marketCondition}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What is it?</Text>
          <Text style={styles.description}>{strategy.fullDescription}</Text>
        </View>

        {/* Risk Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Risk Profile</Text>
          <View style={styles.riskGrid}>
            <View style={styles.riskItem}>
              <Text style={styles.riskLabel}>Max Profit</Text>
              <Text style={styles.riskValue}>{strategy.riskProfile.maxProfit}</Text>
            </View>
            <View style={styles.riskItem}>
              <Text style={styles.riskLabel}>Max Loss</Text>
              <Text style={styles.riskValue}>{strategy.riskProfile.maxLoss}</Text>
            </View>
            <View style={styles.riskItem}>
              <Text style={styles.riskLabel}>Breakeven</Text>
              <Text style={styles.riskValue}>{strategy.riskProfile.breakeven}</Text>
            </View>
            <View style={styles.riskItem}>
              <Text style={styles.riskLabel}>Risk/Reward</Text>
              <Text style={styles.riskValue}>{strategy.riskProfile.riskRewardRatio}</Text>
            </View>
          </View>
        </View>

        {/* Example Trade */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Example Trade</Text>
          <View style={styles.exampleCard}>
            <View style={styles.exampleRow}>
              <Ionicons name="analytics-outline" size={16} color={theme.colors.mint} />
              <Text style={styles.exampleLabel}>Setup: </Text>
              <Text style={styles.exampleText}>{strategy.example.setup}</Text>
            </View>
            <View style={styles.exampleRow}>
              <Ionicons name="arrow-forward" size={16} color={theme.colors.green} />
              <Text style={styles.exampleLabel}>Entry: </Text>
              <Text style={styles.exampleText}>{strategy.example.entry}</Text>
            </View>
            <View style={styles.exampleRow}>
              <Ionicons name="trophy-outline" size={16} color={theme.colors.green} />
              <Text style={styles.exampleLabel}>Target: </Text>
              <Text style={styles.exampleText}>{strategy.example.target}</Text>
            </View>
            <View style={styles.exampleRow}>
              <Ionicons name="shield-outline" size={16} color={theme.colors.red} />
              <Text style={styles.exampleLabel}>Stop: </Text>
              <Text style={styles.exampleText}>{strategy.example.stopLoss}</Text>
            </View>
            <View style={[styles.exampleRow, styles.outcomeRow]}>
              <Ionicons name="cash-outline" size={16} color={theme.colors.mint} />
              <Text style={styles.exampleLabel}>Result: </Text>
              <Text style={styles.exampleText}>{strategy.example.outcome}</Text>
            </View>
          </View>
        </View>

        {/* Pros */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Advantages</Text>
          {strategy.pros.map((pro, index) => (
            <View key={index} style={styles.listItem}>
              <Ionicons name="checkmark-circle" size={18} color={theme.colors.green} />
              <Text style={styles.listText}>{pro}</Text>
            </View>
          ))}
        </View>

        {/* Cons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Disadvantages</Text>
          {strategy.cons.map((con, index) => (
            <View key={index} style={styles.listItem}>
              <Ionicons name="close-circle" size={18} color={theme.colors.red} />
              <Text style={styles.listText}>{con}</Text>
            </View>
          ))}
        </View>

        {/* Beginner Tips */}
        <View style={[styles.section, styles.lastSection]}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb" size={20} color={theme.colors.amber} />
            <Text style={styles.sectionTitle}>Beginner Tips</Text>
          </View>
          {strategy.beginnerTips.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <Text style={styles.tipNumber}>{index + 1}</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: 20,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Outfit-Bold',
    color: theme.colors.textPrimary,
  },
  closeButton: {
    padding: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontFamily: 'Outfit-SemiBold',
    textTransform: 'uppercase',
  },
  marketCondition: {
    fontSize: 13,
    fontFamily: 'JetBrainsMono-Regular',
    color: theme.colors.textSecondary,
    flex: 1,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  lastSection: {
    borderBottomWidth: 0,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Outfit-SemiBold',
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    fontFamily: 'Outfit-Regular',
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  riskGrid: {
    gap: 12,
  },
  riskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.card,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.mint,
  },
  riskLabel: {
    fontSize: 13,
    fontFamily: 'Outfit-Regular',
    color: theme.colors.textSecondary,
  },
  riskValue: {
    fontSize: 13,
    fontFamily: 'JetBrainsMono-Bold',
    color: theme.colors.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
  exampleCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  exampleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  outcomeRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  exampleLabel: {
    fontSize: 13,
    fontFamily: 'Outfit-SemiBold',
    color: theme.colors.textPrimary,
  },
  exampleText: {
    fontSize: 13,
    fontFamily: 'JetBrainsMono-Regular',
    color: theme.colors.textSecondary,
    flex: 1,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  listText: {
    fontSize: 14,
    fontFamily: 'Outfit-Regular',
    color: theme.colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
    padding: 12,
    backgroundColor: theme.colors.card,
    borderRadius: 8,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.amber + '30',
    color: theme.colors.amber,
    fontSize: 12,
    fontFamily: 'Outfit-Bold',
    textAlign: 'center',
    lineHeight: 24,
  },
  tipText: {
    fontSize: 14,
    fontFamily: 'Outfit-Regular',
    color: theme.colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
});
