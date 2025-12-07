import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

export default function Background() {
  return (
    <LinearGradient
      colors={[
        '#14081E', // top-left VERY dark
        '#2A0F45', // left-mid dark
        '#7A4BAE', // bright purple (right-center)
        '#0F0520', // bottom-right darker
      ]}
      locations={[0, 0.35, 0.65, 1]}
      start={{ x: 0, y: 0 }}   // top-left
      end={{ x: 1, y: 1 }}     // bottom-right
      style={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
});
