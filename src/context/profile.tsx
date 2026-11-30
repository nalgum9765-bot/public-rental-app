import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { HousingType } from '@/data/notices';
import { checkEligibility, type EligibilityResult, type Profile } from '@/lib/eligibility';

/** 자격진단 입력값을 기기에만 저장해 두고 목록의 '나에게 맞는 공고' 필터에 사용 */
const STORAGE_KEY = 'profile:v1';

type ProfileContextValue = {
  profile: Profile | null;
  loaded: boolean;
  results: EligibilityResult[] | null;
  /** 신청 가능 또는 추가 확인 필요인 유형 */
  eligibleTypes: HousingType[];
  saveProfile: (p: Profile) => void;
  clearProfile: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setProfile(JSON.parse(raw)))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const saveProfile = useCallback((p: Profile) => {
    setProfile(p);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(p)).catch(() => {});
  }, []);

  const clearProfile = useCallback(() => {
    setProfile(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  const value = useMemo<ProfileContextValue>(() => {
    const results = profile ? checkEligibility(profile) : null;
    return {
      profile,
      loaded,
      results,
      eligibleTypes: results?.filter((r) => r.verdict !== 'ineligible').map((r) => r.type) ?? [],
      saveProfile,
      clearProfile,
    };
  }, [profile, loaded, saveProfile, clearProfile]);

  return <ProfileContext value={value}>{children}</ProfileContext>;
}

export function useProfile() {
  const ctx = use(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
