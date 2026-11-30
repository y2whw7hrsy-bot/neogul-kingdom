// 게임 데이터 — 한 시즌(50일)에 뽑기 기계 6대, 기계당 16종. 지나간 캡슐은 황금 상점 복각으로만.

// 밸런스·구성품 조정은 이 파일에서.

/* ── 재화 ── */
export const CUR = {
  acorn:    { name: '도토리', icon: 'acorn' },     // 뽑기 재화 (출석·퀘스트·교환 등으로 획득)
};
export const START_ACORNS = 0; // 처음 도토리는 마당 꾸러미에서 받아요
export const ROOM_MAX = 10; // 너구리 방 10개 (방마다 한 마리)
export const PULL_OPTIONS = [
  { n: 1, cost: 100 },
  { n: 6, cost: 600 },
  { n: 15, cost: 1300 },
];
export const PITY = 999; // 캡슐별 999번째 뽑기는 전설 확정

/* ── 등급 ── */
export const RARITY = {
  normal: { name: '노멀', color: 'sprout', letter: 'p' },
  rare:   { name: '레어', color: 'dusk', letter: 'd' },
  epic:   { name: '에픽', color: 'lavender', letter: 'l' },
  legend: { name: '전설', color: 'glow', letter: 'g' },
};
export const RARITY_ORDER = ['normal', 'rare', 'epic', 'legend'];
// 등급 전체의 비율(합계로 나눠 확률 계산). 같은 등급 안에서는 아이템마다 똑같이 나와요.
export const RARITY_WEIGHT = { normal: 105, rare: 25, epic: 15, legend: 0.3 };
// 에픽에는 바닥재 1종, 벽지 1종 (놓는 대신 방 전체에 적용)
export const SURFACES = [['floor', '바닥재'], ['wall', '벽지']];
// 가방에서 아이템 1개를 도토리로 교환할 때 받는 개수
export const EXCHANGE = { normal: 10, rare: 25, epic: 50, legend: 300 };

// 마당에 내보낼 수 있는 너구리 수 (모으는 수는 제한 없음)
export const YARD_MAX = 6;

// 플레이어 닉네임: 처음에 '형용사 + 색 + 너구리'로 자동 지정, 설정에서 30일에 한 번 변경
export const NICK_ADJ = ['심심한', '졸린', '배고픈', '수줍은', '용감한', '느긋한', '부지런한', '엉뚱한', '다정한', '씩씩한', '새침한', '말랑한', '포근한', '반짝이는', '꼬질꼬질한', '수다스러운', '덤벙대는', '야무진', '느릿느릿한', '해맑은'];
export const NICK_COLOR = ['분홍색', '하늘색', '연두색', '보라색', '노란색', '갈색', '회색', '하얀', '주황색', '민트색', '살구색', '남색'];
export const NICK_COOLDOWN_DAYS = 30;
export const NICK_MIN = 2, NICK_MAX = 16;

// 7일 출석 도장판 보상 (도토리)
export const ATTEND_REWARDS = [50, 50, 80, 80, 120, 120, 300];

/* ── 다음 시즌용으로 빼 둔 캡슐 (게임에는 나오지 않아요) ── */
export const ARCHIVED_BOXES = [
  {
    id: 'honey', name: '꿀단지 캡슐', word: '꿀', colors: ['glow', 'ember', 'straw'],
    desc: '뚜껑을 열면 달콤한 꿀이 똑똑 떨어져요.',
    normal: [['fx', 'sparkle'], ['fx', 'crumb'], ['fx', 'firefly'], ['acc', 'bandana'], ['acc', 'flower'], ['bg', 'mat'], ['bg', 'flowers']],
    rare: [['acc', 'bee'], ['acc', 'beanie'], ['acc', 'ribbon'], ['acc', 'headband'], ['acc', 'glasses']],
    epic: [['acc', 'crown'], ['acc', 'leafcrown'], ['bg', 'starfield'], ['bg', 'cloud'], ['fx', 'orbit']],
    legend: { id: 'huni', name: '꿀단지 너구리', nickHint: '허니', coat: 'honey', ear: 'caramel', hat: 'bee', held: 'honeypot', mark: 'blush', desc: '꿀빛 털에서 달콤한 냄새가 솔솔 나요.' },
  },
];

