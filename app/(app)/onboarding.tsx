import Background from '@/components/Background';
import Logo from '@/components/Logo';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Dimensions,
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen() {
  const router = useRouter();

  const handleGetStarted = () => {
    router.replace('/(auth)/register' as any);
  };

  return (
    <View style={styles.container}>
      <Background />
      <ImageBackground
        source={require('@/assets/images/image_get.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0, 0, 0, 0.2)', 'rgba(0, 0, 0, 0.5)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.content}>
            <View style={styles.logoSection}>
              <Logo width={220} height={65} />
              <View style={styles.sloganContainer}>
                <Text style={styles.sloganText}>The Journey That Aligns</Text>
                <Text style={styles.sloganText}>
                  <Text style={styles.sloganBold}>With You</Text>
                  <Text>.</Text>
                </Text>
              </View>
            </View>

            <View style={styles.bottomSection}>
              <TouchableOpacity
                style={styles.getStartedButton}
                onPress={handleGetStarted}
                activeOpacity={0.9}
              >
                <Text style={styles.getStartedText}>Get Started</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundImage: {
    flex: 1,
    width: width,
    height: height,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 200,
    paddingBottom: 60,
    paddingHorizontal: 24,
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sloganContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  sloganText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '400',
    letterSpacing: 0.3,
    textAlign: 'center',
    lineHeight: 36,
  },
  sloganBold: {
    fontWeight: '700',
  },
  bottomSection: {
    alignItems: 'center',
  },
  getStartedButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingVertical: 18,
    paddingHorizontal: 60,
    borderRadius: 30,
    width: '85%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(10px)',
  },
  getStartedText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
