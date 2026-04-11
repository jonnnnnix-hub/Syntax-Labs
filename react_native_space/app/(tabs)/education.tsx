import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../constants/theme';
import { getAllStrategies, StrategyEducation } from '../../constants/strategyEducation';
import { StrategyEducationSheet } from '../../components/StrategyEducationSheet';

export default function EducationScreen() {
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyEducation | null>(null);
  const strategies = getAllStrategies();

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return theme.colors.green;
      case 'Intermediate': return theme.colors.amber;
      case 'Advanced': return theme.colors.red;
      default: return theme.colors.textPrimary;
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'leaf-outline';
      case 'Intermediate': return 'stats-chart-outline';
      case 'Advanced': return 'rocket-outline';
      default: return 'help-circle-outline';
    }
  };

  const renderStrategyCard = ({ item }: { item: StrategyEducation }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setSelectedStrategy(item)}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={['rgba(0, 229, 160, 0.1)', 'rgba(0, 194, 255, 0.05)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      />
      
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(item.difficulty) + '20' }]}>
          <Ionicons 
            name={getDifficultyIcon(item.difficulty) as any} 
            size={12} 
            color={getDifficultyColor(item.difficulty)} 
          />
          <Text style={[styles.difficultyText, { color: getDifficultyColor(item.difficulty) }]}>
            {item.difficulty}
          </Text>
        </View>
      </View>

      <Text style={styles.cardDescription}>{item.shortDescription}</Text>

      <View style={styles.cardFooter}>
        <View style={styles.marketConditionTag}>
          <Ionicons name="trending-up" size={12} color={theme.colors.mint} />
          <Text style={styles.marketConditionText}>{item.marketCondition}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Strategy Education</Text>
        <Text style={styles.subtitle}>Learn about options trading strategies</Text>
      </View>

      {/* Strategy Cards */}
      <FlatList
        data={strategies}
        renderItem={renderStrategyCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Education Modal */}
      <Modal
        visible={!!selectedStrategy}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedStrategy(null)}
      >
        {selectedStrategy && (
          <StrategyEducationSheet
            strategy={selectedStrategy}
            onClose={() => setSelectedStrategy(null)}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Outfit-Bold',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Outfit-Regular',
    color: theme.colors.textSecondary,
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
    gap: 16,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontFamily: 'Outfit-Bold',
    color: theme.colors.textPrimary,
    flex: 1,
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 10,
    fontFamily: 'Outfit-SemiBold',
    textTransform: 'uppercase',
  },
  cardDescription: {
    fontSize: 14,
    fontFamily: 'Outfit-Regular',
    color: theme.colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  marketConditionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  marketConditionText: {
    fontSize: 12,
    fontFamily: 'JetBrainsMono-Regular',
    color: theme.colors.mint,
  },
});
