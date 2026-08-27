import React, { useState } from 'react';
import { Text, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { PrimaryButton, Card } from '../../components/UI';
import { WalletAPI } from '../../api/endpoints';

// In production, deposit addresses come from a custody provider / node and
// funds arrive via blockchain confirmation webhooks. This screen simulates
// that by letting you credit your own demo account instantly.
export default function DepositScreen({ navigation }) {
  const [symbol] = useState('USDT');
  const [amount, setAmount] = useState('100');
  const [loading, setLoading] = useState(false);

  async function handleDeposit() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return Alert.alert('Enter a valid amount');
    setLoading(true);
    try {
      await WalletAPI.deposit(symbol, amt);
      Alert.alert('Deposit received', `${amt} ${symbol} added to your wallet`);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Deposit failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Deposit</Text>

      <Card>
        <Text style={styles.label}>Select Coin</Text>
        <Text style={styles.coin}>{symbol} (TRC20)</Text>
      </Card>

      <Card style={{ alignItems: 'center' }}>
        <Text style={styles.qrPlaceholder}>[ QR Code ]</Text>
        <Text style={styles.address}>TK28...X3IQ</Text>
        <Text style={styles.muted}>Send only {symbol} to this address. Minimum deposit: 10 {symbol}</Text>
      </Card>

      <Card>
        <Text style={styles.label}>Demo: simulate an incoming deposit</Text>
        <TextInput style={styles.input} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
      </Card>

      <PrimaryButton title="Simulate Deposit" onPress={handleDeposit} loading={loading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  label: { color: colors.textMuted, marginBottom: spacing.xs },
  coin: { fontWeight: '700', fontSize: 16 },
  qrPlaceholder: {
    width: 160, height: 160, backgroundColor: colors.border, textAlign: 'center',
    textAlignVertical: 'center', marginBottom: spacing.sm, borderRadius: radius.sm,
  },
  address: { fontWeight: '700', marginBottom: spacing.xs },
  muted: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.sm, fontSize: 18,
  },
});
