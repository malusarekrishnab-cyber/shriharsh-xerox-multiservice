import React, {createContext, useContext, useState} from 'react';
import {
  BUSINESS_CONFIG_STORAGE_KEY,
  DEFAULT_BUSINESS_CONFIG,
  loadBusinessConfig,
} from '../config/businessConfig';
import {BusinessConfig} from '../types';
import {useSiteData} from './SiteDataContext';

interface BusinessConfigContextValue {
  config: BusinessConfig;
  updateConfig: (next: BusinessConfig) => void;
  resetConfig: () => void;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
}

const BusinessConfigContext = createContext<BusinessConfigContextValue | null>(null);

export function BusinessConfigProvider({children}: {children: React.ReactNode}) {
  const {businessFromFirestore} = useSiteData();
  const [localConfig, setLocalConfig] = useState<BusinessConfig>(() => loadBusinessConfig());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const config = businessFromFirestore ?? localConfig;

  const updateConfig = (next: BusinessConfig) => {
    setLocalConfig(next);
    try {
      window.localStorage.setItem(BUSINESS_CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const resetConfig = () => {
    setLocalConfig(DEFAULT_BUSINESS_CONFIG);
    try {
      window.localStorage.removeItem(BUSINESS_CONFIG_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <BusinessConfigContext.Provider
      value={{
        config,
        updateConfig,
        resetConfig,
        isSettingsOpen,
        openSettings: () => setIsSettingsOpen(true),
        closeSettings: () => setIsSettingsOpen(false),
      }}
    >
      {children}
    </BusinessConfigContext.Provider>
  );
}

export function useBusinessConfig() {
  const ctx = useContext(BusinessConfigContext);
  if (!ctx) {
    throw new Error('useBusinessConfig must be used within BusinessConfigProvider');
  }
  return ctx;
}
