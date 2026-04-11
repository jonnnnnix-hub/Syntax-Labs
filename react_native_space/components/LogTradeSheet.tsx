import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Platform, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { usePositions } from '../hooks/usePositions';
import { Pick } from '../types';

interface LogTradeSheetProps {
  visible: boolean;
  pick?: Pick | null;
  onClose: () => void;
}

export default function LogTradeSheet({ visible, pick, onClose }: LogTradeSheetProps) {
  const { createPosition } = usePositions();
  const [isLoading, setIsLoading] = useState(false);

  const [ticker, setTicker] = useState('');
  const [strategy, setStrategy] = useState('');
  const [strikePrice, setStrikePrice] = useState('');
  const [expiry, setExpiry] = useState('');
  const [entryPrice, setEntryPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (pick) {
      setTicker(pick.ticker ?? '');
      setStrategy(pick.strategy ?? '');
      setStrikePrice(pick.strikePrice?.toString() ?? '');
      setExpiry(pick.expiry ? new Date(pick.expiry).toISOString().split('T')[0] : '');
      setEntryPrice(pick.entryPrice?.toString() ?? '');
      setStopLoss(pick.stopLoss?.toString() ?? '');
      setTargetPrice(pick.targetPrice?.toString() ?? '');
      setQuantity('1');
    } else {
      // Reset form
      setTicker('');
      setStrategy('');
      setStrikePrice('');
      setExpiry('');
      setEntryPrice('');
      setQuantity('');
      setStopLoss('');
      setTargetPrice('');
      setNotes('');
    }
  }, [pick, visible]);

  const handleSubmit = async () => {
    if (!ticker?.trim() || !strategy?.trim() || !strikePrice || !expiry || !entryPrice || !quantity) {
      if (Platform.OS === 'web') {
        alert('Please fill in all required fields');
      } else {
        Alert.alert('Error', 'Please fill in all required fields');
      }
      return;
    }

    try {
      setIsLoading(true);
      await createPosition({
        ticker: ticker.trim().toUpperCase(),
        strategy: strategy.trim(),
        strikePrice: parseFloat(strikePrice),
        expiry: new Date(expiry).toISOString(),
        entryPrice: parseFloat(entryPrice),
        quantity: parseInt(quantity, 10),
        stopLoss: stopLoss ? parseFloat(stopLoss) : null,
        targetPrice: targetPrice ? parseFloat(targetPrice) : null,
        notes: notes?.trim() || null,
        pickId: pick?.id ?? null,
      });

      if (Platform.OS === 'web') {
        alert('Trade logged successfully!');
      } else {
        Alert.alert('Success', 'Trade logged successfully!');
      }
      onClose();
    } catch (error: any) {
      console.error('Failed to log trade:', error);
      if (Platform.OS === 'web') {
        alert(error?.response?.data?.message ?? 'Failed to log trade');
      } else {
        Alert.alert('Error', error?.response?.data?.message ?? 'Failed to log trade');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Log Trade</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Ticker *</Text>
              <TextInput
                style={styles.input}
                value={ticker}
                onChangeText={(text) => setTicker(text.toUpperCase())}
                placeholder="AAPL"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Strategy *</Text>
              <TextInput
                style={styles.input}
                value={strategy}
                onChangeText={setStrategy}
                placeholder="CALL, PUT, CALL SPREAD, etc."
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Strike Price *</Text>
              <TextInput
                style={styles.input}
                value={strikePrice}
                onChangeText={setStrikePrice}
                placeholder="150.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Expiry Date *</Text>
              <TextInput
                style={styles.input}
                value={expiry}
                onChangeText={setExpiry}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Entry Price *</Text>
              <TextInput
                style={styles.input}
                value={entryPrice}
                onChangeText={setEntryPrice}
                placeholder="2.50"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Quantity / Contracts *</Text>
              <TextInput
                style={styles.input}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="1"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Stop Loss (Optional)</Text>
              <TextInput
                style={styles.input}
                value={stopLoss}
                onChangeText={setStopLoss}
                placeholder="2.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Target Price (Optional)</Text>
              <TextInput
                style={styles.input}
                value={targetPrice}
                onChangeText={setTargetPrice}
                placeholder="3.50"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Notes (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add notes about this trade..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={4}
              />
            </View>
          </ScrollView>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <LinearGradient
              colors={[colors.mint, colors.cyan]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitGradient}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.background} />
              ) : (
                <Text style={styles.submitButtonText}>Log Trade</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.h2,
  },
  form: {
    padding: spacing.lg,
  },
  inputContainer: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: 16,
    fontFamily: 'Outfit-Regular',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    margin: spacing.lg,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  submitGradient: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  submitButtonText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 16,
    color: colors.background,
  },
});
