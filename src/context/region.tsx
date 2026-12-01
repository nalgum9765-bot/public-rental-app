import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { REGIONS, type Region } from '@/data/notices';

/** 홈·공고 탭이 함께 쓰는 지역 (기기에 기억) */
const KEY = 'home:region';

type RegionContextValue = { region: Region | null; setRegion: (r: Region | null) => void };

const RegionContext = createContext<RegionContextValue | null>(null);

export function RegionProvider({ children }: { children: ReactNode }) {
  const [region, setRegionState] = useState<Region | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((r) => r && (REGIONS as readonly string[]).includes(r) && setRegionState(r as Region))
      .catch(() => {});
  }, []);

  const setRegion = useCallback((r: Region | null) => {
    setRegionState(r);
    AsyncStorage.setItem(KEY, r ?? '').catch(() => {});
  }, []);

  const value = useMemo(() => ({ region, setRegion }), [region, setRegion]);
  return <RegionContext value={value}>{children}</RegionContext>;
}

export function useRegion() {
  const ctx = use(RegionContext);
  if (!ctx) throw new Error('useRegion must be used inside RegionProvider');
  return ctx;
}
