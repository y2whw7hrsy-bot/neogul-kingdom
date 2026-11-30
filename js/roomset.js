// 방 세트: 같은 캡슐의 가구 전부 + 바닥재 + 벽지를 한 방에 놓으면 완성! 캡슐마다 다른 특별 효과가 나요.
import { BOXES, ITEMS } from './data.js?v=28451249e5';
import { PAL } from './palette.js?v=28451249e5';

export const setItems = box => box.items.filter(it => ['furni', 'floor', 'wall'].includes(it.kind));
const inRoom = (room, it) => (it.kind === 'furni' ? room.furni.some(p => p.id === it.id) : room[it.kind] === it.id);

// 이 방에서 가장 많이 모인 세트: { box, have, total, done } (하나도 없으면 null)
export function roomSet(room) {
  let best = null;
  for (const box of BOXES) {
    const items = setItems(box), have = items.filter(it => inRoom(room, it)).length;
    if (have && (!best || have / items.length > best.have / best.total)) best = { box, have, total: items.length, done: have === items.length };
  }
  return best;
}
export const missingNames = (room, box) => setItems(box).filter(it => !inRoom(room, it)).map(it => ITEMS[it.id].name);

/* 효과: shape 모양 도트가 move 방향으로 천천히 움직여요 (fall 내려옴 · rise 올라감 · twinkle 제자리 반짝) */
const SHAPES = {
  star: ['..a..', '..a..', 'aabaa', '..a..', '..a..'],
  heart: ['.a.a.', 'abaaa', 'aaaaa', '.aaa.', '..a..'],
  flake: ['a.a.a', '.aaa.', 'aabaa', '.aaa.', 'a.a.a'],
  leaf: ['...aa', '..aba', '.abaa', 'abaa.', 'aa...'],
  dot: ['.a.', 'aba', '.a.'],
};
const FX = {
  croissant: { shape: 'star', move: 'rise', colors: ['glow', 'straw', 'ember'] },
  strawberry: { shape: 'heart', move: 'rise', colors: ['berry', 'rose', 'berry'] },
  christmas: { shape: 'flake', move: 'fall', colors: ['fur', 'glow', 'rose'] },
  snow: { shape: 'flake', move: 'fall', colors: ['fur', 'glass', 'mist'] },
  aurora: { shape: 'star', move: 'twinkle', colors: ['glass', 'lilac', 'sprout'] },
  mushroom: { shape: 'leaf', move: 'fall', colors: ['sprout', 'ember', 'rose'] },
  campfire: { shape: 'dot', move: 'rise', colors: ['ember', 'glow', 'rose'] },
  galaxy: { shape: 'star', move: 'twinkle', colors: ['lilac', 'glow', 'glass'] },
  firefly: { shape: 'dot', move: 'twinkle', colors: ['glow', 'sprout', 'straw'] },
};
const DEFAULT_FX = { shape: 'star', move: 'twinkle', colors: ['glow', 'straw', 'fur'] };

// ctx 는 방 도트 좌표(W×H)로 맞춰진 상태, t = 초
export function drawSetFx(ctx, box, W, H, t) {
  const fx = FX[box.id] || DEFAULT_FX, rows = SHAPES[fx.shape], n = rows.length, COUNT = 13;
  for (let i = 0; i < COUNT; i++) {
    const seed = (i * 0.618) % 1, sway = Math.sin(t * 0.9 + i * 1.9) * 3;
    let x = ((i * 37) % (W - 8)) + 4, y;
    if (fx.move === 'twinkle') {
      if (Math.sin(t * 2.2 + i * 2.4) < 0) continue;
      y = ((i * 23) % (H - 10)) + 5;
    } else {
      const u = (t * (0.07 + seed * 0.05) + seed) % 1;
      y = (fx.move === 'fall' ? u : 1 - u) * (H + 8) - 4;
      x += sway;
    }
    const color = PAL[fx.colors[i % fx.colors.length]], s = i % 3 ? 1 : 0.5; // 큰 것과 작은 것을 섞어요
    const x0 = Math.round(x - n * s / 2), y0 = Math.round(y - n * s / 2);
    const dots = (dx, dy, paint) => rows.forEach((row, j) => [...row].forEach((ch, k) => {
      if (ch === '.') return;
      ctx.fillStyle = paint || (ch === 'b' ? PAL.fur : color);
      ctx.fillRect(x0 + k * s + dx, y0 + j * s + dy, s, s);
    }));
    for (const [dx, dy] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) dots(dx, dy, PAL.fur); // 어떤 벽지에서도 보이게 하얀 테두리
    dots(0, 0);
  }
  // 금빛 테두리 장식 (네 귀퉁이)
  ctx.fillStyle = PAL.ember;
  for (const [cx, cy, dx, dy] of [[1, 1, 1, 1], [W - 1, 1, -1, 1], [1, H - 1, 1, -1], [W - 1, H - 1, -1, -1]]) {
    ctx.fillRect(Math.min(cx, cx + dx * 9), Math.min(cy, cy + dy), 9, 1);
    ctx.fillRect(Math.min(cx, cx + dx), Math.min(cy, cy + dy * 9), 1, 9);
    ctx.fillStyle = PAL.glow; ctx.fillRect(Math.min(cx + dx * 2, cx + dx * 4), Math.min(cy + dy * 2, cy + dy * 4), 2, 2); ctx.fillStyle = PAL.ember;
  }
}