/* ── 황금 상점: days일마다 지나간 캡슐 1종을 차례로 진열 (끝나면 처음부터). 진열 순서 = PAST_BOXES → 끝난 시즌 순 ── */
export const GOLD_SHOP = {
  price: 100,                         // 복각 전설 확정 티켓 값 (황금 도토리)
  days: 30,
  epoch: Date.UTC(2026, 10, 28, 15),  // 첫 진열 시작: 2026-11-29 0시(한국 시간)
};

/* ── 공지사항: 새 소식은 맨 위에 추가 ── */
export const NOTICES = [
  { date: '2026.11.29', title: '첫 번째 시즌, 캡슐 6개', body: '크루아상, 딸기, 크리스마스, 눈꽃, 오로라, 버섯 캡슐이 50일 동안 열려요. 지나간 캡슐은 황금 상점에서 다시 만나요. 친구들 털에도 새 무늬가 생겼어요.' },
  { date: '2026.11.29', title: '크리스마스 캡슐이 도착했어요', body: '낚시, 텃밭, 떠돌이 너구리, 너구리 마실, 오늘의 퀘스트가 새로 열렸어요.' },
  { date: '2026.11.29', title: '벽지와 바닥재가 생겼어요', body: '방 분위기를 통째로 바꿔 보세요. 마당도 새 모습으로 단장했고, 설정은 메뉴 안으로 옮겼어요.' },
  { date: '2026.11.29', title: '도토리가 넉넉해졌어요', body: '출석, 상점에서 받는 도토리가 크게 늘었어요.' },
  { date: '2026.11.29', title: '너구리 방과 상점이 열렸어요', body: '방을 만들어 가구로 꾸며 보세요. 상점의 너구리 영감이 아이템을 도토리로 바꿔 드려요.' },
  { date: '2026.11.28', title: '마당 메뉴가 생겼어요', body: '메뉴에서 너구리 도감, 공지사항, 쿠폰을 만날 수 있어요.' },
  { date: '2026.11.28', title: '더 읽기 편해졌어요', body: '글씨체를 바꾸고, 캡슐 아이템은 그림만 보이도록 다듬었어요.' },
];

/* ── 쿠폰: 코드(대문자) → 선물(acorns: 도토리, legend: 전설 확정 뽑기권). 한 사람이 코드당 한 번만 사용 ── */
export const COUPONS = {
  WELCOME: { acorns: 3000 },
  ILOVEU: { legend: 1 },
  NAYEON: { acorns: 30000 },
};

/* ── 꾸미기 종류 ── */
export const KIND_NAME = { neck: '악세서리', acc: '악세서리', fx: '이펙트', bg: '발판', furni: '가구', floor: '바닥재', wall: '벽지', raccoon: '너구리' };
export const SLOTS = ['acc', 'neck', 'fx', 'bg'];
// 악세서리는 두 자리: 머리(acc)와 목(neck). 목에 두르는 것은 여기 적어요 (둘을 함께 착용)
export const NECK_ARTS = ['scarf', 'bell', 'bakescarf', 'plaidscarf', 'cometbow', 'flowerlei', 'mittens', 'gemchoker', 'leafcape'];
export const slotOf = it => (it.kind === 'acc' && NECK_ARTS.includes(it.art) ? 'neck' : it.kind);
export const NO_EQUIP = Object.fromEntries(SLOTS.map(k => [k, null]));
export const FX_TYPES = {
  sparkle: '반짝이', petal: '꽃잎', note: '음표', heart: '하트', star: '별가루',
  bubble: '비눗방울', leaf: '나뭇잎', crumb: '부스러기', firefly: '반딧불', orbit: '궤도 별빛',
};
export const ACC_TYPES = {
  bandana: '반다나', ribbon: '리본', beret: '베레모', beanie: '비니', flower: '꽃핀',
  glasses: '동그란 안경', headband: '머리띠', crown: '왕관', chef: '요리사 모자',
  moon: '달빛 수면모자', leafcrown: '잎사귀 화관', starpin: '별 핀', bee: '꿀벌 더듬이',
};
export const BG_TYPES = {
  mat: '동그란 매트', checker: '체크 러그', flowers: '꽃 둘레', cloud: '구름 방석',
  starfield: '별밤 러그', petals: '꽃잎 연못',
};

