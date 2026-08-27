import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthAPI } from '../api/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const token = await AsyncStorage.getItem('cryptox_token');
      if (token) {
        const { user } = await AuthAPI.me();
        setUser(user);
      }
    } catch (err) {
      // token expired or invalid - fall through to logged-out state
      await AsyncStorage.removeItem('cryptox_token');
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    const { token, user } = await AuthAPI.login(email, password);
    await AsyncStorage.setItem('cryptox_token', token);
    setUser(user);
  }

  async function register(email, password, fullName) {
    const { token, user } = await AuthAPI.register(email, password, fullName);
    await AsyncStorage.setItem('cryptox_token', token);
    setUser(user);
  }

  async function logout() {
    await AsyncStorage.removeItem('cryptox_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
