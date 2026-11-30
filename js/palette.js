// 고정 팔레트 v5 (27색) — v2의 채도 낮은 크림·세이지·원목 톤 + 디오라마용 흙·불빛·유리 색을 같은 톤으로 낮춤.
// 모든 그래픽과 UI는 이 색만 사용합니다. CSS 변수(css/style.css :root)도 같은 값이에요.
export const PAL = {
  ink:      '#3b2c25', // 짙은 고동 1px 외곽선
  bark:     '#5e4637', // 진한 원목 / 그늘
  wood:     '#8b6b52', // 원목 판자·울타리
  tan:      '#b8977a', // 밝은 원목 결
  straw:    '#dcc59f', // 짚 / 모래
  cream:    '#efe6d4', // 종이 / 회벽
  fur:      '#fbf7ee', // 너구리 흰 털 / 흰 꽃 / 연기
  furShade: '#ddd3c2', // 털 그림자 / 밝은 돌
  stone:    '#9b8b7d', // 돌벽돌 / 너구리 눈가 무늬
  moss:     '#66744f', // 짙은 초록 (그늘·풀결)
  olive:    '#8e9b6e', // 잔디 기본
  sprout:   '#adb88b', // 밝은 연두 (하이라이트)
  mint:     '#c5cf9f', // 나뭇잎·풀의 가장 밝은 빛
  lavender: '#aaa4c8', // 라벤더
  dusk:     '#7e8ea6', // 스모키 블루 / 우물 물
  rose:     '#d3a097', // 연분홍 꽃 / 볼터치 / 러그
  ember:    '#d79c68', // 랜턴 주황빛 / 모닥불
  sage:     '#a7b095', // 바깥 배경 단색
  clay:     '#a87a62', // 흙 단면 (위)
  clayDark: '#7a5646', // 흙 단면 (아래) / 텃밭 이랑
  berry:    '#b8695e', // 사과 / 빨간 버섯
  glow:     '#e6cf94', // 노란 창문 불빛
  glass:    '#c3d3cc', // 온실 유리
  taupe:    '#b9a998', // 크림 털의 부드러운 외곽선
  caramel:  '#c8a07a', // 캐러멜 털 (베이커리)
  mist:     '#c5cedd', // 스모키 블루 털 (캠핑)
  lilac:    '#d6cfe6', // 라일락 털 (캠핑)
  blush:    '#efc4bd', // 볼터치 바깥 / 딸기우유 털
};

export const PAL_INFO = [
  ['ink', '외곽선'], ['bark', '진한 원목'], ['wood', '원목'], ['tan', '밝은 원목'],
  ['straw', '짚'], ['cream', '종이'], ['fur', '흰 털'], ['furShade', '밝은 돌'],
  ['stone', '돌벽돌'], ['moss', '짙은 초록'], ['olive', '잔디'], ['sprout', '연두'],
  ['lavender', '라벤더'], ['dusk', '스모키 블루'], ['rose', '연분홍'], ['ember', '랜턴'],
  ['sage', '배경'], ['clay', '흙 단면'], ['clayDark', '진한 흙'], ['berry', '사과'],
  ['glow', '창문 불빛'], ['glass', '온실 유리'],
];
