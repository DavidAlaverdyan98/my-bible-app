import Constants from 'expo-constants';
import { StyleSheet, Text, View } from 'react-native';

// Placeholder until the design system (P1.4) and translations (P1.5) exist.
// The name comes from app.json so there is no hard-coded UI string here.
export default function Index() {
  return (
    <View style={styles.container}>
      <Text>{Constants.expoConfig?.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
