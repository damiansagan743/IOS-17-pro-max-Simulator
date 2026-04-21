export interface WindowState {
  id: string;
  title: string;
  icon: string;
  isOpen: boolean;
  isMaximized: boolean;
  zIndex: number;
  focused: boolean;
  component: string;
}

export interface AppConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  badge?: string;
}

export interface AppNotification {
  id: string;
  appId: string;
  title: string;
  body: string;
  timestamp: number;
}

export interface SecurityConfig {
  passcodeEnabled: boolean;
  passcode: string;
  faceIdEnabled: boolean;
  touchIdEnabled: boolean;
  applePayEnabled: boolean;
  cards: ApplePayCard[];
  appleIntelligenceEnabled: boolean;
  appleIntelligenceSetupComplete: boolean;
  faceIdSetupComplete: boolean;
  actionButtonMode: 'volume' | 'apple_pay' | 'apple_intelligence' | 'none';
}

export interface ApplePayCard {
  id: string;
  type: 'visa' | 'mastercard' | 'amex';
  last4: string;
  color: string;
}

export const APPS: Record<string, AppConfig> = {
  chrome: {
    id: 'chrome',
    name: 'Chrome',
    icon: 'Chrome',
    color: 'bg-white',
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    icon: 'Youtube',
    color: 'bg-red-600',
  },
  messages: {
    id: 'messages',
    name: 'Messages',
    icon: 'MessageCircle',
    color: 'bg-green-500',
    badge: '3',
  },
  photos: {
    id: 'photos',
    name: 'Photos',
    icon: 'Image',
    color: 'bg-white',
  },
  notes: {
    id: 'notes',
    name: 'Notes',
    icon: 'StickyNote',
    color: 'bg-yellow-400',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    icon: 'Sparkles',
    color: 'bg-purple-600',
  },
  settings: {
    id: 'settings',
    name: 'Settings',
    icon: 'Settings',
    color: 'bg-gray-500',
  },
  phone: {
    id: 'phone',
    name: 'Phone',
    icon: 'Phone',
    color: 'bg-green-600',
  }
};
