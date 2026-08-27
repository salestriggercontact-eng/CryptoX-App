import React, { useEffect, useState } from 'react';
import { Text, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { PrimaryButton, Card } from '../../components/UI';
import { WalletAPI } from '../../api/endpoints';

export default function WithdrawScreen({ navigation }) {
  const [symbol] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    WalletAPI.getBalances().then(({ wallets }) => {
      const w = wallets.find((w) => w.symbol === symbol);
      setBalance(w?.balance || 0);
    });
  }, []);

  async function handleWithdraw() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return Alert.alert('Enter a valid amount');
    if (!address) return Alert.alert('Enter a destination address');
    setLoading(true);
    try {
      await WalletAPI.withdraw(symbol, amt, address);
      Alert.alert('Withdrawal submitted', `${amt} ${symbol} sent to ${address}`);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Withdrawal failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Withdraw</Text>

      <Card>
        <Text style={styles.label}>Select Coin</Text>
        <Text style={styles.coin}>{symbol}</Text>
        <Text style={styles.muted}>Available: {balance.toFixed(6)} {symbol}</Text>
      </Card>

      <Card>
        <Text style={styles.label}>Wallet Address</Text>
        <TextInput style={styles.input} placeholder="Destination address" value={address} onChangeText={setAddress} autoCapitalize="none" />
      </Card>

      <Card>
        <Text style={styles.label}>Amount</Text>
        <TextInput style={styles.input} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} placeholder="0.00" />
      </Card>

      <PrimaryButton title="Withdraw" danger onPress={handleWithdraw} loading={loading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  label: { color: colors.textMuted, marginBottom: spacing.xs },
  coin: { fontWeight: '700', fontSize: 16 },
  muted: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.sm, fontSize: 16,
  },
});
