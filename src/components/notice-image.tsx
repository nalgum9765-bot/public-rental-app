import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Type } from '@/constants/theme';
import { noticeImageUrl } from '@/data/api';
import type { Notice } from '@/data/notices';

/**
 * 공고 대표 이미지 (LH 조감도). 이미지가 없거나 못 불러오면 children(건물 그림)이 그대로 보여요.
 * 출처 표시를 항상 함께 넣어요.
 */
export function NoticeImage({
  notice,
  children,
  credit = 'compact',
  onLoaded,
}: {
  notice: Notice;
  children?: ReactNode;
  credit?: 'compact' | 'full' | 'none';
  onLoaded?: (ok: boolean) => void;
}) {
  const uri = noticeImageUrl(notice);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  return (
    <View style={StyleSheet.absoluteFill}>
      {children}
      {uri && state !== 'error' ? (
        <Image
          source={{ uri }}
          style={[StyleSheet.absoluteFill, state !== 'ok' && { opacity: 0 }]}
          contentFit="cover"
          cachePolicy="disk"
          transition={200}
          onLoad={() => {
            setState('ok');
            onLoaded?.(true);
          }}
          onError={() => {
            setState('error');
            onLoaded?.(false);
          }}
          accessibilityLabel={`${notice.title} 조감도`}
        />
      ) : null}
      {state === 'ok' && credit !== 'none' ? (
        <View style={styles.credit} pointerEvents="none">
          <Text style={[Type.tiny, styles.creditText]}>{credit === 'full' ? '이미지: LH 청약플러스' : 'LH'}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
