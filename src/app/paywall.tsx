import React from 'react';
import { router } from 'expo-router';
import { PaywallScreen } from '@/screens/PaywallScreen';

export default function PaywallRoute() {
  return (
    <PaywallScreen
      onSelectPlan={() => router.replace('/discover')}
      onDismiss={() => router.replace('/discover')}
    />
  );
}
