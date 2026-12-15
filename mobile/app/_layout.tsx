import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider, useApp } from '../src/store';

function Inner() {
  const { t } = useApp();
  return (<><StatusBar style={t.bg === '#16130F' ? 'light' : 'dark'} /><Stack screenOptions={{ headerShown: false }} /></>);
}
export default function Root() { return (<Provider><Inner /></Provider>); }
