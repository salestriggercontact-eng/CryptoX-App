import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme/theme';
import { PrimaryButton } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!email || !password) return Alert.alert('Missing info', 'Enter email and password');
    if (password.length < 8) return Alert.alert('Weak password', 'Password must be at least 8 characters');
    setLoading(true);
    try {
      await register(email.trim().toLowerCase(), password, fullName.trim());
    } catch (err) {
      Alert.alert('Sign up failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Create your account</Text>
      <Text style={styles.sub}>Start trading in a few taps</Text>

      <Text style={styles.fieldLabel}>Full Name</Text>
      <TextInput style={styles.input} placeholder="John Doe" value={fullName} onChangeText={setFullName} />

      <Text style={styles.fieldLabel}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.fieldLabel}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="At least 8 characters"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <View style={{ height: spacing.md }} />
      <PrimaryButton title="Sign Up" onPress={handleRegister} loading={loading} />

      <Text style={styles.footer} onPress={() => navigation.navigate('Login')}>
        Already have an account? <Text style={styles.footerBold}>Log In</Text>
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: 'center' },
  heading: { fontSize: 26, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.xl },
  fieldLabel: { fontSize: 13, color: colors.textMuted, marginBottom: spacing.xs, marginTop: spacing.md },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14, fontSize: 16,
  },
  footer: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.lg },
  footerBold: { color: colors.primary, fontWeight: '700' },
});
