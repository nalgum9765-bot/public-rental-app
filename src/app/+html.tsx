import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/** 웹 전용: 브라우저 탭 제목·설명 (앱에는 영향 없음) */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="ko">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>집줘 – 공공임대 공고 알리미</title>
        <meta name="description" content="LH 공공임대 모집공고만 모아서. 자격진단, 매물 비교, 마감·일정 알림까지." />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
