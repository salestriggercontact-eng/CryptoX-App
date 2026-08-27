import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme/theme';
import { Row, Card } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { AccountAPI } from '../../api/endpoints';

export default function SecurityScreen() {
  const { user, setUser } = useAuth();
  const [twoFactor, setTwoFactor] = useState(user?.twoFactorEnabled || false);
  const [biometric, setBiometric] = useState(user?.biometricEnabled || false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    AccountAPI.loginHistory().then(({ history }) => setHistory(history)).catch(() => {});
  }, []);

  async function toggle2FA(value) {
    setTwoFactor(value);
    await AccountAPI.updateSecurity({ twoFactorEnabled: value });
    setUser((u) => ({ ...u, twoFactorEnabled: value }));
  }

  async function toggleBiometric(value) {
    setBiometric(value);
    await AccountAPI.updateSecurity({ biometricEnabled: value });
    setUser((u) => ({ ...u, biometricEnabled: value }));
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Account & Security</Text>

      <Card>
        <Row style={{ paddingVertical: 6 }}><Text style={styles.muted}>Email</Text><Text>{user?.email}</Text></Row>
      </Card>

      <Card>
        <Row style={{ paddingVertical: 6 }}>
          <Text>Two-Factor Authentication</Text>
          <Switch value={twoFactor} onValueChange={toggle2FA} trackColor={{ true: colors.primary }} />
        </Row>
        <Row style={{ paddingVertical: 6 }}>
          <Text>Biometric Login</Text>
          <Switch value={biometric} onValueChange={toggleBiometric} trackColor={{ true: colors.primary }} />
        </Row>
      </Card>

      <Text style={styles.sectionTitle}>Login History</Text>
      {history.map((h) => (
        <View key={h.id} style={styles.historyRow}>
          <Text style={styles.muted}>{h.device || 'Unknown device'}</Text>
          <Text style={styles.muted}>{new Date(h.createdAt).toLocaleString()}</Text>
        </View>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  muted: { color: colors.textMuted },
  sectionTitle: { fontWeight: '700', marginBottom: spacing.sm },
  historyRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
});