/* ── 가구: 크기(도트), 벽에 거는지, at = 방(96×80)에 처음 놓이는 자리. 캡슐마다 식물 1 + 가구 2 ── */
export const FURNI = {
  breadbasket:{ name: '바게트 바구니',  w: 20, h: 18, at: [66, 54], hd: true },
  brickoven:  { name: '벽돌 화덕',      w: 30, h: 26, at: [62, 28], hd: true },
  breadshelf: { name: '빵 진열대',      w: 22, h: 24, at: [40, 22], hd: true },
  berrypot:   { name: '딸기 화분',      w: 16, h: 16, at: [6, 52] },
  cupstool:   { name: '컵케이크 의자',  w: 14, h: 16, at: [62, 58] },
  cakebed:    { name: '생크림 침대',    w: 34, h: 22, at: [60, 36] },
  poinsettia: { name: '포인세티아',     w: 16, h: 18, at: [8, 50] },
  gifts:      { name: '선물 상자 더미', w: 20, h: 18, at: [66, 58] },
  xmastree:   { name: '반짝 트리',      w: 24, h: 32, at: [68, 24] },
  fern:       { name: '고사리 양동이',  w: 18, h: 18, at: [6, 48] },
  logpile:    { name: '장작 더미',      w: 22, h: 15, at: [64, 60] },
  tent:       { name: '캠핑 텐트',      w: 30, h: 24, at: [62, 30] },
  terrarium:  { name: '달꽃 유리병',    w: 14, h: 18, at: [8, 50] },
  mobile:     { name: '달 모빌',        w: 22, h: 20, at: [64, 4], wall: true },
  telescope:  { name: '천체 망원경',    w: 20, h: 24, at: [68, 40] },
  cattail:    { name: '부들 항아리',    w: 14, h: 24, at: [6, 42] },
  mushstool:  { name: '버섯 의자',      w: 16, h: 13, at: [60, 62] },
  jarlamp:    { name: '반딧불 병 램프', w: 12, h: 19, at: [78, 48] },
  snowpine:   { name: '눈 덮인 화분', w: 18, h: 24, at: [6, 44] },
  sled:       { name: '나무 썰매',      w: 26, h: 15, at: [62, 60] },
  igloo:      { name: '이글루 집',      w: 32, h: 22, at: [60, 36] },
  crystalpot: { name: '수정 화분',      w: 18, h: 20, at: [6, 48] },
  glasschair: { name: '유리 의자',      w: 16, h: 22, at: [62, 52] },
  lyre:       { name: '빛 하프',        w: 20, h: 28, at: [68, 30] },
  mushpot:    { name: '버섯 화분',      w: 18, h: 19, at: [6, 48] },
  mushtable:  { name: '버섯 탁자',      w: 24, h: 17, at: [62, 58] },
  mushhouse:  { name: '버섯 집',        w: 28, h: 30, at: [62, 28] },
};

/* ── 상점 주인 (모으는 너구리가 아니에요) ── */
export const NPCS = {
  elder: { coat: 'elder', ear: 'wood', elder: true },
  merchant: { coat: 'cream', ear: 'tan', hdHat: 'bucket' },
};

/* ── 기본 너구리 (처음부터 마당에) ── */
export const STARTERS = [
  { id: 'mongsil', kind: 'raccoon', name: '너구리', nickHint: '난냉이', rarity: 'normal', ear: 'stone', deco: { belly: 'fur', tufts: 'furShade', ears: 'blush', collar: ['sprout', 'leaf'] }, desc: '처음부터 마당을 지켜 온 든든한 친구예요.' },
  { id: 'bori', kind: 'raccoon', name: '너구리', nickHint: '보리', rarity: 'normal', coat: 'gray', ear: 'bark', deco: { belly: 'furShade', tufts: 'stone', brow: ['star', 'furShade'], tail: { ring: 'furShade' }, collar: ['ember', 'bell'] }, desc: '회색 털이 포근한 느긋한 친구예요.' },
];

/* ── 시즌 & 캡슐 ── */
/* 한 시즌 = 50일, 캡슐 6개. 지난 시즌 캡슐은 다시 뽑기에 나오지 않고 황금 상점 복각으로만 나와요.
   새 시즌은 SEASONS 맨 뒤에 새 캡슐 6개의 id 를 추가해요 (앞 시즌이 끝나기 전에).
   다음 시즌이 아직 없으면 마지막 시즌이 계속 열려 있어요. */
