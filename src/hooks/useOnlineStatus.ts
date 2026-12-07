import {useCallback, useEffect, useRef, useState} from 'react';

export interface OnlineStatusState {
  isOnline: boolean;
  isChecking: boolean;
  checkConnectivity: () => Promise<boolean>;
}

/**
 * Verifies actual network reachability against the app origin using no-store probes
 * so false `navigator.onLine === false` readings (common in WebViews/iframes/VPNs)
 * or captive/stale caches do not trigger incorrect offline states.
 */
export async function probeServerConnectivity(timeoutMs = 3500): Promise<boolean> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return true;
  }

  const pingUrl = async (url: string): Promise<boolean> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      return response.ok || response.status < 500;
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  };

  const ts = Date.now();
  // Primary: dedicated uncached Express health endpoint
  if (await pingUrl(`/api/health?connectivity-check=${ts}`)) {
    return true;
  }
  // Fallback: same-origin static asset with NetworkOnly query flag
  return pingUrl(`/icon.svg?connectivity-check=${ts}`);
}

export function useOnlineStatus(): OnlineStatusState {
  // Default optimistic `true` on initial mount unless verified unreachable,
  // avoiding false offline flash when navigator.onLine briefly lies in WebViews/iframes.
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const isMountedRef = useRef(true);

  const checkConnectivity = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined') return true;
    setIsChecking(true);
    try {
      const reachable = await probeServerConnectivity();
      if (isMountedRef.current) {
        setIsOnline(reachable);
      }
      return reachable;
    } finally {
      if (isMountedRef.current) {
        setIsChecking(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    // Only verify immediately on mount if navigator.onLine reports false
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      void checkConnectivity();
    }

    const handleOnline = () => {
      // Optimistically restore online immediately, then verify cleanly
      setIsOnline(true);
      void checkConnectivity();
    };

    const handleOffline = () => {
      // Never blindly trust `offline` event—verify against origin before showing offline UI
      void checkConnectivity();
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          void checkConnectivity();
        }
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [checkConnectivity]);

  return {
    isOnline,
    isChecking,
    checkConnectivity,
  };
}
