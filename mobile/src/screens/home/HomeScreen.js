import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radius } from '../../theme/theme';
import { Row, Card } from '../../components/UI';
import { WalletAPI, MarketAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [wallets, setWallets] = useState([]);
  const [prices, setPrices] = useState({});
  const [activity, setActivity] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  async function loadData() {
    try {
      const [{ wallets }, priceMap, { transactions }] = await Promise.all([
        WalletAPI.getBalances(),
        MarketAPI.prices(),
        WalletAPI.history('all'),
      ]);
      setWallets(wallets);
      setPrices(priceMap);
      setActivity(transactions.slice(0, 4));
    } catch (err) {
      console.warn('Home load failed:', err.message);
    }
  }

  useFocusEffect(useCallback(() => { loadData(); }, []));

  async function onRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  const totalBalanceUsd = wallets.reduce((sum, w) => {
    const price = w.symbol === 'USD' || w.symbol === 'USDT' ? 1 : prices[w.symbol]?.price || 0;
    return sum + w.balance * price;
  }, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Row>
          <Text style={styles.logo}>CryptoX</Text>
          <Text style={styles.greeting}>Hi, {user?.fullName?.split(' ')[0] || 'there'}</Text>
        </Row>

        <Text style={styles.balanceLabel}>Total Balance</Text>
        <Text style={styles.balance}>${totalBalanceUsd.toFixed(2)}</Text>

        <Row style={{ marginTop: spacing.lg, marginBottom: spacing.lg }}>
          <QuickAction label="Deposit" onPress={() => navigation.navigate('Deposit')} />
          <QuickAction label="Buy" onPress={() => navigation.navigate('Buy')} />
          <QuickAction label="Sell" onPress={() => navigation.navigate('Sell')} />
          <QuickAction label="Convert" onPress={() => navigation.navigate('Convert')} />
        </Row>

        <Card>
          <Row style={{ marginBottom: spacing.sm }}>
            <Text style={styles.sectionTitle}>Watchlist</Text>
          </Row>
          {wallets.slice(0, 3).map((w) => (
            <Row key={w.id} style={{ paddingVertical: spacing.sm }}>
              <Text style={styles.assetSymbol}>{w.symbol}</Text>
              <Text>${(prices[w.symbol]?.price || 1).toLocaleString()}</Text>
              <Text style={{ color: (prices[w.symbol]?.change24h || 0) >= 0 ? colors.success : colors.danger }}>
                {(prices[w.symbol]?.change24h || 0).toFixed(2)}%
              </Text>
            </Row>
          ))}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {activity.length === 0 && <Text style={{ color: colors.textMuted, marginTop: spacing.sm }}>No activity yet</Text>}
          {activity.map((tx) => (
            <Row key={tx.id} style={{ paddingVertical: spacing.sm }}>
              <Text style={{ textTransform: 'capitalize' }}>{tx.type} {tx.symbol}</Text>
              <Text style={{ color: colors.textMuted }}>{tx.amount.toFixed(4)}</Text>
            </Row>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function QuickAction({ label, onPress }) {
  return (
    <View style={styles.quickAction}>
      <Text onPress={onPress} style={styles.quickActionText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  logo: { fontSize: 20, fontWeight: '800', color: colors.primary },
  greeting: { color: colors.textMuted },
  balanceLabel: { color: colors.textMuted, marginTop: spacing.lg },
  balance: { fontSize: 36, fontWeight: '800', color: colors.text },
  sectionTitle: { fontWeight: '700', fontSize: 15 },
  assetSymbol: { fontWeight: '700' },
  quickAction: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingVertical: spacing.sm, marginHorizontal: 4,
  },
  quickActionText: { fontWeight: '600', color: colors.primary },
});
