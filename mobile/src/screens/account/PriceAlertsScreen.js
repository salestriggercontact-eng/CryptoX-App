import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Switch, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { Row, PrimaryButton, Card } from '../../components/UI';
import { AlertsAPI } from '../../api/endpoints';

export default function PriceAlertsScreen() {
  const [alerts, setAlerts] = useState([]);
  const [pair, setPair] = useState('BTC/USDT');
  const [price, setPrice] = useState('');

  function load() {
    AlertsAPI.list().then(({ alerts }) => setAlerts(alerts)).catch(() => {});
  }

  useEffect(() => { load(); }, []);

  async function addAlert() {
    if (!price) return Alert.alert('Enter a price');
    await AlertsAPI.create(pair, 'above', parseFloat(price));
    setPrice('');
    load();
  }

  async function toggle(id, enabled) {
    await AlertsAPI.toggle(id, enabled);
    load();
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Price Alerts</Text>

      {alerts.map((a) => (
        <Card key={a.id}>
          <Row>
            <View>
              <Text style={styles.pair}>{a.pair}</Text>
              <Text style={styles.muted}>Alert when price is {a.condition} ${a.price}</Text>
            </View>
            <Switch value={a.enabled} onValueChange={(v) => toggle(a.id, v)} trackColor={{ true: colors.primary }} />
          </Row>
        </Card>
      ))}

      <Card>
        <Text style={styles.muted}>New Alert</Text>
        <TextInput style={styles.input} value={pair} onChangeText={setPair} placeholder="BTC/USDT" />
        <TextInput style={styles.input} value={price} onChangeText={setPrice} placeholder="Target price" keyboardType="decimal-pad" />
        <PrimaryButton title="Add New Alert" onPress={addAlert} />
      </Card>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  pair: { fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 12 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.sm, marginVertical: spacing.xs,
  },
});