export const SEASON_DAYS = 50;
export const SEASON_EPOCH = Date.UTC(2026, 10, 23); // 1번 시즌 시작
export const SEASONS = [
  { id: 's1', no: 1, boxIds: ['croissant', 'strawberry', 'christmas', 'snowy', 'aurora', 'mushroom'] },
];
// 시즌에 속하지 않고 이미 지나간 캡슐 (황금 상점 복각으로만)
export const PAST_BOXES = ['campfire'];
// 다음 시즌에 넣으려고 아껴 둔 캡슐 (아직 어디에도 나오지 않아요). 시즌을 만들 때 4개를 더해 SEASONS 로 옮겨요
export const NEXT_BOXES = ['galaxy', 'firefly'];

// 캡슐마다 같은 구성 16종 — 노멀 6(악세서리 1·이펙트 2·발판 1·가구 2) / 레어 4(악세서리 3·가구 1)
// / 에픽 5(악세서리·이펙트·발판·바닥재·벽지) / 전설 1(너구리). 그림은 캡슐끼리 모양·색이 겹치지 않게 따로 그려요.
// 항목: [종류, 그림 이름, 이름] (가구 이름은 FURNI 표)
export const BOXES = [
  {
    id: 'croissant', name: '크루아상 캡슐', word: '크루아상', colors: ['straw', 'tan', 'ember'], floorArt: true, wallArt: true,
    desc: '바삭한 버터 향이 솔솔 나요.',
    normal: [['acc', 'kerchief', '제빵 두건'], ['fx', 'crumbs', '빵 부스러기'], ['fx', 'butter', '버터 조각'], ['bg', 'board', '빵 도마'], ['furni', 'breadbasket'], ['furni', 'breadshelf']],
    rare: [['acc', 'crpin', '크루아상 핀'], ['acc', 'straw', '밀짚모자'], ['acc', 'bakescarf', '빵집 스카프'], ['furni', 'brickoven']],
    epic: [['acc', 'toque', '파티시에 모자'], ['fx', 'steam', '갓 구운 김'], ['bg', 'donut', '도넛 방석']],
    legend: { id: 'basak', name: '크루아상 너구리', nickHint: '바삭', coat: 'caramel', ear: 'tan', hat: 'chef', hatColor: 'caramel', apron: 'fur', held: 'croissant', deco: { pattern: ['crumb', 'cream'], paws: 'tan', ears: 'cream', tail: { ring: 'cream' }, collar: ['berry', 'croissant'] }, desc: '캐러멜빛 털에 밀가루를 폴폴 묻히고 다니는 제빵사예요.' },
  },
  {
    id: 'strawberry', name: '딸기 케이크 캡슐', word: '딸기', colors: ['rose', 'berry', 'fur'], floorArt: true,
    desc: '생크림과 딸기가 듬뿍 담겼어요.',
    normal: [['acc', 'berrypin', '딸기 핀'], ['fx', 'cream', '크림 하트'], ['fx', 'slice', '딸기 조각'], ['bg', 'berryplate', '딸기 접시'], ['furni', 'berrypot'], ['furni', 'cupstool']],
    rare: [['acc', 'cherry', '체리 장식'], ['acc', 'lace', '레이스 머리띠'], ['acc', 'leafhat', '꼭지 모자'], ['furni', 'cakebed']],
    epic: [['acc', 'cakecrown', '케이크 왕관'], ['fx', 'sprinkle', '스프링클'], ['bg', 'layercake', '케이크 방석']],
    legend: { id: 'sugar', name: '딸기 너구리', nickHint: '슈가', coat: 'berry', ear: 'rose', hat: 'strawberry', apron: 'fur', mark: 'blush', deco: { pattern: ['heart', 'fur'], paws: 'rose', ears: 'fur', tail: { ring: 'fur' }, collar: ['moss', 'berry'] }, desc: '딸기우유 빛 털을 가진 달콤한 파티시에예요.' },
  },
  {
    id: 'christmas', name: '크리스마스 캡슐', word: '크리스마스', colors: ['berry', 'moss', 'glow'], floorArt: true,
    desc: '방울 소리가 딸랑, 겨울 선물이 가득해요.',
    normal: [['acc', 'holly', '호랑가시 핀'], ['fx', 'snow', '눈송이'], ['fx', 'gift', '꼬마 선물'], ['bg', 'snowfield', '눈밭'], ['furni', 'poinsettia'], ['furni', 'gifts']],
    rare: [['acc', 'antler', '순록 뿔'], ['acc', 'scarf', '빨간 목도리'], ['acc', 'bell', '방울 목걸이'], ['furni', 'xmastree']],
    epic: [['acc', 'santa', '산타 모자'], ['fx', 'bauble', '장식볼'], ['bg', 'wreath', '리스 러그']],
    legend: { id: 'noel', name: '크리스마스 너구리', nickHint: '노엘', coat: 'snow', ear: 'berry', hdHat: 'santa', cape: 'berry', held: 'present', mark: 'blush', deco: { belly: 'cream', pattern: ['flake', 'mist'], tail: { ring: 'moss', tip: 'moss' }, collar: ['moss', 'bell'], glints: 'glow' }, desc: '눈 내리는 밤, 선물을 나눠 주러 온 친구예요.' },
  },
  {
    id: 'campfire', name: '모닥불 캡슐', word: '모닥불', colors: ['ember', 'wood', 'moss'],
    desc: '타닥타닥, 장작 타는 소리가 들려요.',
    normal: [['acc', 'marshpin', '마시멜로 핀'], ['fx', 'spark', '타닥 불씨'], ['fx', 'maple', '단풍잎'], ['bg', 'stump', '나무 그루터기'], ['furni', 'fern'], ['furni', 'logpile']],
    rare: [['acc', 'rangerhat', '탐험 모자'], ['acc', 'plaidscarf', '체크 목도리'], ['acc', 'pinepin', '솔방울 핀'], ['furni', 'tent']],
    epic: [['acc', 'twigcrown', '불씨 나뭇가지 관'], ['fx', 'marsh', '구운 마시멜로'], ['bg', 'firering', '모닥불 돌자리']],
    legend: { id: 'modak', name: '모닥불 너구리', nickHint: '모닥', coat: 'ember', ear: 'clay', hat: 'camphat', hatColor: 'olive', held: 'lantern', mark: 'soot', deco: { belly: 'straw', pattern: ['ember', 'glow'], paws: 'wood', ears: 'glow', tail: { tip: 'glow' }, collar: ['moss', 'acorn'] }, desc: '랜턴 하나로 숲을 환하게 밝히는 캠프 대장이에요.' },
  },
  {
    id: 'galaxy', name: '은하수 캡슐', word: '은하수', surface: ['lavender', 'dusk'], colors: ['dusk', 'lavender', 'glow'],
    desc: '밤하늘 한 조각이 담겨 있어요.',
    normal: [['acc', 'starpins', '별무리 핀'], ['fx', 'comet', '별똥별'], ['fx', 'planet', '꼬마 행성'], ['bg', 'mooncushion', '초승달 방석'], ['furni', 'terrarium'], ['furni', 'mobile']],
    rare: [['acc', 'goggles', '별 관측 고글'], ['acc', 'cometbow', '혜성 나비넥타이'], ['acc', 'planetband', '행성 머리띠'], ['furni', 'telescope']],
    epic: [['acc', 'wizard', '별밤 고깔모자'], ['fx', 'crescent', '초승달 빛'], ['bg', 'swirl', '은하 원반']],
    legend: { id: 'luna', name: '별빛 너구리', nickHint: '루나', coat: 'lilac', ear: 'lavender', hat: 'moon', hatColor: 'dusk', cape: 'lavender', mark: 'blush', deco: { belly: 'fur', pattern: ['star', 'glow'], paws: 'lavender', tail: { ring: 'glow' }, collar: ['dusk', 'moon'], glints: 'glow' }, desc: '별빛 망토를 두르고 밤하늘을 지키는 별지기예요.' },
  },
  {
    id: 'firefly', name: '반딧불 캡슐', word: '반딧불', surface: ['moss', 'sprout'], colors: ['sprout', 'glow', 'moss'],
    desc: '열면 작은 불빛들이 둥실 떠올라요.',
    normal: [['acc', 'cloverpin', '네잎클로버 핀'], ['fx', 'glowbug', '꼬마 반딧불'], ['fx', 'dandelion', '민들레 홀씨'], ['bg', 'lilypad', '연잎 자리'], ['furni', 'cattail'], ['furni', 'mushstool']],
    rare: [['acc', 'lotushat', '연잎 모자'], ['acc', 'flowerlei', '들꽃 목걸이'], ['acc', 'dragonfly', '잠자리 핀'], ['furni', 'jarlamp']],
    epic: [['acc', 'glowtiara', '반딧불 화관'], ['fx', 'dew', '아침 이슬'], ['bg', 'mossrock', '이끼 돌방석']],
    legend: { id: 'bandi', name: '반딧불 너구리', nickHint: '반디', coat: 'mist', ear: 'dusk', hat: 'starpin', cape: 'dusk', tailGlow: true, held: 'lantern', deco: { belly: 'glass', pattern: ['dot', 'glow'], paws: 'dusk', ears: 'sprout', tail: { ring: 'sprout' }, collar: ['moss', 'leaf'], glints: 'glow' }, desc: '꼬리 끝이 반짝반짝 빛나는 신비한 친구예요.' },
  },
  {
    id: 'snowy', name: '눈꽃 캡슐', word: '눈꽃', surface: ['mist', 'fur'], colors: ['mist', 'dusk', 'fur'], floorArt: true,
    desc: '뽀득뽀득, 눈 밟는 소리가 나요.',
    normal: [['acc', 'earmuff', '털 귀마개'], ['fx', 'snowman', '꼬마 눈사람'], ['fx', 'icicle', '얼음 조각'], ['bg', 'icefloe', '얼음판'], ['furni', 'snowpine'], ['furni', 'sled']],
    rare: [['acc', 'knitcap', '방울 털모자'], ['acc', 'mittens', '벙어리장갑 목도리'], ['acc', 'crystalpin', '얼음 수정 핀'], ['furni', 'igloo']],
    epic: [['acc', 'icecrown', '얼음 왕관'], ['fx', 'snowbunny', '눈토끼'], ['bg', 'snowmound', '눈 언덕']],
    legend: { id: 'seolgi', name: '눈 너구리', nickHint: '설기', coat: 'frost', ear: 'dusk', hdHat: 'snowhood', cape: 'mist', capeDot: 'fur', mark: 'blush', deco: { belly: 'fur', pattern: ['flake', 'dusk'], paws: 'mist', ears: 'dusk', tail: { ring: 'fur', tip: 'fur' }, collar: ['dusk', 'flake'], glints: 'mist' }, desc: '눈꽃을 모아 폭신한 털을 만든 겨울 친구예요.' },
  },
  {
    id: 'aurora', name: '오로라 캡슐', word: '오로라', surface: ['mint', 'lavender'], colors: ['mint', 'lavender', 'glass'], floorArt: true,
    desc: '초록빛 보랏빛 커튼이 살랑여요.',
    normal: [['acc', 'prismpin', '프리즘 핀'], ['fx', 'lightribbon', '빛 리본'], ['fx', 'prism', '빛 조각'], ['bg', 'aurorapool', '빛 호수'], ['furni', 'crystalpot'], ['furni', 'glasschair']],
    rare: [['acc', 'veil', '빛 베일'], ['acc', 'gemchoker', '보석 목걸이'], ['acc', 'wingpin', '빛 날개 핀'], ['furni', 'lyre']],
    epic: [['acc', 'raybow', '무지개 머리띠'], ['fx', 'halo', '빛 고리'], ['bg', 'gemring', '수정 발판']],
    legend: { id: 'sora', name: '오로라 너구리', nickHint: '새벽', coat: 'aurora', ear: 'mint', hdHat: 'aurorahalo', cape: 'lavender', capeDot: 'mint', mark: 'blush', deco: { waves: ['mint', 'glass', 'lilac', 'blush'], brow: ['star', 'mint'], paws: 'lilac', ears: 'mint', tail: { ring: 'mint', tip: 'blush' }, collar: ['lavender', 'gem'], glints: 'mint' }, desc: '밤하늘의 빛 커튼을 털에 물들인 신비한 친구예요.' },
  },
  {
    id: 'mushroom', name: '버섯 캡슐', word: '버섯', surface: ['straw', 'berry'], colors: ['berry', 'straw', 'moss'], floorArt: true,
    desc: '축축한 이끼 냄새, 버섯이 쏙쏙 돋아요.',
    normal: [['acc', 'mushpin', '꼬마 버섯 핀'], ['fx', 'spores', '포자 방울'], ['fx', 'snail', '꼬마 달팽이'], ['bg', 'capcushion', '버섯 갓 방석'], ['furni', 'mushpot'], ['furni', 'mushtable']],
    rare: [['acc', 'acornhat', '도토리 모자'], ['acc', 'leafcape', '잎사귀 깃'], ['acc', 'ladybug', '무당벌레 핀'], ['furni', 'mushhouse']],
    epic: [['acc', 'mosscrown', '이끼 버섯 관'], ['fx', 'sprite', '숲 정령'], ['bg', 'mossring', '이끼 고리']],
    legend: { id: 'songi', name: '버섯 너구리', nickHint: '송이', coat: 'mush', ear: 'berry', hdHat: 'mushcap', mark: 'blush', deco: { belly: 'fur', pattern: ['spot', 'fur'], paws: 'caramel', tail: { ring: 'berry', tip: 'berry' }, collar: ['moss', 'mush'] }, desc: '커다란 버섯 갓을 쓰고 이끼 숲으로 마실 다녀요.' },
  },
];

