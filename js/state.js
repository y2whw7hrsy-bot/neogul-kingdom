// 세이브 데이터 구조 v3 (시즌 캡슐 · 꾸미기)
import { slotOf, START_ACORNS, STARTERS, ITEMS, YARD_MAX, ROOM_MAX, EXCHANGE, PLOTS, NICK_ADJ, NICK_COLOR, CROPS, GOODS } from './data.js?v=28451249e5';

export function randomNick() {
  const p = a => a[Math.floor(Math.random() * a.length)];
  return `${p(NICK_ADJ)} ${p(NICK_COLOR)} 너구리`;
}

export const SAVE_VERSION = 3;

const emptyRooms = () => Array.from({ length: ROOM_MAX }, (_, i) => ({ rid: i ? null : STARTERS[0].id, furni: [], floor: null, wall: null }));

// 없어진 아이템(꿀단지 캡슐, 예전 공통 가구·옛 도트 꾸미기)의 상점값
const OLD_RARE_FURNI = ['bed', 'shelf', 'lamp', 'window', 'clock'];
function oldValue(id) {
  if (id === 'huni') return EXCHANGE.legend;
  const old = id.match(/^(?:honey|croissant|strawberry|christmas|campfire|galaxy|firefly)-(normal|rare|epic)-\d+$/);
  if (old) return EXCHANGE[old[1]];
  const f = id.match(/^\w+-furni-(\w+)$/);
  if (f) return EXCHANGE[OLD_RARE_FURNI.includes(f[1]) ? 'rare' : 'normal'];
  return /^honey-(floor|wall)$/.test(id) ? EXCHANGE.epic : 0;
}

export function newState() {
  return {
    v: SAVE_VERSION,
    createdAt: Date.now(),
    acorns: START_ACORNS,        // 도토리: 뽑기 재화
    pinecones: 0,                // 솔방울: 지금은 쓰지 않음
    raccoons: STARTERS.map(s => s.id), // 모은 너구리 (수 제한 없음)
    yard: STARTERS.map(s => s.id),     // 마당에 내보낸 너구리 (최대 6마리)
    profile: { nick: randomNick(), changedAt: null }, // 플레이어 닉네임 (changedAt: 마지막 변경 시각)
    counts: Object.fromEntries(STARTERS.map(s => [s.id, 1])), // 보유 아이템 id → 수량 (중복은 x2, x3로 쌓임 · 너구리 포함)
    equip: {},                   // 너구리 id → { acc, fx, bg }
    nicknames: {},               // 너구리 id → 사용자가 지은 별명
    pity: {},                    // 캡슐 id → 전설 이후 뽑은 횟수
    decos: [],
    coupons: [],                 // 이미 사용한 쿠폰 코드
    legendTickets: 0,            // 전설 확정 뽑기권
    goldTickets: {},             // 황금 상점의 복각 전설 확정 티켓: 캡슐 id → 장수
    rooms: emptyRooms(),          // 너구리 방 10개: { rid: 너구리 id|null, furni: [{ id, x, y }], floor, wall }
    gold: 0,                     // 황금 도토리
    goods: {},                   // 낚시·텃밭·산책에서 얻은 물건 id → 개수
    seeds: {},                   // 씨앗: 작물 id → 개수 (산책에서 얻음)
    garden: Array(PLOTS).fill(null), // 텃밭 칸: { crop, readyAt, watered }
    starter: false,              // 처음 꾸러미를 열었는지
    fishing: null,               // 오늘 낚시한 횟수: { date, n }
    daily: null,                 // 매일 퀘스트 (날짜가 바뀌면 새로)
    merchant: null,              // 오늘의 상인 요청
    walk: null,                  // 마실 중: { ids, place, minutes, endsAt }
    seasonOverride: null,        // null = 자동, 0/1 = 시즌 강제 (테스트)
    pulls: 0, bestCombo: 0, bestApple: 0,
    tutorial: false,             // 첫 안내를 마쳤는지
    guide: {},                   // 처음 열 때 나오는 안내 중 본 것: { attend, quest, garden, well, sign }
    freePull: false,             // 안내의 무료 뽑기를 받았는지
    attend: { last: null, stamps: 0, week: null }, // 출석: 마지막 날짜, 이번 주 도장 수, 주 시작(월요일) 날짜
  };
}

