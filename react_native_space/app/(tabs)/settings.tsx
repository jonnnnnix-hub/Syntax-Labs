import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import { colors, typography, spacing, borderRadius } from '../../constants/theme';
import { BROKERS } from '../../constants/brokers';
import { useState } from 'react';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { preferences, updatePreferences } = usePreferences();
  const [showBrokerPicker, setShowBrokerPicker] = useState(false);

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to logout?')) {
        await logout();
      }
    } else {
      Alert.alert('Logout', 'Are you sure you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]);
    }
  };

  const handleBrokerChange = async (brokerId: string) => {
    try {
      await updatePreferences({ defaultBroker: brokerId });
      setShowBrokerPicker(false);
    } catch (error) {
      console.error('Failed to update broker:', error);
    }
  };

  const handleThresholdChange = async (value: number) => {
    try {
      await updatePreferences({ successRateThreshold: value });
    } catch (error) {
      console.error('Failed to update threshold:', error);
    }
  };

  const handleTogglePush = async (value: boolean) => {
    try {
      await updatePreferences({ pushEnabled: value });
    } catch (error) {
      console.error('Failed to update push notifications:', error);
    }
  };

  const currentBroker = BROKERS.find((b) => b.id === preferences?.defaultBroker);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <View style={styles.profile}>
            <View style={styles.avatar}>
              <LinearGradient
                colors={[colors.mint, colors.cyan]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatarGradient}
              >
                <Text style={styles.avatarText}>
                  {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                </Text>
              </LinearGradient>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name ?? 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email ?? 'email@example.com'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trading Preferences</Text>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowBrokerPicker(!showBrokerPicker)}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Default Broker</Text>
              <Text style={styles.settingValue}>
                {currentBroker?.name ?? 'None selected'}
              </Text>
            </View>
            <Ionicons
              name={showBrokerPicker ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {showBrokerPicker && (
            <View style={styles.pickerContainer}>
              {BROKERS?.map((broker) => (
                <TouchableOpacity
                  key={broker.id}
                  style={[
                    styles.pickerItem,
                    preferences?.defaultBroker === broker.id && styles.pickerItemActive,
                  ]}
                  onPress={() => handleBrokerChange(broker.id)}
                >
                  <Text
                    style={[
                      styles.pickerItemText,
                      preferences?.defaultBroker === broker.id && styles.pickerItemTextActive,
                    ]}
                  >
                    {broker.name}
                  </Text>
                  {preferences?.defaultBroker === broker.id && (
                    <Ionicons name="checkmark" size={20} color={colors.mint} />
                  )}
                </TouchableOpacity>
              )) ?? []}
            </View>
          )}

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Success Rate Threshold</Text>
              <Text style={styles.settingValue}>
                {preferences?.successRateThreshold ?? 65}%
              </Text>
            </View>
            <View style={styles.slider}>
              {/* Note: For simplicity, using discrete buttons instead of slider */}
              {[50, 60, 65, 70, 80, 90].map((value) => (
                <TouchableOpacity
                  key={value}
                  style={[
                    styles.sliderButton,
                    preferences?.successRateThreshold === value && styles.sliderButtonActive,
                  ]}
                  onPress={() => handleThresholdChange(value)}
                >
                  <Text
                    style={[
                      styles.sliderButtonText,
                      preferences?.successRateThreshold === value &&
                        styles.sliderButtonTextActive,
                    ]}
                  >
                    {value}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Switch
              value={preferences?.pushEnabled ?? false}
              onValueChange={handleTogglePush}
              trackColor={{ false: colors.border, true: colors.mint }}
              thumbColor={colors.textPrimary}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>About Syntax AI</Text>
              <Text style={styles.settingValue}>Version 1.0.0</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.settingRow} onPress={handleLogout}>
            <Text style={[styles.settingLabel, { color: colors.red }]}>Sign Out</Text>
            <Ionicons name="log-out-outline" size={20} color={colors.red} />
          </TouchableOpacity>
        </View>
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
  content: {
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    marginRight: spacing.md,
  },
  avatarGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: 'Outfit-Bold',
    fontSize: 24,
    color: colors.background,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  profileEmail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  settingLeft: {
    flex: 1,
  },
  settingLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  settingValue: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  pickerContainer: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerItemActive: {
    backgroundColor: 'rgba(0, 229, 160, 0.1)',
  },
  pickerItemText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  pickerItemTextActive: {
    fontFamily: 'Outfit-Bold',
    color: colors.mint,
  },
  slider: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  sliderButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sliderButtonActive: {
    backgroundColor: colors.mint,
    borderColor: colors.mint,
  },
  sliderButtonText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sliderButtonTextActive: {
    fontFamily: 'Outfit-Bold',
    color: colors.background,
  },
});
