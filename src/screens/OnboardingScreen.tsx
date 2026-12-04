import React from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLogoMark } from '@/components/ui/AppLogoMark';
import { PillButton } from '@/components/ui/PillButton';

export interface OnboardingScreenProps {
  onSkip: () => void;
  onContinueApple: () => void;
  onContinueGoogle: () => void;
  onSignIn: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onSkip,
  onContinueApple,
  onContinueGoogle,
  onSignIn,
}) => {
  const insets = useSafeAreaInsets();

  const handleLegalPress = (docName: string) => {
    Alert.alert(docName, `Viewing ${docName} for Canvas Studio.`);
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#F59E0B', '#EC4899', '#2563EB']}
        locations={[0, 0.48, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Minimal Hand-Drawn Doodle Accents */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Top-left organic pink blob */}
        <View style={styles.blobTopLeft}>
          <View style={styles.blobTopLeftInner} />
        </View>

        {/* Top-right organic blue & yellow petal */}
        <View style={styles.blobTopRight}>
          <View style={styles.blobTopRightCore} />
        </View>

        {/* Bottom-left starburst doodle */}
        <View style={styles.starburstWrap}>
          <View style={[styles.ray, { transform: [{ rotate: '0deg' }] }]} />
          <View style={[styles.ray, { transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.ray, { transform: [{ rotate: '90deg' }] }]} />
          <View style={[styles.ray, { transform: [{ rotate: '135deg' }] }]} />
        </View>

        {/* Center-bottom heart outline */}
        <View style={styles.heartDoodle}>
          <Ionicons name="heart-outline" size={44} color="rgba(255,255,255,0.62)" />
        </View>

        {/* Bottom-right oversized star outline */}
        <View style={styles.starDoodle}>
          <Ionicons name="star-outline" size={118} color="#FDE047" />
        </View>
      </View>

      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: Math.max(14, insets.top + 8) }]}>
        <Pressable onPress={onSkip} hitSlop={12} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      {/* Centerpiece */}
      <View style={styles.centerStage}>
        <AppLogoMark size="lg" />
        <Text style={styles.brandTitle}>Canvas Studio</Text>
      </View>

      {/* Bottom Auth Stack */}
      <View style={[styles.bottomStack, { paddingBottom: Math.max(22, insets.bottom + 12) }]}>
        <View style={styles.ctaGroup}>
          <PillButton
            label="Continue with Apple"
            variant="solidDark"
            onPress={onContinueApple}
            leftIcon={<Ionicons name="logo-apple" size={20} color="#FFFFFF" />}
          />

          <PillButton
            label="Continue with Google"
            variant="solidLight"
            onPress={onContinueGoogle}
            leftIcon={<Ionicons name="logo-google" size={18} color="#EA4335" />}
          />
        </View>

        <Pressable onPress={onSignIn} style={styles.signInRow} hitSlop={8}>
          <Text style={styles.signInPrompt}>Already have an account? </Text>
          <Text style={styles.signInLink}>Sign In</Text>
        </Pressable>

        <Text style={styles.legalText}>
          By registering you agree to our{' '}
          <Text style={styles.legalLink} onPress={() => handleLegalPress('Terms of Use')}>
            Terms of Use
          </Text>{' '}
          and{' '}
          <Text style={styles.legalLink} onPress={() => handleLegalPress('Privacy Policy')}>
            Privacy Policy
          </Text>
          .
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
    zIndex: 2,
  },
  skipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    zIndex: 2,
  },
  brandTitle: {
    marginTop: 14,
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.8,
  },
  bottomStack: {
    paddingHorizontal: 24,
    zIndex: 2,
  },
  ctaGroup: {
    gap: 12,
  },
  signInRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  signInPrompt: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.88)',
    fontWeight: '500',
  },
  signInLink: {
    fontSize: 14,
    color: '#FDE047',
    fontWeight: '700',
  },
  legalText: {
    marginTop: 16,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.72)',
    paddingHorizontal: 16,
  },
  legalLink: {
    textDecorationLine: 'underline',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  blobTopLeft: {
    position: 'absolute',
    top: 78,
    left: -34,
    width: 120,
    height: 150,
    borderRadius: 68,
    backgroundColor: 'rgba(236, 72, 153, 0.55)',
    transform: [{ rotate: '-18deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  blobTopLeftInner: {
    width: 78,
    height: 102,
    borderRadius: 44,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  blobTopRight: {
    position: 'absolute',
    top: 130,
    right: -24,
    width: 116,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(37, 99, 235, 0.72)',
    transform: [{ rotate: '22deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  blobTopRightCore: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(250, 204, 21, 0.9)',
  },
  starburstWrap: {
    position: 'absolute',
    bottom: 248,
    left: 22,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ray: {
    position: 'absolute',
    width: 2,
    height: 52,
    borderRadius: 1,
    backgroundColor: 'rgba(253, 186, 116, 0.85)',
  },
  heartDoodle: {
    position: 'absolute',
    bottom: 235,
    left: '44%',
    transform: [{ rotate: '-10deg' }],
  },
  starDoodle: {
    position: 'absolute',
    bottom: 190,
    right: -32,
    transform: [{ rotate: '-16deg' }],
    opacity: 0.9,
  },
});
