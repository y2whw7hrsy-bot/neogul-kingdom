// 생활 규칙: 매일 퀘스트 · 텃밭 · 낚시 · 보물 상인 · 너구리 마실. Game 에 합쳐서 써요 (this = game).
import { GOODS, GOLD_NAME, CROPS, PLOTS, FISH, FISH_DAILY, BUNDLE, MERCHANT, WALK, QUESTS, YARD_AREA, ITEMS } from './data.js?v=28451249e5';

const MIN = 60000;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => [...a].sort(() => Math.random() - 0.5);

export const life = {
  changed() { this.save(); this.emit(); },

  /* ── 물건 ── */
  goodsCount(id) { return this.state.goods[id] || 0; },
  addGood(id, n = 1) {
    const g = this.state.goods;
    g[id] = (g[id] || 0) + n;
    if (g[id] <= 0) delete g[id];
  },
  goodsValue() { return Object.entries(this.state.goods).reduce((s, [id, n]) => s + GOODS[id].price * n, 0); },
  sellGood(id, n = 1) {
    n = Math.min(n, this.goodsCount(id));
    if (n <= 0) return 0;
    const gain = GOODS[id].price * n;
    this.addGood(id, -n);
    this.state.acorns += gain;
    this.toast(`${GOODS[id].name} ${n}개를 팔았어요. 도토리 +${gain}`, 'good');
    this.changed();
    return gain;
  },
  sellAllGoods() {
    const gain = this.goodsValue();
    if (!gain) return 0;
    this.state.goods = {};
    this.state.acorns += gain;
    this.toast(`모두 팔았어요. 도토리 +${gain}`, 'good');
    this.changed();
    return gain;
  },

  /* ── 처음 꾸러미 ── */
  openBundle() {
    if (this.state.starter) return null;
    this.state.starter = true;
    this.state.acorns += BUNDLE.acorns;
    for (const [id, n] of Object.entries(BUNDLE.seeds)) this.state.seeds[id] = this.seedCount(id) + n;
    this.changed();
    return BUNDLE;
  },

  /* ── 매일 퀘스트 (날짜가 바뀌면 새로) ── */
  // 낙엽 뭉치: 서로 멀리 떨어진 자리에, 한 뭉치에 2~3장
  leafPiles(ids) {
    const spots = [];
    for (const s of shuffle(YARD_AREA.leafSpots)) if (spots.every(p => Math.hypot(p[0] - s[0], p[1] - s[1]) > 170)) spots.push(s);
    return ids.map((id, i) => ({ id, type: 'leaf', n: rnd(2, 3), x: spots[i][0], y: spots[i][1] }));
  },
  daily() {
    const st = this.state, date = this.today();
    if (st.daily?.date !== date) {
      const debris = this.leafPiles([0, 1, 2]);
      const [x, y] = pick(YARD_AREA.hideouts);
      st.daily = { date, pets: 0, debris, swept: 0, treasure: { x, y, found: false }, done: {}, claimed: {} };
    }
    st.daily.claimed ||= { ...st.daily.done }; // 예전 저장: 끝낸 퀘스트는 이미 도토리를 받았어요
    if (st.daily.debris.some(p => !p.n)) st.daily.debris = this.leafPiles(st.daily.debris.map(p => p.id)); // 예전 낱장 낙엽은 뭉치로
    return st.daily;
  },
  questProgress(key) {
    const d = this.daily();
    return key === 'pet' ? d.pets : key === 'clean' ? d.swept : d.treasure.found ? 1 : 0;
  },
  checkQuest(key) {
    const d = this.daily(), q = QUESTS[key];
    if (d.done[key] || this.questProgress(key) < q.goal) return;
    d.done[key] = true;
    this.toast(`퀘스트 완료! ${q.name} · 보상을 받아 주세요`, 'good');
  },
  questClaimable(key) { const d = this.daily(); return !!d.done[key] && !d.claimed[key]; },
  claimQuest(key) {
    if (!QUESTS[key] || !this.questClaimable(key)) return false;
    this.daily().claimed[key] = true;
    this.state.acorns += QUESTS[key].reward;
    this.toast(`도토리 +${QUESTS[key].reward}`, 'good');
    this.changed();
    return true;
  },
  petRaccoon() {
    const d = this.daily();
    if (d.pets >= QUESTS.pet.goal) return;
    d.pets++;
    this.checkQuest('pet');
    this.changed();
  },
  sweep(id) {
    const d = this.daily(), i = d.debris.findIndex(p => p.id === id);
    if (i < 0) return;
    d.debris.splice(i, 1);
    d.swept++;
    if (d.swept < QUESTS.clean.goal) this.toast(`깨끗해졌어요 (${d.swept}/${QUESTS.clean.goal})`);
    this.checkQuest('clean');
    this.changed();
  },
  findTreasure() {
    const d = this.daily();
    if (d.treasure.found) return;
    d.treasure.found = true;
    this.checkQuest('treasure');
    this.changed();
  },

  /* ── 텃밭: 심기 → 수확 ── */
  seedCount(crop) { return this.state.seeds[crop] || 0; },
  plant(i, crop) {
    if (i < 0 || i >= PLOTS || !CROPS[crop] || this.state.garden[i] || !this.seedCount(crop)) return;
    if (!--this.state.seeds[crop]) delete this.state.seeds[crop];
    this.state.garden[i] = { crop, readyAt: Date.now() + CROPS[crop].mins * MIN };
    this.changed();
  },
  plotLeft(i) { const p = this.state.garden[i]; return p ? Math.max(0, p.readyAt - Date.now()) : 0; },
  gardenReady() { return this.state.garden.some((p, i) => p && !this.plotLeft(i)); },
  harvest(i) {
    const p = this.state.garden[i];
    if (!p || this.plotLeft(i)) return;
    this.state.garden[i] = null;
    this.addGood(p.crop);
    this.toast(`${GOODS[p.crop].name} 수확! 바구니에 담았어요`, 'good');
    this.changed();
  },

  /* ── 낚시: 하루 FISH_DAILY번 ── */
  fishUsed() { const f = this.state.fishing; return f?.date === this.today() ? f.n : 0; },
  pickFish() {
    const list = Object.entries(FISH);
    let r = Math.random() * list.reduce((s, [, f]) => s + f.weight, 0);
    for (const [id, f] of list) { r -= f.weight; if (r < 0) return id; }
    return list[0][0];
  },
  canFish() { return this.fishUsed() < FISH_DAILY; },
  catchFish(id) { // 낚았을 때만 오늘 횟수가 줄어요
    if (!this.canFish()) return false;
    this.state.fishing = { date: this.today(), n: this.fishUsed() + 1 };
    this.addGood(id);
    this.changed();
    return true;
  },

  /* ── 떠돌이 너구리: 매일 13:00~14:00 에만, 납품은 하루 한 번 ── */
  merchantHere() { return this.merchantCall || new Date().getHours() === MERCHANT.hour; }, // merchantCall: 관리자 테스트
  merchant() {
    const st = this.state, date = this.today();
    if (st.merchant?.date !== date) {
      const rare = Math.random() < MERCHANT.rareChance;
      const crop = pick(Object.keys(CROPS).filter(id => !!CROPS[id].rare === rare));
      st.merchant = { date, crop, n: rare ? 1 : rnd(1, 2), fish: rare ? 0 : 1, done: false };
    }
    return st.merchant;
  },
  fishOwned() { return Object.keys(FISH).reduce((s, id) => s + this.goodsCount(id), 0); },
  merchantPick() { // 납품할 물고기: 값이 싼 것부터
    const m = this.merchant(), fish = [];
    for (const id of Object.keys(FISH).sort((a, b) => GOODS[a].price - GOODS[b].price)) {
      for (let k = 0; k < this.goodsCount(id) && fish.length < m.fish; k++) fish.push(id);
    }
    const ok = this.goodsCount(m.crop) >= m.n && fish.length >= m.fish;
    const rare = !!CROPS[m.crop].rare;
    const pay = (rare ? MERCHANT.rarePay : GOODS[m.crop].price * MERCHANT.cropRate) * m.n + fish.reduce((s, id) => s + GOODS[id].price * MERCHANT.fishRate, 0);
    return { ok, fish, pay, rare };
  },
  deliver() {
    const m = this.merchant(), p = this.merchantPick();
    if (!this.merchantHere()) { this.toast('떠돌이 너구리가 떠났어요. 내일 13:00에 만나요!'); return null; }
    if (m.done || !p.ok) return null;
    this.addGood(m.crop, -m.n);
    for (const id of p.fish) this.addGood(id, -1);
    m.done = true;
    const gold = p.rare || Math.random() < MERCHANT.gold ? 1 : 0;
    this.state.acorns += p.pay;
    this.state.gold += gold;
    this.toast(gold ? `납품 완료! 도토리 +${p.pay}, ${GOLD_NAME} +1` : `납품 완료! 도토리 +${p.pay}`, 'good');
    this.changed();
    return { pay: p.pay, gold };
  },

  /* ── 너구리 마실 ── */
  walkLimit() { return Math.min(WALK.max, Math.max(1, this.state.raccoons.length - 1)); },
  walking(id) { return !!this.state.walk?.ids.includes(id); },
  walkLeft() { return this.state.walk ? Math.max(0, this.state.walk.endsAt - Date.now()) : 0; },
  startWalk(ids, place) {
    const list = [...new Set(ids)].filter(id => this.state.raccoons.includes(id)).slice(0, this.walkLimit()), p = WALK.places[place];
    if (this.state.walk || !list.length || !p) return false;
    this.state.walk = { ids: list, place, minutes: p.minutes, endsAt: Date.now() + p.minutes * MIN };
    this.scene?.syncResidents(this.residents());
    this.changed();
    return true;
  },
  claimWalk() {
    const w = this.state.walk;
    if (!w || this.walkLeft()) return null;
    // 보상은 걸린 시간에 맞춰요 (예전에 보낸 15·30분 마실도 같은 시간의 장소로)
    const t = Object.values(WALK.places).find(p => p.minutes === w.minutes) || WALK.places[w.place], goods = {};
    let acorns = 0, gold = 0;
    for (let k = 0; k < w.ids.length; k++) {
      acorns += rnd(...t.acorns);
      const n = Math.floor(t.junk) + (Math.random() < t.junk % 1 ? 1 : 0);
      for (const id of shuffle(t.loot).slice(0, n)) goods[id] = (goods[id] || 0) + 1;
      if (Math.random() < t.gold) gold++;
    }
    const seeds = {};
    for (let k = t.seeds; k > 0; k--) { const id = pick(t.kinds); seeds[id] = (seeds[id] || 0) + 1; }
    if (Math.random() < t.rare) { const id = pick(Object.keys(CROPS).filter(c => CROPS[c].rare)); seeds[id] = (seeds[id] || 0) + 1; }
    for (const [id, n] of Object.entries(seeds)) this.state.seeds[id] = this.seedCount(id) + n;
    this.state.acorns += acorns;
    this.state.gold += gold;
    for (const [id, n] of Object.entries(goods)) this.addGood(id, n);
    const names = w.ids.map(id => ITEMS[id] && this.displayName(id));
    this.state.walk = null;
    this.scene?.syncResidents(this.residents());
    this.changed();
    return { acorns, gold, goods, seeds, names };
  },
};
