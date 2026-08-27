import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { PrimaryButton, Row, Card } from '../../components/UI';
import { MarketAPI, TradeAPI, WalletAPI } from '../../api/endpoints';

export default function BuyScreen({ navigation }) {
  const [spendAmount, setSpendAmount] = useState('100');
  const [getSymbol] = useState('BTC');
  const [spendSymbol] = useState('USD');
  const [price, setPrice] = useState(null);
  const [usdBalance, setUsdBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    MarketAPI.prices().then((prices) => setPrice(prices[getSymbol]?.price));
    WalletAPI.getBalances().then(({ wallets }) => {
      const usd = wallets.find((w) => w.symbol === 'USD');
      setUsdBalance(usd?.balance || 0);
    });
  }, []);

  const amount = parseFloat(spendAmount) || 0;
  const fee = amount * 0.001;
  const total = amount + fee;
  const youGet = price ? amount / price : 0;

  async function handleBuy() {
    if (amount <= 0) return Alert.alert('Enter an amount');
    setLoading(true);
    try {
      const result = await TradeAPI.buy(spendSymbol, amount, getSymbol);
      Alert.alert('Order filled', `You bought ${result.getAmount.toFixed(6)} ${getSymbol}`);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Buy failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Buy</Text>

      <Card>
        <Text style={styles.fieldLabel}>You Spend</Text>
        <Row>
          <TextInput
            style={styles.amountInput}
            keyboardType="decimal-pad"
            value={spendAmount}
            onChangeText={setSpendAmount}
          />
          <Text style={styles.currencyTag}>{spendSymbol}</Text>
        </Row>
        <Text style={styles.muted}>Available Balance: ${usdBalance.toFixed(2)}</Text>
      </Card>

      <Card>
        <Text style={styles.fieldLabel}>You Get</Text>
        <Row>
          <Text style={styles.amountReadout}>{youGet.toFixed(6)}</Text>
          <Text style={styles.currencyTag}>{getSymbol}</Text>
        </Row>
        <Text style={styles.muted}>1 {getSymbol} ≈ ${price?.toLocaleString() || '—'}</Text>
      </Card>

      <Card>
        <Row style={{ paddingVertical: 4 }}>
          <Text style={styles.muted}>Estimated Price</Text>
          <Text>${price?.toLocaleString() || '—'}</Text>
        </Row>
        <Row style={{ paddingVertical: 4 }}>
          <Text style={styles.muted}>Fee</Text>
          <Text>${fee.toFixed(2)}</Text>
        </Row>
        <Row style={{ paddingVertical: 4 }}>
          <Text style={{ fontWeight: '700' }}>You Will Spend</Text>
          <Text style={{ fontWeight: '700' }}>${total.toFixed(2)}</Text>
        </Row>
      </Card>

      <PrimaryButton title={`Buy ${getSymbol}`} onPress={handleBuy} loading={loading} />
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
