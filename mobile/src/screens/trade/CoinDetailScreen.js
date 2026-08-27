import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme/theme';
import { Row, PrimaryButton, Card } from '../../components/UI';
import PriceChart from '../../components/PriceChart';
import { MarketAPI } from '../../api/endpoints';

export default function CoinDetailScreen({ route, navigation }) {
  const { symbol } = route.params;
  const [coin, setCoin] = useState(null);

  useEffect(() => {
    MarketAPI.prices().then((prices) => setCoin(prices[symbol]));
  }, [symbol]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={styles.name}>{coin?.name || symbol}</Text>
        <Text style={styles.pair}>{symbol}/USDT</Text>
        <Text style={styles.price}>${coin?.price?.toLocaleString() || '—'}</Text>
        {coin && (
          <Text style={{ color: coin.change24h >= 0 ? colors.success : colors.danger, marginBottom: spacing.md }}>
            {coin.change24h >= 0 ? '+' : ''}{coin.change24h?.toFixed(2)}% (24h)
          </Text>
        )}

        <Card>
          <Row style={{ paddingVertical: 4 }}>
            <Text style={styles.muted}>24h High</Text>
            <Text>${coin?.high24h?.toLocaleString() || '—'}</Text>
          </Row>
          <Row style={{ paddingVertical: 4 }}>
            <Text style={styles.muted}>24h Low</Text>
            <Text>${coin?.low24h?.toLocaleString() || '—'}</Text>
          </Row>
          <Row style={{ paddingVertical: 4 }}>
            <Text style={styles.muted}>24h Volume</Text>
            <Text>${coin?.volume24h?.toLocaleString() || '—'}</Text>
          </Row>
        </Card>

        <Card>
          <PriceChart symbol={symbol} days="7" height={180} />
        </Card>

        <Row>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <PrimaryButton title="Buy" onPress={() => navigation.navigate('Buy')} />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton title="Sell" danger onPress={() => navigation.navigate('Sell')} />
          </View>
        </Row>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  name: { fontSize: 22, fontWeight: '800' },
  pair: { color: colors.textMuted, marginBottom: spacing.sm },
  price: { fontSize: 32, fontWeight: '800' },
  muted: { color: colors.textMuted },
});
