import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Screen } from './Screen';
import { T } from './T';
import { Button, Card, Chip, Field } from './ui';

/** Sign up and log in. There are no accounts yet, so nothing typed here is kept or sent. */
export function AuthForm({ mode }: { mode: 'signup' | 'login' }) {
  const signup = mode === 'signup';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [tried, setTried] = useState(false);
  const problems = {
    name: signup && !name.trim() ? 'Add the name neighbors will see.' : undefined,
    email: !/^\S+@\S+\.\S+$/.test(email.trim()) ? 'That doesn’t look like an email address.' : undefined,
    password: signup && password.length < 8 ? 'Use at least 8 characters.' : !password ? 'Add your password.' : undefined,
  };
  const go = () => {
    setTried(true);
    if (problems.name || problems.email || problems.password) return;
    router.dismissAll();
    router.replace(signup ? '/first-book' : '/');
  };
  return (
    <Screen
      title={signup ? 'Create account' : 'Welcome back'} nav="back" gap={20}
      footer={(
        <View style={{ gap: 14 }}>
          <Button label={signup ? 'Create account' : 'Log in'} tone="lend" onPress={go} />
          <Button small label={signup ? 'I already have an account' : 'I need an account'} onPress={() => router.replace(signup ? '/auth/login' : '/auth/signup')} />
        </View>
      )}
    >
      <Card tone="you"><T v="bold">Accounts aren’t connected yet. Nothing you type here is saved, so don’t use a real password.</T></Card>
      {signup && <Field label="Name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" error={tried ? problems.name : undefined} />}
      <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" error={tried ? problems.email : undefined} />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry={!show} autoCapitalize="none" autoComplete="off" onSubmitEditing={go} error={tried ? problems.password : undefined} />
      <View style={{ alignItems: 'flex-start' }}><Chip label="Show password" role="checkbox" on={show} onPress={() => setShow(!show)} /></View>
      {signup && <T v="detail" sub>By creating an account you agree to the <T v="tag" accessibilityRole="link" style={{ textDecorationLine: 'underline' }} onPress={() => router.push('/privacy')}>privacy policy</T>.</T>}
    </Screen>
  );
}
