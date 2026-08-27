import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing } from '../../theme/theme';
import { Row, PrimaryButton } from '../../components/UI';
import { OrdersAPI } from '../../api/endpoints';

export default function OrdersScreen() {
  const [tab, setTab] = useState('open');
  const [orders, setOrders] = useState([]);

  function load() {
    OrdersAPI.list(tab === 'open' ? 'open' : undefined).then(({ orders }) => {
      setOrders(tab === 'open' ? orders : orders.filter((o) => o.status !== 'open'));
    }).catch(() => {});
  }

  useFocusEffect(useCallback(() => { load(); }, [tab]));

  async function cancelAll() {
    Alert.alert('Cancel all open orders?', '', [
      { text: 'No' },
      { text: 'Yes', style: 'destructive', onPress: async () => { await OrdersAPI.cancelAll(); load(); } },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Orders</Text>
      <Row style={{ marginBottom: spacing.md }}>
        <TouchableOpacity onPress={() => setTab('open')}>
          <Text style={[styles.tab, tab === 'open' && styles.tabActive]}>Open Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('history')}>
          <Text style={[styles.tab, tab === 'history' && styles.tabActive]}>Order History</Text>
        </TouchableOpacity>
      </Row>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        renderItem={({ item }) => (
          <Row style={styles.orderRow}>
            <View>
              <Text style={[styles.side, { color: item.side === 'buy' ? colors.success : colors.danger }]}>
                {item.side === 'buy' ? 'Buy' : 'Sell'} {item.type === 'limit' ? 'Limit' : 'Market'}
              </Text>
              <Text style={styles.muted}>{item.pair}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text>{item.amount}</Text>
              {item.price && <Text style={styles.muted}>@ ${item.price}</Text>}
            </View>
          </Row>
        )}
        ListEmptyComponent={<Text style={styles.muted}>No orders</Text>}
      />

      {tab === 'open' && orders.length > 0 && (
        <PrimaryButton title="Cancel All" danger onPress={cancelAll} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  tab: { fontWeight: '600', color: colors.textMuted, marginRight: spacing.lg, paddingBottom: 6 },
  tabActive: { color: colors.primary, borderBottomWidth: 2, borderBottomColor: colors.primary },
  orderRow: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  side: { fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 12 },
});
