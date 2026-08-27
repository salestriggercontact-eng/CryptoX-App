import React, { useEffect, useState } from 'react';
import { Text, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { PrimaryButton, Row, Card } from '../../components/UI';
import { MarketAPI, TradeAPI, WalletAPI } from '../../api/endpoints';

export default function SellScreen({ navigation }) {
  const [sellAmount, setSellAmount] = useState('0.001');
  const [sellSymbol] = useState('BTC');
  const [receiveSymbol] = useState('USD');
  const [price, setPrice] = useState(null);
  const [coinBalance, setCoinBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    MarketAPI.prices().then((prices) => setPrice(prices[sellSymbol]?.price));
    WalletAPI.getBalances().then(({ wallets }) => {
      const w = wallets.find((w) => w.symbol === sellSymbol);
      setCoinBalance(w?.balance || 0);
    });
  }, []);

  const amount = parseFloat(sellAmount) || 0;
  const usdValue = price ? amount * price : 0;
  const fee = usdValue * 0.001;
  const youGet = usdValue - fee;

  async function handleSell() {
    if (amount <= 0) return Alert.alert('Enter an amount');
    setLoading(true);
    try {
      const result = await TradeAPI.sell(sellSymbol, amount, receiveSymbol);
      Alert.alert('Order filled', `You received $${result.receiveAmount.toFixed(2)}`);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Sell failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Sell</Text>

      <Card>
        <Text style={styles.fieldLabel}>You Sell</Text>
        <Row>
          <TextInput style={styles.amountInput} keyboardType="decimal-pad" value={sellAmount} onChangeText={setSellAmount} />
          <Text style={styles.currencyTag}>{sellSymbol}</Text>
        </Row>
        <Text style={styles.muted}>Available Balance: {coinBalance.toFixed(6)} {sellSymbol}</Text>
      </Card>

      <Card>
        <Text style={styles.fieldLabel}>You Get</Text>
        <Row>
          <Text style={styles.amountReadout}>{youGet.toFixed(2)}</Text>
          <Text style={styles.currencyTag}>{receiveSymbol}</Text>
        </Row>
        <Text style={styles.muted}>1 {sellSymbol} ≈ ${price?.toLocaleString() || '—'}</Text>
      </Card>

      <Card>
        <Row style={{ paddingVertical: 4 }}>
          <Text style={styles.muted}>Fee</Text>
          <Text>${fee.toFixed(2)}</Text>
        </Row>
        <Row style={{ paddingVertical: 4 }}>
          <Text style={{ fontWeight: '700' }}>You Will Get</Text>
          <Text style={{ fontWeight: '700' }}>${youGet.toFixed(2)}</Text>
        </Row>
      </Card>

      <PrimaryButton title={`Sell ${sellSymbol}`} danger onPress={handleSell} loading={loading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  fieldLabel: { color: colors.textMuted, marginBottom: spacing.xs },
  amountInput: { fontSize: 28, fontWeight: '700', flex: 1, padding: 0 },
  amountReadout: { fontSize: 28, fontWeight: '700', flex: 1 },
  currencyTag: {
    backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, fontWeight: '700',
  },
  muted: { color: colors.textMuted, marginTop: spacing.xs, fontSize: 12 },
});
