import React, { useEffect, useState } from 'react';
import { Text, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { PrimaryButton, Row, Card } from '../../components/UI';
import { MarketAPI, TradeAPI, WalletAPI } from '../../api/endpoints';

export default function ConvertScreen({ navigation }) {
  const [fromAmount, setFromAmount] = useState('1');
  const [fromSymbol] = useState('ETH');
  const [toSymbol] = useState('BTC');
  const [rate, setRate] = useState(null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    MarketAPI.prices().then((prices) => {
      if (prices[fromSymbol] && prices[toSymbol]) {
        setRate(prices[fromSymbol].price / prices[toSymbol].price);
      }
    });
    WalletAPI.getBalances().then(({ wallets }) => {
      const w = wallets.find((w) => w.symbol === fromSymbol);
      setBalance(w?.balance || 0);
    });
  }, []);

  const amount = parseFloat(fromAmount) || 0;
  const toAmount = rate ? amount * rate : 0;

  async function handleConvert() {
    if (amount <= 0) return Alert.alert('Enter an amount');
    setLoading(true);
    try {
      const result = await TradeAPI.convert(fromSymbol, amount, toSymbol);
      Alert.alert('Converted', `You received ${result.toAmount.toFixed(6)} ${toSymbol}`);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Convert failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Convert</Text>

      <Card>
        <Text style={styles.fieldLabel}>From</Text>
        <Row>
          <TextInput style={styles.amountInput} keyboardType="decimal-pad" value={fromAmount} onChangeText={setFromAmount} />
          <Text style={styles.currencyTag}>{fromSymbol}</Text>
        </Row>
        <Text style={styles.muted}>Available: {balance.toFixed(4)} {fromSymbol}</Text>
      </Card>

      <Card>
        <Text style={styles.fieldLabel}>To</Text>
        <Row>
          <Text style={styles.amountReadout}>{toAmount.toFixed(6)}</Text>
          <Text style={styles.currencyTag}>{toSymbol}</Text>
        </Row>
        <Text style={styles.muted}>1 {fromSymbol} ≈ {rate?.toFixed(6) || '—'} {toSymbol}</Text>
      </Card>

      <PrimaryButton title="Convert" onPress={handleConvert} loading={loading} />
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
