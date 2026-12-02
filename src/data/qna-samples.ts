/**
 * 공고별 Q&A 화면 확인용 샘플 질문·답변.
 * ⚠️ 실제 이용자 글이 아니에요. 서버를 연결하기 전까지 화면 모양을 보여주기 위한 예시입니다.
 */
import type { HousingType } from '@/data/notices';

export type Answer = { id: string; nickname: string; text: string; createdAt: number; mine?: boolean; sample?: boolean };
export type Question = Answer & { noticeId: string; answers: Answer[] };

const H = 60 * 60 * 1000;

type Seed = { q: string; who: string; ago: number; answers: { a: string; who: string; ago: number }[] };

const COMMON: Seed[] = [
  {
    q: '서류는 공고일 이전에 떼어 둔 것도 되나요?',
    who: '준비중인 청년',
    ago: 30,
    answers: [
      {
        a: '보통 "공고일 이후 발급분"만 인정해요. 저는 미리 뗐다가 다시 발급받았어요. 공고문 제출서류 항목을 꼭 보세요.',
        who: '작년 입주자',
        ago: 26,
      },
    ],
  },
  {
    q: '한 공고에서 여러 단지에 같이 신청할 수 있나요?',
    who: '고민중',
    ago: 52,
    answers: [{ a: '대부분 1곳(1개 주택형)만 신청 가능하고, 중복 신청하면 전부 무효가 될 수 있어요.', who: '정보공유', ago: 50 }],
  },
];

const BY_TYPE: Partial<Record<HousingType, Seed[]>> = {
  행복주택: [
    {
      q: '대학생인데 부모님 소득도 보나요?',
      who: '새내기',
      ago: 8,
      answers: [
        {
          a: '대학생 계층은 본인과 부모 소득을 함께 보는 경우가 많아요. 청년 계층은 본인 소득 위주고요. 공고문의 계층별 기준을 확인하세요.',
          who: '행복주택 2년차',
          ago: 6,
        },
      ],
    },
  ],
  매입임대: [
    {
      q: '집을 직접 보고 신청할 수 있나요?',
      who: '첫 신청',
      ago: 12,
      answers: [{ a: '공고에 따라 주택 공개(사전 방문) 기간이 있어요. 없으면 주소로 주변만 둘러봤어요.', who: '매입임대 입주', ago: 10 }],
    },
  ],
  국민임대: [
    {
      q: '예비입주자 번호가 120번이면 오래 기다려야 하나요?',
      who: '대기중',
      ago: 20,
      answers: [{ a: '단지 규모와 퇴거 속도에 따라 달라요. 큰 단지는 1~2년 안에 연락 오기도 해요.', who: '예비 경험자', ago: 18 }],
    },
  ],
  전세임대: [
    { q: '집은 당첨되고 나서 구하는 건가요?', who: '전세 찾는중', ago: 5, answers: [] },
  ],
};

/** 샘플 공고에 붙일 예시 Q&A (공고 id로 고정 생성) */
export function sampleQuestions(noticeId: string, type: HousingType): Question[] {
  const now = Date.now();
  return [...(BY_TYPE[type] ?? []), ...COMMON].map((s, i) => ({
    id: `s-${noticeId}-${i}`,
    noticeId,
    nickname: s.who,
    text: s.q,
    createdAt: now - s.ago * H,
    sample: true,
    answers: s.answers.map((a, j) => ({
      id: `s-${noticeId}-${i}-${j}`,
      nickname: a.who,
      text: a.a,
      createdAt: now - a.ago * H,
      sample: true,
    })),
  }));
}
