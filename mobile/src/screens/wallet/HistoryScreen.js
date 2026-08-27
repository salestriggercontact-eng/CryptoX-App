import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { Row } from '../../components/UI';
import { WalletAPI } from '../../api/endpoints';

const FILTERS = ['all', 'deposit', 'withdraw', 'buy', 'sell', 'convert'];

export default function HistoryScreen() {
  const [filter, setFilter] = useState('all');
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    WalletAPI.history(filter).then(({ transactions }) => setTransactions(transactions)).catch(() => {});
  }, [filter]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>History</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={FILTERS}
        keyExtractor={(f) => f}
        style={{ marginBottom: spacing.md, flexGrow: 0 }}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setFilter(item)} style={[styles.chip, filter === item && styles.chipActive]}>
            <Text style={[styles.chipText, filter === item && styles.chipTextActive]}>
              {item[0].toUpperCase() + item.slice(1)}
            </Text>
          </TouchableOpacity>
        )}
      />
      <FlatList
        data={transactions}
        keyExtractor={(tx) => tx.id}
        renderItem={({ item }) => (
          <Row style={styles.txRow}>
            <View>
              <Text style={styles.txType}>{item.type[0].toUpperCase() + item.type.slice(1)}</Text>
              <Text style={styles.muted}>{item.symbol}{item.toSymbol ? ` → ${item.toSymbol}` : ''}</Text>
              <Text style={styles.muted}>{new Date(item.createdAt).toLocaleString()}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.amount}>{item.amount.toFixed(6)}</Text>
              <Text style={styles.completed}>{item.status}</Text>
            </View>
          </Row>
        )}
        ListEmptyComponent={<Text style={styles.muted}>No transactions yet</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  chip: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surface, marginRight: spacing.sm },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  txRow: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  txType: { fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 12 },
  amount: { fontWeight: '700' },
  completed: { color: colors.success, fontSize: 12 },
});
