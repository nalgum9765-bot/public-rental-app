import { createContext, use, useCallback, useMemo, type ReactNode } from 'react';

import { isSampleNotice, type Notice } from '@/data/notices';
import { sampleQuestions, type Question } from '@/data/qna-samples';
import { usePersisted } from '@/hooks/use-persisted';
import { maskPersonal } from '@/lib/privacy';

/**
 * 공고별 Q&A.
 * 지금은 서버가 없어 내가 쓴 글은 이 기기에만 저장돼요(다른 사람에게 보이지 않음).
 * 서버(Supabase 등)를 붙일 때는 ask/answer/report 와 questionsFor 만 서버 호출로 바꾸면 돼요.
 */
type CommunityValue = {
  nickname: string;
  setNickname: (n: string) => void;
  questionsFor: (notice: Notice) => Question[];
  /** 글을 저장하고, 개인정보를 가렸는지 돌려줌 */
  ask: (noticeId: string, text: string) => { masked: boolean };
  answer: (noticeId: string, questionId: string, text: string) => { masked: boolean };
  report: (id: string) => void;
  remove: (noticeId: string, id: string) => void;
};

const Ctx = createContext<CommunityValue | null>(null);
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function CommunityProvider({ children }: { children: ReactNode }) {
  const [mine, updateMine] = usePersisted<Record<string, Question[]>>('qna:v1', {});
  const [hidden, updateHidden] = usePersisted<string[]>('qna-hidden:v1', []);
  // 샘플 답변에 내가 단 답글 (샘플 질문은 저장 목록에 없으므로 따로)
  const [extra, updateExtra] = usePersisted<Record<string, Question['answers']>>('qna-answers:v1', {});
  const [nickname, updateNickname] = usePersisted<string>('qna-nick:v1', '');

  const questionsFor = useCallback(
    (notice: Notice) => {
      const base = isSampleNotice(notice) ? sampleQuestions(notice.id, notice.type) : [];
      return [...(mine[notice.id] ?? []), ...base]
        .filter((q) => !hidden.includes(q.id))
        .map((q) => ({
          ...q,
          answers: [...q.answers, ...(extra[q.id] ?? [])].filter((a) => !hidden.includes(a.id)),
        }))
        .sort((a, b) => b.createdAt - a.createdAt);
    },
    [mine, hidden, extra],
  );

  const ask = useCallback(
    (noticeId: string, raw: string) => {
      const { text, masked } = maskPersonal(raw.trim());
      const q: Question = {
        id: uid(),
        noticeId,
        nickname: nickname || '익명',
        text,
        createdAt: Date.now(),
        mine: true,
        answers: [],
      };
      updateMine((prev) => ({ ...prev, [noticeId]: [q, ...(prev[noticeId] ?? [])] }));
      return { masked };
    },
    [nickname, updateMine],
  );

  const answer = useCallback(
    (noticeId: string, questionId: string, raw: string) => {
      const { text, masked } = maskPersonal(raw.trim());
      const a = { id: uid(), nickname: nickname || '익명', text, createdAt: Date.now(), mine: true };
      const isMine = (mine[noticeId] ?? []).some((q) => q.id === questionId);
      if (isMine) {
        updateMine((prev) => ({
          ...prev,
          [noticeId]: (prev[noticeId] ?? []).map((q) => (q.id === questionId ? { ...q, answers: [...q.answers, a] } : q)),
        }));
      } else {
        updateExtra((prev) => ({ ...prev, [questionId]: [...(prev[questionId] ?? []), a] }));
      }
      return { masked };
    },
    [mine, nickname, updateMine, updateExtra],
  );

  const remove = useCallback(
    (noticeId: string, id: string) => {
      updateMine((prev) => ({
        ...prev,
        [noticeId]: (prev[noticeId] ?? [])
          .filter((q) => q.id !== id)
          .map((q) => ({ ...q, answers: q.answers.filter((a) => a.id !== id) })),
      }));
      updateExtra((prev) => Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, v.filter((a) => a.id !== id)])));
    },
    [updateMine, updateExtra],
  );

  const value = useMemo<CommunityValue>(
    () => ({
      nickname,
      setNickname: (n) => updateNickname(() => n.trim().slice(0, 12)),
      questionsFor,
      ask,
      answer,
      report: (id) => updateHidden((prev) => (prev.includes(id) ? prev : [...prev, id])),
      remove,
    }),
    [nickname, updateNickname, questionsFor, ask, answer, updateHidden, remove],
  );
  return <Ctx value={value}>{children}</Ctx>;
}

export function useCommunity() {
  const ctx = use(Ctx);
  if (!ctx) throw new Error('useCommunity must be used inside CommunityProvider');
  return ctx;
}