export function migrate(s) {
  if (!s || typeof s !== 'object' || s.v !== SAVE_VERSION) return null; // 이전 구조 세이브는 새로 시작
  const out = { ...newState(), ...s };
  // v3 초기 세이브: items{id:true} → counts{id:1}, 너구리도 수량 1로
  if (!s.counts) {
    out.counts = {};
    for (const id of Object.keys(s.items || {})) out.counts[id] = 1;
    for (const id of out.raccoons) out.counts[id] = 1;
  }
  delete out.items;
  // 예전의 긴 안내를 이미 마친 사람에게는 기능별 안내를 다시 보이지 않아요
  if (!s.guide && s.tutorial) out.guide = { attend: true, quest: true, garden: true, well: true, sign: true };
  if (!('starter' in s)) out.starter = true; // 꾸러미는 처음 시작하는 사람에게만
  if (!s.yard) out.yard = out.raccoons.slice(0, YARD_MAX);
  if (!s.profile) out.profile = { nick: randomNick(), changedAt: null };
  // 예전 에픽 가구(벽난로·피아노)는 바닥재·벽지로 바꿔 드림
  for (const [id, n] of Object.entries(out.counts || {})) {
    const m = id.match(/^(\w+)-furni-(fireplace|piano)$/);
    if (!m) continue;
    const to = `${m[1]}-${m[2] === 'fireplace' ? 'floor' : 'wall'}`;
    out.counts[to] = (out.counts[to] || 0) + n;
  }
  // 없어진 캡슐 아이템은 도토리로 바꿔 드림 (한 번만: 바로 아래에서 목록에서 빠져요)
  for (const [id, n] of Object.entries(out.counts || {})) if (!ITEMS[id]) out.acorns += oldValue(id) * n;
  // 지금은 없는 너구리·아이템(예: 예전 시작 너구리)은 저장에서 빼기
  out.raccoons = out.raccoons.filter(id => ITEMS[id]);
  out.yard = out.yard.filter(id => ITEMS[id]);
  if (!out.yard.length) out.yard = out.raccoons.slice(0, 1);
  for (const key of ['counts', 'equip', 'nicknames']) out[key] = Object.fromEntries(Object.entries(out[key] || {}).filter(([id]) => ITEMS[id]));
  // 입고 있던 것 중 없어진 아이템은 벗기기 (남아 있으면 꾸미기 창이 그려지지 않아요)
  out.equip = Object.fromEntries(Object.entries(out.equip).map(([id, eq]) => [id, Object.fromEntries(Object.entries(eq || {}).map(([k, v]) => [k, ITEMS[v] ? v : null]))]));
  // 예전에는 목 장식도 머리 자리에 있었어요 → 목 자리로 옮기기
  for (const eq of Object.values(out.equip)) if (eq.acc && slotOf(ITEMS[eq.acc]) === 'neck') { eq.neck = eq.acc; eq.acc = null; }
  out.garden = Array.from({ length: PLOTS }, (_, i) => (CROPS[out.garden?.[i]?.crop] ? out.garden[i] : null));
  // 지금은 없는 작물·물건은 저장에서 빼기
  out.seeds = Object.fromEntries(Object.entries(out.seeds || {}).filter(([id]) => CROPS[id]));
  out.goods = Object.fromEntries(Object.entries(out.goods || {}).filter(([id]) => GOODS[id]));
  if (out.walk) { out.walk.ids = out.walk.ids.filter(id => ITEMS[id]); if (!out.walk.ids.length) out.walk = null; }
  out.rooms = Array.from({ length: Math.max(ROOM_MAX, out.rooms.length) }, (_, i) => out.rooms[i] || { rid: null, furni: [] }).slice(0, ROOM_MAX).map(r => ({ rid: ITEMS[r.rid] ? r.rid : null, furni: (r.furni || []).filter(p => ITEMS[p.id]), floor: ITEMS[r.floor] ? r.floor : null, wall: ITEMS[r.wall] ? r.wall : null }));
  return out;
}