for (const box of BOXES) {
  const items = [];
  for (const rarity of ['normal', 'rare', 'epic']) {
    for (const [kind, art, label] of box[rarity]) {
      const base = { id: `${box.id}-${art}`, kind, rarity, box: box.id, name: `${box.word} ${label || FURNI[art].name}` };
      items.push(kind === 'furni' ? { ...base, type: art } : { ...base, art });
    }
  }
  SURFACES.forEach(([kind, label], i) => {
    items.push({
      id: `${box.id}-${kind}`, kind, rarity: 'epic', style: BOXES.indexOf(box), color: (box.surface || box.colors)[i], ...((kind === 'floor' ? box.floorArt : box.wallArt) ? { art: box.id } : {}),
      name: `${box.word} ${label}`, box: box.id,
    });
  });
  items.push({ ...box.legend, kind: 'raccoon', rarity: 'legend', box: box.id });
  box.items = items;
  for (const it of items) it.weight = RARITY_WEIGHT[it.rarity] / items.filter(x => x.rarity === it.rarity).length;
  box.totalWeight = items.reduce((s, it) => s + it.weight, 0);
}
for (const s of SEASONS) s.boxes = s.boxIds.map(id => BOXES.find(b => b.id === id));

export const ITEMS = Object.fromEntries([...STARTERS, ...BOXES.flatMap(b => b.items)].map(it => [it.id, it]));
export const itemChance = it => (it.weight / BOXES.find(b => b.id === it.box).totalWeight) * 100;

