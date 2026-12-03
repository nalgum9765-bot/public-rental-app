import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BuildingArt } from '@/components/building-art';
import { NoticeImage } from '@/components/notice-image';
import { RoadviewFrame } from '@/components/roadview-frame';
import { Radius, Spacing, Type } from '@/constants/theme';
import { fetchNoticePlace, roadviewUrl, type NoticePlace } from '@/data/api';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { placeQuery } from '@/lib/place-query';

/**
 * 공고 상세 맨 위 그림: LH 조감도 → (없으면) 카카오 로드뷰 → (위치도 못 찾으면) 건물 그림.
 * 카카오에서 찾은 단지 주소도 아래에 한 줄로 보여줘요.
 */
export function NoticeHero({ notice, address }: { notice: Notice; address?: string }) {
  const t = useTheme();
  const [image, setImage] = useState<'loading' | 'ok' | 'none'>('loading');
  const [place, setPlace] = useState<NoticePlace | null>(null);

  useEffect(() => {
    let alive = true;
    // 공고 페이지의 정확한 주소가 있으면 주소로, 없으면 제목의 단지 이름으로 찾아요
    const req = address ? fetchNoticePlace(address, '', 'address') : fetchNoticePlace(placeQuery(notice.title), notice.region);
    req.then((p) => alive && setPlace(p));
    return () => {
      alive = false;
    };
  }, [notice.title, notice.region, address]);

  const rv = image === 'none' && place ? roadviewUrl(place) : null;

  return (
    <View style={{ gap: 6 }}>
      <View style={[styles.box, { borderColor: t.border }]}>
        {rv ? (
          <>
            <RoadviewFrame uri={rv} />
            <View style={styles.credit} pointerEvents="none">
              <Text style={styles.creditText}>로드뷰: 카카오맵 · 실제 단지와 다를 수 있어요</Text>
            </View>
          </>
        ) : (
          <NoticeImage notice={notice} credit="full" onLoaded={(ok) => setImage(ok ? 'ok' : 'none')}>
            <BuildingArt seed={notice.id} type={notice.type} />
          </NoticeImage>
        )}
      </View>
      {place ? (
        <View style={styles.addr}>
          <Ionicons name="location-outline" size={13} color={t.textTertiary} />
          <Text style={[Type.caption, { color: t.textSecondary, flex: 1 }]} numberOfLines={1}>
            {place.address} · {place.name}
            {address ? null : <Text style={{ color: t.textTertiary }}> (추정 위치)</Text>}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    aspectRatio: 16 / 9,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  credit: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(22,22,22,0.55)',
  },
  creditText: { color: '#FFFFFF', fontSize: 10, lineHeight: 13 },
  addr: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: Spacing.xs },
});
