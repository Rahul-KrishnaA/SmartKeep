import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Link } from 'expo-router';
import * as Linking from 'expo-linking';
import { supabase } from '../../lib/supabase';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setLoading(true);
    const redirectTo = Linking.createURL('/');
    const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } });
    if (error) Alert.alert('Error', error.message);
    else Alert.alert('Check your email', 'Confirm your email to continue.');
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-white dark:bg-gray-900 justify-center px-6">
      <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Create Account</Text>
      <TextInput
        className="border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 mb-4 text-gray-900 dark:text-white"
        placeholder="Email" placeholderTextColor="#9CA3AF"
        value={email} onChangeText={setEmail}
        autoCapitalize="none" keyboardType="email-address"
      />
      <TextInput
        className="border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 mb-6 text-gray-900 dark:text-white"
        placeholder="Password" placeholderTextColor="#9CA3AF"
        value={password} onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity
        className="bg-yellow-400 rounded-xl py-4 items-center mb-4"
        onPress={handleSignup} disabled={loading}
      >
        <Text className="font-semibold text-gray-900">{loading ? 'Creating...' : 'Sign Up'}</Text>
      </TouchableOpacity>
      <Link href="/(auth)/login" className="text-center text-blue-500">
        Already have an account? Sign in
      </Link>
    </View>
  );
}
