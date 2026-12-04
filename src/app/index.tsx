import React from 'react';
import { router } from 'expo-router';
import { OnboardingScreen } from '@/screens/OnboardingScreen';

export default function OnboardingRoute() {
  return (
    <OnboardingScreen
      onSkip={() => router.replace('/discover')}
      onContinueApple={() => router.push('/paywall')}
      onContinueGoogle={() => router.push('/paywall')}
      onSignIn={() => router.push('/paywall')}
    />
  );
}
