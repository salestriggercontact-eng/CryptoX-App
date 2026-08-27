import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { PrimaryButton } from '../../components/UI';

const TOPICS = ['Getting Started', 'Account & Security', 'Deposits & Withdrawals', 'Trading', 'P2P Trading', 'Fees'];

export default function HelpCenterScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Help Center</Text>
      <TextInput style={styles.search} placeholder="Search for help..." />
      {TOPICS.map((t) => (
        <Text key={t} style={styles.topic}>{t}</Text>
      ))}
      <View style={{ marginTop: spacing.lg }}>
        <PrimaryButton title="💬 Live Chat" onPress={() => {}} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  search: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill,
    padding: spacing.sm, marginBottom: spacing.md,
  },
  topic: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border, fontWeight: '600' },
});
