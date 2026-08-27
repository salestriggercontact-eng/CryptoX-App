import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme/theme';
import { PrimaryButton } from '../../components/UI';

const { width } = Dimensions.get('window');

const SLIDES = [
  { title: 'Buy, Sell & Trade\nCrypto Instantly', subtitle: 'The most secure & easiest way to trade 250+ cryptocurrencies.' },
  { title: 'Secure by\nDesign', subtitle: 'Industry leading security to keep your assets safe.' },
  { title: 'Track. Trade.\nGrow.', subtitle: 'Advanced tools and real-time data, all in one place.' },
];

export default function OnboardingScreen({ navigation }) {
  const [index, setIndex] = useState(0);
  const listRef = useRef(null);

  function handleNext() {
    if (index < SLIDES.length - 1) {
      listRef.current.scrollToIndex({ index: index + 1 });
    } else {
      navigation.navigate('Register');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.artPlaceholder} />
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
      <View style={styles.footer}>
        <PrimaryButton title={index === SLIDES.length - 1 ? 'Get Started' : 'Next'} onPress={handleNext} />
        <Text style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
          Already have an account? <Text style={styles.loginLinkBold}>Log In</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryDark },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  artPlaceholder: {
    width: 160, height: 160, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.06)', marginBottom: spacing.xl,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: spacing.md },
  subtitle: { fontSize: 15, color: 'rgba(255,255,255,0.65)', textAlign: 'center', lineHeight: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: spacing.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 4 },
  dotActive: { backgroundColor: colors.primary, width: 20 },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  loginLink: { textAlign: 'center', color: 'rgba(255,255,255,0.65)', marginTop: spacing.md },
  loginLinkBold: { color: colors.primary, fontWeight: '700' },
});
