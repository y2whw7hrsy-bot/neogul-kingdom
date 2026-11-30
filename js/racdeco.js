// 너구리 꾸밈 디테일 (2배 해상도 위에 그려요). 얼굴·몸·꼬리 모양과 외곽선은 그대로 두고
// 털 색 위에만 무늬를 얹어요. 새 너구리는 data.js 의 deco 만 골라 적으면 서로 다르게 보여요.
//   belly: 배 털 색      tufts: 털결          pattern: [무늬, 색]   brow: [무늬, 색] (모자가 없을 때 이마)
//   tail: { ring, tip }  paws: 손 색          collar: [끈 색, 장식] waves: [색, …] (아랫배 물결 띠)
//   ears: 귀 끝 색       glints: 주변 반짝임 색
import { PAL } from './palette.js?v=3c6e3f75f5';
import { fromMap } from './pixel.js?v=3c6e3f75f5';

// 작은 무늬 (X = 고른 색)
const STAMPS = {
  dot: ['XX', 'XX'],
  spot: ['.XX.', 'XXXX', '.XX.'],
  heart: ['X.X', 'XXX', '.X.'],
  star: ['.X.', 'XXX', '.X.'],
  flake: ['X.X.X', '.XXX.', 'XX.XX', '.XXX.', 'X.X.X'],
  crumb: ['XX..', '.X..', '...X'],
  ember: ['.X.', '.XX', 'XXX'],
  leaf: ['.XX', 'XXX', 'XX.'],
};
// 목걸이 장식 (색이 정해진 작은 그림)
const CHARMS = {
  leaf: ['.pp.', 'pfpv', '.pv.'],
  bell: ['.gg.', 'gfgg', 'gggg', '.kk.'],
  berry: ['.vv.', 'aaaa', 'agaa', '.aa.'],
  croissant: ['.uu.', 'usgu', 'u..u'],
  acorn: ['.ww.', 'wwww', '.tt.', '..t.'],
  moon: ['.gg', 'gg.', 'gg.', '.gg'],
  flake: ['.d.', 'dfd', '.d.'],
  gem: ['.qq.', 'qfnq', '.nl.', '..l.'],
  mush: ['.aa.', 'afaa', '.cc.', '.cc.'],
  star: ['.g.', 'gfg', 'g.g'],
};
const CX = 26; // 2배 그림에서 좌우 가운데

export function paintDeco(g, base, deco, coat, bare) {
  // 털 색 칸에만 칠해요 (외곽선·모자·소품·앞치마는 건드리지 않게). 얼굴(눈·코·눈가 무늬) 자리는 비워 둬요
  const fur = new Set(coat);
  const onFur = (x, y) => fur.has(base.get(x >> 1, y >> 1));
  const face = (x, y) => ((x + 0.5 - CX) / 13) ** 2 + ((y + 0.5 - 22) / 8.5) ** 2 <= 1;
  const put = (x, y, c) => { if (onFur(x, y) && !face(x, y)) g.set(x, y, c); };
  const stamp = (map, cx, cy, c, free = false) => {
    const w = map[0].length, h = map.length;
    map.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') (free ? (x, y) => onFur(x, y) && g.set(x, y, c) : put)(cx - (w >> 1) + i, cy - (h >> 1) + j, c); }));
  };
  const P = k => PAL[k];

  if (deco.belly && !bare.apron) for (let y = 30; y < 43; y++) for (let x = 15; x < 37; x++) {
    const inside = ((x + 0.5 - CX) / 10) ** 2 + ((y + 0.5 - 37) / 6) ** 2 <= 1;
    const scallop = y < 33 && ((x - CX + 40) % 5 === 0); // 윗선은 몽글몽글
    if (inside && !scallop) put(x, y, P(deco.belly));
  }
  if (deco.waves && !bare.apron) for (let y = 32; y < 44; y++) for (let x = 6; x < 46; x++) {
    const k = Math.floor((y - 32 + Math.sin(x / 3.4) * 2.2) / 3);
    if (k >= 0 && k < deco.waves.length && (x + y) % 7) put(x, y, P(deco.waves[k]));
  }
  if (deco.tufts) for (const [x, y] of [[10, 29], [42, 30], [13, 38], [38, 39], [20, 42], [32, 42]]) {
    const c = P(deco.tufts);
    put(x, y, c); put(x + 1, y + 1, c); put(x + 2, y, c);
  }
  if (deco.pattern) {
    const [shape, color] = deco.pattern;
    for (const [x, y] of [[10, 33], [42, 32], [14, 40], [37, 40], [26, 42], [8, 25], [44, 38]]) stamp(STAMPS[shape], x, y, P(color));
  }
  if (deco.paws) for (let y = 28; y < 36; y++) for (const x0 of [5, 42]) for (let x = x0; x < x0 + 6; x++) if (y > 29 || (x > x0 && x < x0 + 5)) put(x, y, P(deco.paws));
  if (deco.ears) for (const x0 of [11, 37]) for (const [x, y] of [[x0, 6], [x0 + 1, 6], [x0 + 2, 6], [x0 + 1, 5], [x0 + 1, 7]]) { if (onFur(x, y)) g.set(x, y, P(deco.ears)); }
  if (deco.tail) {
    for (let y = 20; y < 40; y++) for (let x = 44; x < 56; x++) {
      if (base.get(x >> 1, y >> 1) === null) continue;
      const edge = base.get(x >> 1, y >> 1) !== base.get((x - 2) >> 1, y >> 1);
      if (deco.tail.tip && x >= 50 && onFur(x, y)) g.set(x, y, P(deco.tail.tip));
      else if (deco.tail.ring && onFur(x, y) && (edge || x === 45)) g.set(x, y, P(deco.tail.ring));
    }
  }
  if (deco.brow && !bare.hat) stamp(STAMPS[deco.brow[0]], CX, 11, P(deco.brow[1]), true);
  if (deco.collar && !bare.neck) { // 목 장식을 하면 원래 목걸이는 숨겨요 (겹쳐 삐져나오지 않게)
    const [band, charm] = deco.collar;
    for (let x = 16; x < 36; x++) {
      const y = 29 + Math.round(2.4 * (1 - ((x + 0.5 - CX) / 10) ** 2));
      if (g.get(x, y) !== null) { g.set(x, y, P(band)); g.set(x, y + 1, P(band)); if (x % 5 === 0) g.set(x, y, P('fur')); }
    }
    const m = fromMap(CHARMS[charm]);
    g.blit(m, CX - (m.w >> 1), 33);
  }
  if (deco.glints) for (const [x, y] of [[5, 14], [50, 12], [3, 40]]) {
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, 2], [0, -2]]) if (g.get(x + dx, y + dy) === null) g.set(x + dx, y + dy, P(dx || dy ? deco.glints : 'fur'));
  }
}
