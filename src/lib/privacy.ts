/**
 * 커뮤니티 글에서 개인정보로 보이는 부분을 가려요.
 * 전화번호·주민등록번호·이메일·계좌번호처럼 생긴 숫자를 '***'로 바꿉니다.
 */
const PATTERNS: RegExp[] = [
  /\d{6}\s*-\s*[1-4]\d{6}/g, // 주민등록번호
  /01[016789][\s.-]?\d{3,4}[\s.-]?\d{4}/g, // 휴대폰
  /0\d{1,2}[\s.-]\d{3,4}[\s.-]\d{4}/g, // 일반 전화
  /[\w.+-]+@[\w-]+\.[\w.]+/g, // 이메일
  /\d{2,6}-\d{2,6}-\d{2,8}(-\d{1,4})?/g, // 계좌번호
];

export function maskPersonal(text: string): { text: string; masked: boolean } {
  let out = text;
  for (const p of PATTERNS) out = out.replace(p, '***');
  return { text: out, masked: out !== text };
}
