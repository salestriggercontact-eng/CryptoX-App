import React, { useEffect, useState } from 'react';
import { View, Text, Dimensions, ActivityIndicator, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { colors } from '../theme/theme';
import { MarketAPI } from '../api/endpoints';

const screenWidth = Dimensions.get('window').width;

// Renders a live price line chart for a given symbol using data from
// GET /api/market/chart/:symbol (backed by CoinGecko's market_chart endpoint).
export default function PriceChart({ symbol, days = '1', height = 200 }) {
  const [points, setPoints] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setPoints(null);
    setError(false);
    MarketAPI.chart(symbol, days)
      .then(({ prices }) => {
        if (cancelled) return;
        // Downsample so the chart stays readable (chart-kit chokes on 200+ points)
        const step = Math.max(1, Math.floor(prices.length / 30));
        const sampled = prices.filter((_, i) => i % step === 0).map((p) => p[1]);
        setPoints(sampled);
      })
      .catch(() => !cancelled && setError(true));
    return () => { cancelled = true; };
  }, [symbol, days]);

  if (error) {
    return (
      <View style={[styles.center, { height }]}>
        <Text style={{ color: colors.textMuted }}>Chart unavailable right now</Text>
      </View>
    );
  }

  if (!points) {
    return (
      <View style={[styles.center, { height }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const isUp = points[points.length - 1] >= points[0];

  return (
    <LineChart
      data={{ labels: [], datasets: [{ data: points }] }}
      width={screenWidth - 32}
      height={height}
      withDots={false}
      withInnerLines={false}
      withOuterLines={false}
      withHorizontalLabels={true}
      withVerticalLabels={false}
      chartConfig={{
        backgroundGradientFrom: '#fff',
        backgroundGradientTo: '#fff',
        decimalPlaces: 2,
        color: () => (isUp ? colors.success : colors.danger),
        labelColor: () => colors.textMuted,
        propsForBackgroundLines: { stroke: colors.border },
      }}
      bezier
      style={{ borderRadius: 12 }}
    />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
