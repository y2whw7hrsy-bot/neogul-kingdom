// 출시 전에 바꿀 앱 정보는 여기 한 곳에서 고쳐요.
export const APP = {
  name: '너굴 왕국',
  version: '1.0.0',
  copyright: '© 2026 너굴 왕국. All rights reserved.',
  developer: '너굴 왕국 운영팀',        // 개발자·상호 이름
  contactEmail: 'contact@example.com',   // 문의 이메일
  termsUrl: '',                          // 웹에 올린 이용약관 주소 (비워 두면 게임 안 글을 보여 줘요)
  privacyUrl: '',                        // 웹에 올린 개인정보처리방침 주소
  effectiveDate: '2026년 00월 00일',      // 약관 시행일
};

// 게임에 함께 담는 외부 라이브러리. 새로 넣으면 여기에 이름·라이선스를 추가해요.
// 지금은 빌드 도구·외부 자바스크립트 라이브러리 없이 순수 HTML·CSS·JavaScript 로만 만들었어요.
export const LIBRARIES = []; // 예: { name: '@capacitor/core', license: 'MIT', copyright: '…', url: '…' }