/* ── 낚시·텃밭·산책에서 얻는 물건: price = 팔 때 도토리 ── */
export const GOODS = {
  carrot:     { name: '당근', price: 10, group: 'crop' },
  radish:     { name: '무', price: 20, group: 'crop' },
  strawberry: { name: '딸기', price: 35, group: 'crop' },
  corn:       { name: '옥수수', price: 70, group: 'crop' },
  pumpkin:    { name: '호박', price: 130, group: 'crop' },
  goldpumpkin: { name: '황금 호박', price: 400, group: 'crop' },
  minnow:     { name: '피라미', price: 40, group: 'fish' },
  carp:       { name: '붕어', price: 80, group: 'fish' },
  trout:      { name: '무지개 송어', price: 130, group: 'fish' },
  goldfish:   { name: '황금 잉어', price: 200, group: 'fish' },
  pebble:     { name: '반들 조약돌', price: 10, group: 'junk' },
  feather:    { name: '파란 깃털', price: 20, group: 'junk' },
  cone:       { name: '솔방울', price: 15, group: 'junk' },
  button:     { name: '낡은 단추', price: 30, group: 'junk' },
};
export const GOLD_NAME = '황금 도토리';
/* 텃밭: 4칸, 씨앗(산책·첫 꾸러미에서 얻음)이 있어야 심어요. mins = 다 자라는 시간(분), rare = 희귀 작물. 물은 안 줘요 */
export const PLOTS = 4;
// 오래 걸릴수록 비싸요 (처음 당근은 1분이라 바로 수확하는 재미)
// sell = 씨앗을 상점에 팔 때 도토리 (키워서 파는 것보다 훨씬 적어요)
export const CROPS = {
  carrot: { mins: 1, sell: 3 }, radish: { mins: 5, sell: 5 }, strawberry: { mins: 15, sell: 10 },
  corn: { mins: 60, sell: 20 }, pumpkin: { mins: 180, sell: 35 }, goldpumpkin: { mins: 420, sell: 150, rare: true },
};
/* 낚시 4등급(1등급이 가장 귀함): weight = 나올 비율, speed = 물고기가 날뛰는 정도, bar = 초록 막대 길이(짧을수록 어려움), tone = 등급 색 */
export const FISH = {
  minnow:   { grade: 4, tone: 'normal', weight: 55, speed: 0.7, bar: 38, desc: '느긋해서 낚기 쉬워요' },
  carp:     { grade: 3, tone: 'rare',   weight: 28, speed: 0.95, bar: 36, desc: '가끔 휙 움직여요' },
  trout:    { grade: 2, tone: 'epic',   weight: 11, speed: 1.15, bar: 36, desc: '꽤 날쌔요' },
  goldfish: { grade: 1, tone: 'legend', weight: 6,  speed: 1.35, bar: 36, desc: '아주 귀하고 날쌔요' },
};
/* 떠돌이 너구리(상인): 매일 hour시부터 1시간만 마당 수레 옆에 있어요
   일반 요청(작물 + 물고기): 작물은 팔 때의 cropRate배, 물고기는 팔 때의 fishRate배, gold 확률로 황금 도토리 1개
   희귀 요청(rareChance 확률, 희귀 작물 1개): 개당 rarePay + 황금 도토리 1개 확정 */
