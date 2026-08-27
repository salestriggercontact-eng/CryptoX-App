import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors } from '../theme/theme';

import HomeScreen from '../screens/home/HomeScreen';
import MarketsScreen from '../screens/markets/MarketsScreen';
import TradeScreen from '../screens/trade/TradeScreen';
import WalletScreen from '../screens/wallet/WalletScreen';
import MoreScreen from '../screens/account/MoreScreen';

const Tab = createBottomTabNavigator();

// Simple emoji-based icons so the project has zero extra icon-font setup.
// Swap for @expo/vector-icons (already ships with Expo) any time.
const ICONS = { Home: '🏠', Markets: '📊', Trade: '🔁', Wallet: '💼', More: '☰' };

function TabIcon({ label, focused }) {
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{ICONS[label]}</Text>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ focused }) => <TabIcon label={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Markets" component={MarketsScreen} />
      <Tab.Screen name="Trade" component={TradeScreen} />
      <Tab.Screen name="Wallet" component={WalletScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
