import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radius } from '../../theme/theme';
import { Row, PrimaryButton, Card } from '../../components/UI';
import PriceChart from '../../components/PriceChart';
import { MarketAPI } from '../../api/endpoints';

export default function TradeScreen({ navigation }) {
  const [coin, setCoin] = useState(null);

  useFocusEffect(
    useCallback(() => {
      MarketAPI.prices().then((prices) => setCoin(prices.BTC)).catch(() => {});
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.pair}>BTC/USDT</Text>
        <Text style={styles.price}>${coin?.price?.toLocaleString() || '—'}</Text>
        {coin && (
          <Text style={{ color: coin.change24h >= 0 ? colors.success : colors.danger, marginBottom: spacing.md }}>
            {coin.change24h >= 0 ? '+' : ''}{coin.change24h?.toFixed(2)}% 24h
          </Text>
        )}

        <Card>
          <PriceChart symbol="BTC" days="1" height={200} />
        </Card>

        <Row style={{ marginBottom: spacing.md }}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <PrimaryButton title="Buy" onPress={() => navigation.navigate('Buy')} />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton title="Sell" danger onPress={() => navigation.navigate('Sell')} />
          </View>
        </Row>

        <Text style={styles.link} onPress={() => navigation.navigate('Orders')}>View Open Orders →</Text>
        <Text style={styles.link} onPress={() => navigation.navigate('P2P')}>P2P Trading →</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  pair: { color: colors.textMuted },
  price: { fontSize: 32, fontWeight: '800' },
  link: { color: colors.primary, fontWeight: '600', marginTop: spacing.sm },
});
