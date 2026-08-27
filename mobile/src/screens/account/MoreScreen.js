import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';

const MENU = [
  { label: 'Account & Security', screen: 'Security' },
  { label: 'Price Alerts', screen: 'PriceAlerts' },
  { label: 'Help Center', screen: 'HelpCenter' },
  { label: 'Settings', screen: 'Settings' },
];

export default function MoreScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <View style={styles.profileCard}>
          <Text style={styles.name}>{user?.fullName || 'CryptoX User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.kyc}>Verification Level {user?.kycLevel || 0}</Text>
        </View>

        {MENU.map((item) => (
          <TouchableOpacity key={item.screen} style={styles.row} onPress={() => navigation.navigate(item.screen)}>
            <Text style={styles.rowText}>{item.label}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.row}
          onPress={() => Alert.alert('Log Out', 'Are you sure?', [
            { text: 'Cancel' },
            { text: 'Log Out', style: 'destructive', onPress: logout },
          ])}
        >
          <Text style={[styles.rowText, { color: colors.danger }]}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  profileCard: { paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: spacing.md },
  name: { fontSize: 20, fontWeight: '800' },
  email: { color: colors.textMuted },
  kyc: { color: colors.primary, fontWeight: '600', marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowText: { fontSize: 15, fontWeight: '600' },
  chevron: { color: colors.textMuted, fontSize: 18 },
});
