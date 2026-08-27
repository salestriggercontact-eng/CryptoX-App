import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radius } from '../../theme/theme';
import { Row } from '../../components/UI';
import { WalletAPI, MarketAPI } from '../../api/endpoints';

export default function WalletScreen({ navigation }) {
  const [wallets, setWallets] = useState([]);
  const [prices, setPrices] = useState({});

  useFocusEffect(
    useCallback(() => {
      WalletAPI.getBalances().then(({ wallets }) => setWallets(wallets)).catch(() => {});
      MarketAPI.prices().then(setPrices).catch(() => {});
    }, [])
  );

  const total = wallets.reduce((sum, w) => {
    const price = w.symbol === 'USD' || w.symbol === 'USDT' ? 1 : prices[w.symbol]?.price || 0;
    return sum + w.balance * price;
  }, 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Total Wallet Value</Text>
        <Text style={styles.heroValue}>${total.toFixed(2)}</Text>
        <Row style={{ marginTop: spacing.md }}>
          <HeroAction label="Deposit" onPress={() => navigation.navigate('Deposit')} />
          <HeroAction label="Withdraw" onPress={() => navigation.navigate('Withdraw')} />
          <HeroAction label="History" onPress={() => navigation.navigate('History')} />
        </Row>
      </View>

      <Text style={styles.sectionTitle}>My Assets</Text>
      <FlatList
        data={wallets.filter((w) => w.balance > 0.00001 || w.symbol === 'USD')}
        keyExtractor={(w) => w.id}
        renderItem={({ item }) => {
          const price = item.symbol === 'USD' || item.symbol === 'USDT' ? 1 : prices[item.symbol]?.price || 0;
          return (
            <Row style={styles.assetRow}>
              <Text style={styles.symbol}>{item.symbol}</Text>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.amount}>{item.balance.toFixed(6)}</Text>
                <Text style={styles.usdValue}>${(item.balance * price).toFixed(2)}</Text>
              </View>
            </Row>
          );
        }}
      />
    </SafeAreaView>
  );
}

function HeroAction({ label, onPress }) {
  return <Text onPress={onPress} style={styles.heroAction}>{label}</Text>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  hero: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  heroLabel: { color: 'rgba(255,255,255,0.8)' },
  heroValue: { color: '#fff', fontSize: 32, fontWeight: '800' },
  heroAction: { color: '#fff', fontWeight: '700', marginRight: spacing.lg },
  sectionTitle: { fontWeight: '700', fontSize: 16, marginBottom: spacing.sm },
  assetRow: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  symbol: { fontWeight: '700' },
  amount: { fontWeight: '700' },
  usdValue: { color: colors.textMuted, fontSize: 12 },
});
