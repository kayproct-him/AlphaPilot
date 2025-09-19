import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import GoogleSignIn from './GoogleSignIn';

export default function App() {
  return (
    <View style={styles.container}>
      <GoogleSignIn />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});