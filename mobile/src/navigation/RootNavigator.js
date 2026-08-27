import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';

import OnboardingScreen from '../screens/auth/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

import MainTabs from './MainTabs';
import CoinDetailScreen from '../screens/trade/CoinDetailScreen';
import BuyScreen from '../screens/trade/BuyScreen';
import SellScreen from '../screens/trade/SellScreen';
import ConvertScreen from '../screens/trade/ConvertScreen';
import DepositScreen from '../screens/wallet/DepositScreen';
import WithdrawScreen from '../screens/wallet/WithdrawScreen';
import HistoryScreen from '../screens/wallet/HistoryScreen';
import OrdersScreen from '../screens/trade/OrdersScreen';
import AccountScreen from '../screens/account/AccountScreen';
import SecurityScreen from '../screens/account/SecurityScreen';
import SettingsScreen from '../screens/account/SettingsScreen';
import PriceAlertsScreen from '../screens/account/PriceAlertsScreen';
import HelpCenterScreen from '../screens/account/HelpCenterScreen';
import P2PScreen from '../screens/trade/P2PScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null; // could render a splash screen here

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="CoinDetail" component={CoinDetailScreen} />
            <Stack.Screen name="Buy" component={BuyScreen} />
            <Stack.Screen name="Sell" component={SellScreen} />
            <Stack.Screen name="Convert" component={ConvertScreen} />
            <Stack.Screen name="Deposit" component={DepositScreen} />
            <Stack.Screen name="Withdraw" component={WithdrawScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Orders" component={OrdersScreen} />
            <Stack.Screen name="Account" component={AccountScreen} />
            <Stack.Screen name="Security" component={SecurityScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="PriceAlerts" component={PriceAlertsScreen} />
            <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
            <Stack.Screen name="P2P" component={P2PScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