export const MERCHANT = { hour: 13, cropRate: 2, fishRate: 2, gold: 0.05, rareChance: 0.02, rarePay: 800 };
/* 처음 시작할 때 마당에 놓인 꾸러미 */
export const BUNDLE = { acorns: 1000, seeds: { carrot: 4, radish: 2, strawberry: 1 } };
/* 낚시는 하루에 20번까지 낚을 수 있어요 (놓치거나 나가면 세지 않아요) */
export const FISH_DAILY = 20;
/* 마실: 장소마다 거리(걸리는 시간)가 다르고, 보상은 시간에 비례해요 (너구리 한 마리마다)
   acorns: 도토리 · junk: 주워 오는 물건 평균 개수 · gold: 황금 도토리 확률
   seeds: 마실 1번에 가져오는 씨앗 수, kinds: 나오는 씨앗 · rare: 희귀 씨앗 확률 */
export const WALK = {
  max: 5, // 많이 모을수록 한 번에 더 보낼 수 있어요
  places: {
    forest: { name: '앞숲길', minutes: 10, acorns: [20, 30], junk: 0.5, gold: 0.01, seeds: 1, kinds: ['carrot', 'carrot', 'radish'], rare: 0.01, loot: ['cone', 'cone', 'pebble'] },
    hill: { name: '뒷산', minutes: 30, acorns: [60, 90], junk: 1, gold: 0.025, seeds: 2, kinds: ['carrot', 'radish', 'strawberry'], rare: 0.03, loot: ['cone', 'cone', 'feather', 'button'] },
    creek: { name: '개울가', minutes: 60, acorns: [120, 180], junk: 2, gold: 0.05, seeds: 2, kinds: ['radish', 'strawberry', 'corn', 'pumpkin'], rare: 0.06, loot: ['pebble', 'pebble', 'feather', 'button'] },
    valley: { name: '먼 골짜기', minutes: 180, acorns: [360, 480], junk: 4, gold: 0.12, seeds: 3, kinds: ['corn', 'pumpkin', 'pumpkin'], rare: 0.15, loot: ['feather', 'button', 'button', 'pebble'] },
  },
};
/* 매일 퀘스트 */
export const QUESTS = {
  pet:      { name: '쓰담쓰담', desc: '마당 너구리를 3번 쓰다듬기', goal: 3, reward: 100 },
  clean:    { name: '마당 청소', desc: '낙엽 뭉치 3개 눌러서 치우기', goal: 3, reward: 100 },
  treasure: { name: '보물 찾기', desc: '반짝이는 솔방울 1개 찾기', goal: 1, reward: 150 },
};
/* 마당 위치 (배경 그림 가로 684 기준) */
export const YARD_AREA = {
  upper: { x0: 225, x1: 525, y0: 446, y1: 494 },
  lower: { x0: 70, x1: 500, y0: 672, y1: 795 },
  garden: { x0: 72, x1: 208, y0: 392, y1: 486 },
  well: { x0: 540, x1: 626, y0: 346, y1: 456 }, // 2층 오른쪽, 집 옆
  merchant: { x: 486, y: 760 },   // 마당 오른쪽 아래 구석: 표지판 · 떠돌이 너구리 · 수레
  sign: { x: 538, y: 764 },
  cart: { x: 614, y: 756 },
  bundle: { x: 420, y: 730 },
  leafSpots: [[250, 480], [560, 482], [448, 452], [105, 672], [440, 676], [300, 792], [190, 786]], // 낙엽 뭉치 자리
  hideouts: [[185, 640], [505, 632], [232, 420], [462, 408], [118, 750]], // 우물·덤불·오두막 근처
};

export const STAGES = ['아기', '견습', '장인'];
