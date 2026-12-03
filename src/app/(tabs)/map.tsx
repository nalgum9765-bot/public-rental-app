import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FilterSheet } from '@/components/filter-sheet';
import { NoticeMap } from '@/components/notice-map';
import { Chip } from '@/components/ui';
import { Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useRegion } from '@/context/region';
import { useNoticePlaces } from '@/hooks/use-notice-places';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, type NoticeStatus, noticeStatus } from '@/lib/date';

export default function MapScreen() {
  const t = useTheme();
  const { notices: all } = useNotices();
  const { region, setRegion } = useRegion();
  const [status, setStatus] = useState<NoticeStatus | null>('open');
  const [sheetOpen, setSheetOpen] = useState(false);

  // 홈·공고 탭과 같은 지역만 표시
  const notices = useMemo(() => all.filter((n) => !region || n.region === region), [all, region]);
  const filtered = useMemo(() => notices.filter((n) => !status || noticeStatus(n) === status), [notices, status]);
  // 실제 공고는 좌표가 없어서 카카오 장소 검색으로 찾은 위치(추정)를 씀 — 마감 공고는 찾지 않음
  const places = useNoticePlaces(Platform.OS === 'web' ? [] : filtered.filter((n) => noticeStatus(n) !== 'closed'));
  const visible = filtered.map((n) => (places[n.id] ? { ...n, ...places[n.id] } : n));
  const noCoords = visible.filter((n) => n.latitude === undefined).length;

  return (
    <View style={[styles.container, { backgroundColor: t.background }]}>
      {/* 지역을 바꾸면 그 지역으로 지도를 다시 맞춤 */}
      <NoticeMap key={region ?? 'all'} notices={visible} fit={Boolean(region)} />

      <SafeAreaView edges={['top']} style={styles.overlay} pointerEvents="box-none">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip
            label={region ?? '전국'}
            icon="location-outline"
            selected={false}
            onPress={() => setSheetOpen(true)}
            floating
          />
          <Chip label={`전체 ${notices.length}`} selected={!status} onPress={() => setStatus(null)} floating />
          {(['open', 'upcoming', 'closed'] as const).map((s) => (
            <Chip
              key={s}
              label={`${STATUS_LABEL[s]} ${notices.filter((n) => noticeStatus(n) === s).length}`}
              selected={status === s}
              onPress={() => setStatus(s)}
              floating
            />
          ))}
        </ScrollView>
        {Platform.OS === 'web' ? null : (
          <View style={[styles.legend, { backgroundColor: t.card }]}>
            <Text style={[styles.legendText, { color: t.textSecondary }]}>
              {noCoords > 0
                ? `위치 정보가 없는 공고 ${noCoords}건은 목록에서 확인하세요`
                : '핀을 누르면 단지 정보, 말풍선을 누르면 상세 공고로 이동해요'}
            </Text>
          </View>
        )}
      </SafeAreaView>
      <FilterSheet
        regionOnly
        visible={sheetOpen}
        value={{ region, type: null }}
        onClose={() => setSheetOpen(false)}
        onApply={(v) => {
          setRegion(v.region);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, gap: Spacing.sm },
  chips: { gap: 6, paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
  legend: {
    alignSelf: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    opacity: 0.92,
  },
  legendText: { ...Type.caption },
});
