import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../constants/theme';
import { BROKERS } from '../constants/brokers';
import { openInBroker } from '../utils/deepLinks';
import { usePreferences } from '../contexts/PreferencesContext';

interface BrokerSheetProps {
  visible: boolean;
  ticker: string;
  onClose: () => void;
}

export default function BrokerSheet({ visible, ticker, onClose }: BrokerSheetProps) {
  const { preferences, updatePreferences } = usePreferences();

  const handleBrokerSelect = async (brokerId: string) => {
    await openInBroker(brokerId, ticker);
    onClose();
  };

  const handleSetDefault = async (brokerId: string) => {
    try {
      await updatePreferences({ defaultBroker: brokerId });
    } catch (error) {
      console.error('Failed to set default broker:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Open in Broker</Text>

          <ScrollView style={styles.brokerList}>
            {BROKERS?.map((broker) => {
              const isDefault = preferences?.defaultBroker === broker.id;
              return (
                <View key={broker.id} style={styles.brokerRow}>
                  <TouchableOpacity
                    style={styles.brokerButton}
                    onPress={() => handleBrokerSelect(broker.id)}
                  >
                    <View>
                      <Text style={styles.brokerName}>{broker?.name ?? 'Unknown'}</Text>
                      <Text style={styles.brokerSubtitle}>
                        {Platform.OS === 'web' ? 'Web' : 'Deep Link'}
                      </Text>
                    </View>
                    {isDefault && <Ionicons name="star" size={20} color={colors.amber} />}
                  </TouchableOpacity>

                  {!isDefault && (
                    <TouchableOpacity
                      style={styles.setDefaultButton}
                      onPress={() => handleSetDefault(broker.id)}
                    >
                      <Ionicons name="star-outline" size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>
              );
            }) ?? []}
          </ScrollView>
        </View>
      </TouchableOpacity>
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
    backgroundColor: colors.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingBottom: spacing.xxl,
    maxHeight: '70%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h2,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  brokerList: {
    paddingHorizontal: spacing.lg,
  },
  brokerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  brokerButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  brokerName: {
    ...typography.body,
    fontFamily: 'Outfit-SemiBold',
  },
  brokerSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  setDefaultButton: {
    marginLeft: spacing.sm,
    padding: spacing.sm,
  },
});
