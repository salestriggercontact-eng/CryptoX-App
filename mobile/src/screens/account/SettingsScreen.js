import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme/theme';
import { Row, Card } from '../../components/UI';

const ROWS = [
  ['Appearance', 'Light'],
  ['Currency', 'USD'],
  ['Language', 'English'],
  ['Change Password', ''],
  ['Clear Cache', '12.5 MB'],
  ['About App', 'Version 1.0.0'],
];

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Settings</Text>
      <Card>
        {ROWS.map(([label, value]) => (
          <Row key={label} style={{ paddingVertical: 10 }}>
            <Text>{label}</Text>
            <Text style={{ color: colors.textMuted }}>{value}</Text>
          </Row>
        ))}
      </Card>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
});
