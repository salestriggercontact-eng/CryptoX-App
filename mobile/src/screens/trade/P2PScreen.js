import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { Row, PrimaryButton } from '../../components/UI';

// Demo listings only - a real P2P marketplace needs its own backend module
// (escrow, dispute resolution, payment-method verification) not included here.
const DEMO_LISTINGS = [
  { id: '1', trader: 'CryptoTrader', trades: 126, price: 1.00, limit: '50 - 500 USDT', method: 'Bank Transfer, PayPal' },
  { id: '2', trader: 'FastDeal', trades: 86, price: 1.01, limit: '100 - 1,000 USDT', method: 'Bank Transfer' },
  { id: '3', trader: 'BitSeller', trades: 210, price: 1.00, limit: '20 - 300 USDT', method: 'UPI, Paytm' },
];

export default function P2PScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>P2P Trading</Text>
      <FlatList
        data={DEMO_LISTINGS}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Row>
              <View>
                <Text style={styles.trader}>{item.trader}</Text>
                <Text style={styles.muted}>{item.trades} trades</Text>
              </View>
              <PrimaryButton title="Buy" onPress={() => {}} />
            </Row>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            <Text style={styles.muted}>Limit: {item.limit}</Text>
            <Text style={styles.muted}>{item.method}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  trader: { fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 12 },
  price: { fontSize: 18, fontWeight: '800', marginTop: spacing.xs },
});
