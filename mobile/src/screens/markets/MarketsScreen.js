import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radius } from '../../theme/theme';
import { Row } from '../../components/UI';
import { MarketAPI } from '../../api/endpoints';

export default function MarketsScreen({ navigation }) {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const priceMap = await MarketAPI.prices();
      setCoins(Object.values(priceMap));
    } catch (err) {
      console.warn('Markets load failed:', err.message);
    }
  }

  useFocusEffect(useCallback(() => { load(); }, []));

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const filtered = coins.filter((c) => c.symbol.toLowerCase().includes(search.toLowerCase()) || c.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Markets</Text>
      <TextInput
        style={styles.search}
        placeholder="Search coins, pairs, categories..."
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={filtered}
        keyExtractor={(c) => c.symbol}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <Row
            style={styles.rowItem}
            onTouchEnd={() => navigation.navigate('CoinDetail', { symbol: item.symbol })}
          >
            <View>
              <Text style={styles.symbol}>{item.name}</Text>
              <Text style={styles.pair}>{item.symbol}/USDT</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.price}>${item.price?.toLocaleString(undefined, { maximumFractionDigits: 4 })}</Text>
              <Text style={{ color: item.change24h >= 0 ? colors.success : colors.danger, fontSize: 13 }}>
                {item.change24h >= 0 ? '+' : ''}{item.change24h?.toFixed(2)}%
              </Text>
            </View>
          </Row>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  heading: { fontSize: 24, fontWeight: '800', marginBottom: spacing.md },
  search: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill,
    paddingHorizontal: spacing.md, paddingVertical: 10, marginBottom: spacing.md,
  },
  rowItem: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  symbol: { fontWeight: '700', fontSize: 15 },
  pair: { color: colors.textMuted, fontSize: 12 },
  price: { fontWeight: '700' },
});
