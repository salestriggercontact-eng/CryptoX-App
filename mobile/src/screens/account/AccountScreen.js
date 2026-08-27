import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';
import { Row, Card } from '../../components/UI';

export default function AccountScreen() {
  const { user } = useAuth();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Account</Text>
      <Card>
        <Row style={{ paddingVertical: 6 }}><Text style={styles.muted}>Email</Text><Text>{user?.email}</Text></Row>
        <Row style={{ paddingVertical: 6 }}><Text style={styles.muted}>Phone</Text><Text>{user?.phone || 'Not set'}</Text></Row>
        <Row style={{ paddingVertical: 6 }}><Text style={styles.muted}>Password</Text><Text>••••••••</Text></Row>
      </Card>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  muted: { color: colors.textMuted },
});
