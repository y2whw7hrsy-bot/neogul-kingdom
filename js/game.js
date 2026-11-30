// 게임 규칙 v3: 시즌(50일)마다 캡슐 6개 → 1·6·12회 뽑기(도토리), 캡슐별 999회 천장,
// 너구리 꾸미기(악세서리·이펙트·배경 장착), 방 꾸미기, 상점, 도토리 수급(출석).
import {
  ITEMS, SEASONS, BOXES, SEASON_EPOCH, SEASON_DAYS, RARITY, PULL_OPTIONS, PITY,
  EXCHANGE, ATTEND_REWARDS, YARD_MAX, NICK_COOLDOWN_DAYS, NICK_MIN, NICK_MAX, COUPONS, SLOTS, NO_EQUIP, KIND_NAME, GOODS, CROPS } from './data.js?v=8660a1c135';
import { newState, migrate } from './state.js?v=8660a1c135';
import { nicknameService } from './nickname.js?v=8660a1c135';
import { clampPos, findSpot, collides } from './room.js?v=8660a1c135';
import { life } from './life.js?v=8660a1c135';
import { goldRules } from './goldshop.js?v=8660a1c135';

// 한국어 조사: j('루나', '이가') → '루나가'
export function j(word, pair) {
  const ch = word.charCodeAt(word.length - 1);
  const has = ch >= 0xac00 && ch <= 0xd7a3 && (ch - 0xac00) % 28 !== 0;
  const rieul = has && (ch - 0xac00) % 28 === 8;
  if (pair === '으로로') return word + (has && !rieul ? '으로' : '로');
  return word + (has ? pair[0] : pair[1]);
}
const pick = a => a[Math.floor(Math.random() * a.length)];
const DAY = 86400000;

export class Game {
  constructor(storage) {
    this.storage = storage;
    this.listeners = new Set();
  }
  on(fn) { this.listeners.add(fn); }
  emit() { for (const f of this.listeners) f(); }
  attach(scene, ui) { this.scene = scene; this.ui = ui; }
  toast(msg, kind) { this.ui?.toast(msg, kind); }

  async load() { this.state = migrate(await this.storage.get('save')) || newState(); }
  async save() { if (this.state) await this.storage.set('save', this.state); }
  async reset() { this.state = null; await this.storage.remove('save'); location.reload(); }

  /* ── 시즌 (50일씩, 지나간 시즌은 돌아오지 않아요) ── */
  season(now = Date.now()) {
    const len = SEASON_DAYS * DAY, k = Math.max(0, Math.floor((now - SEASON_EPOCH) / len));
    const auto = Math.min(k, SEASONS.length - 1);
    const f = null, forced = Number.isInteger(f) && f >= 0 && f < SEASONS.length && f !== auto;
    const idx = forced ? f : auto;
    // open: 다음 시즌이 아직 없어서 끝나는 날 없이 계속 열려 있는 상태
    return { idx, def: SEASONS[idx], endsAt: SEASON_EPOCH + (auto + 1) * len, open: k > auto, forced };
  }

  // 표시 이름: 별명이 있으면 별명 우선
  displayName(id) { const n = this.state.nicknames?.[id]; return n ? n : ITEMS[id].name; }
  setNick(id, name) {
    const v = String(name || '').trim().slice(0, 10);
    if (!this.state.nicknames) this.state.nicknames = {};
    if (v) this.state.nicknames[id] = v; else delete this.state.nicknames[id];
    this.toast(v ? `'${v}', 예쁜 이름이에요!` : '별명을 지웠어요', 'good');
    this.save();
    this.emit();
  }
  count(id) { return this.state.counts[id] || 0; }
  owned(id) { return this.count(id) > 0; }

  /* ── 뽑기 ── */
  canPull(n) { const o = PULL_OPTIONS.find(p => p.n === n); return !!o && this.state.acorns >= o.cost; }
  // free: 첫 안내의 무료 뽑기 (도토리를 쓰지 않고 딱 한 번)
  pull(boxId, n, free = false) {
    if (free && (this.state.freePull || n !== 1)) return null;
    const st = this.state, box = BOXES.find(b => b.id === boxId), opt = PULL_OPTIONS.find(p => p.n === n);
    if (!box || !opt) return null;
    if (!free && st.acorns < opt.cost) { this.toast('도토리가 모자라요. 출석과 퀘스트로 모아 볼까요?'); return null; }
    if (free) st.freePull = true; else st.acorns -= opt.cost;
    const results = [];
    const gift = free ? box.items.find(it => it.kind === 'acc' && it.rarity === 'normal') : null; // 안내의 무료 뽑기: 입혀 볼 악세서리
    for (let i = 0; i < n; i++) results.push(this.drawOne(box, false, gift));
    st.pulls += n;
    this.save();
    this.emit();
    return { box, results };
  }
  // 전설 확정 뽑기권: 고른 기계의 전설 너구리가 꼭 나와요
  pullLegend(boxId) {
    const st = this.state, box = BOXES.find(b => b.id === boxId);
    if (!box || st.legendTickets < 1) return null;
    st.legendTickets--;
    const results = [this.drawOne(box, true)];
    st.pulls++;
    this.save();
    this.emit();
    return { box, results };
  }
  drawOne(box, sure = false, gift = null) {
    const st = this.state;
    const count = (st.pity[box.id] || 0) + 1;
    let item, pityHit = false;
    if (sure || count >= PITY) { item = box.items.find(it => it.rarity === 'legend'); pityHit = count >= PITY; }
    else if (gift) item = gift;
    else {
      let r = Math.random() * box.totalWeight;
      item = box.items[box.items.length - 1];
      for (const it of box.items) { r -= it.weight; if (r < 0) { item = it; break; } }
    }
    st.pity[box.id] = count >= PITY ? 0 : count; // 약속한 횟수를 채웠을 때만 처음으로
    return { ...this.receive(item), pityHit };
  }
  // 아이템 받기: 가방에 쌓고, 새 너구리는 도감·마당에
  receive(item) {
    const st = this.state;
    // 중복도 그대로 가방에 수량으로 쌓임 (x2, x3 …)
    const dup = this.owned(item.id);
    st.counts[item.id] = this.count(item.id) + 1;
    if (!dup && item.kind === 'raccoon') {
      st.raccoons.push(item.id);
      if (st.yard.length < YARD_MAX) {   // 마당에 빈자리가 있으면 바로 내보내기
        st.yard.push(item.id);
        this.scene?.addResident(this.residentRef(item.id), true);
      }
    }
    return { item, dup, pityHit: false, count: st.counts[item.id] };
  }

  /* ── 상점: 아이템 → 도토리 ── */
  // 아이템은 마지막 하나도 바꿀 수 있고, 너구리는 한 마리가 곁에 남아야 해서 여분만
  exchangeable(id) { const it = ITEMS[id]; return Math.max(0, this.count(id) - (it.kind === 'raccoon' ? 1 : 0)); }
  sellable() { return Object.keys(this.state.counts).filter(id => ITEMS[id] && this.exchangeable(id) > 0); }
  spare(id) { return Math.max(0, this.count(id) - 1); } // 하나 남기고 남는 수
  spareTotal() { return this.sellable().reduce((s, id) => s + this.spare(id) * EXCHANGE[ITEMS[id].rarity], 0); }
  exchangeSpares() {
    let gain = 0;
    for (const id of this.sellable()) gain += this.exchange(id, this.spare(id), true);
    if (gain) { this.toast(`겹치는 아이템을 도토리 ${gain}개로 바꿨어요`, 'good'); this.save(); this.emit(); }
    return gain;
  }
  exchange(id, n = 1, quiet = false) {
    const st = this.state, it = ITEMS[id];
    n = Math.min(n, this.exchangeable(id));
    if (n <= 0) return 0;
    st.counts[id] -= n;
    const gain = EXCHANGE[it.rarity] * n;
    st.acorns += gain;
    if (st.counts[id] <= 0) {
      delete st.counts[id];
      for (const eq of Object.values(st.equip)) for (const k of SLOTS) if (eq[k] === id) eq[k] = null; // 다 바꾸면 착용 해제
      for (const room of st.rooms) { // 방에서도 치우기
        room.furni = room.furni.filter(p => p.id !== id);
        for (const k of ['floor', 'wall']) if (room[k] === id) room[k] = null;
      }
    }
    if (!quiet) { this.toast(`도토리 ${gain}개로 바꿨어요`, 'good'); this.save(); this.emit(); }
    return gain;
  }

  // 상점에서 담은 것 한꺼번에 팔기: list = [{ id, n, goods }]
  sellCart(list) {
    let gain = 0, count = 0;
    for (const e of list) {
      if (e.seed) {
        const n = Math.min(e.n, this.seedCount(e.id));
        if (n <= 0) continue;
        if (!(this.state.seeds[e.id] -= n)) delete this.state.seeds[e.id];
        this.state.acorns += CROPS[e.id].sell * n;
        gain += CROPS[e.id].sell * n; count += n;
      } else if (e.goods) {
        const n = Math.min(e.n, this.goodsCount(e.id));
        if (n <= 0) continue;
        this.addGood(e.id, -n);
        this.state.acorns += GOODS[e.id].price * n;
        gain += GOODS[e.id].price * n; count += n;
      } else {
        const n = Math.min(e.n, this.exchangeable(e.id)), got = this.exchange(e.id, n, true);
        if (got) { gain += got; count += n; }
      }
    }
    if (gain) { this.toast(`${count}개를 팔았어요. 도토리 +${gain}`, 'good'); this.save(); this.emit(); }
    return gain;
  }

  /* ── 너구리 방 ── */
  roomOf(rid) { return this.state.rooms.findIndex(r => r.rid === rid); }
  // 방마다 한 마리: 다른 방에 있던 너구리를 데려오면 두 방의 너구리가 자리를 바꿈
  setRoomRaccoon(i, rid) {
    const rooms = this.state.rooms, room = rooms[i];
    if (!room || (rid && !this.state.raccoons.includes(rid))) return;
    const j2 = rid ? this.roomOf(rid) : -1;
    if (j2 >= 0 && j2 !== i) rooms[j2].rid = room.rid;
    room.rid = rid;
    this.save();
    this.emit();
  }
  placeFurni(i, id) {
    const room = this.state.rooms[i], it = ITEMS[id];
    if (!room || it?.kind !== 'furni' || !this.owned(id) || room.furni.some(p => p.id === id)) return;
    const spot = findSpot(room.furni, id);
    if (!spot) { this.toast('놓을 자리가 없어요. 가구를 하나 치워 주세요'); return; }
    room.furni.push({ id, ...spot });
    this.save();
    this.emit();
  }
  moveFurni(i, id, x, y) {
    const p = this.state.rooms[i]?.furni.find(q => q.id === id);
    if (p) Object.assign(p, clampPos(ITEMS[id].type, x, y));
  }
  // 끌어 놓기를 마칠 때: 다른 가구와 겹치면 원래 자리로
  dropFurni(i, id, from) {
    const room = this.state.rooms[i], p = room?.furni.find(q => q.id === id);
    if (!p) return;
    if (collides(room.furni, id, p.x, p.y)) { Object.assign(p, from); this.toast('다른 가구와 겹쳐서 제자리로 돌려놨어요'); }
    this.save();
  }
  // 바닥재·벽지: 누르면 적용, 한 번 더 누르면 해제
  toggleSurface(i, id) {
    const room = this.state.rooms[i], it = ITEMS[id];
    if (!room || !this.owned(id) || !['floor', 'wall'].includes(it?.kind)) return;
    room[it.kind] = room[it.kind] === id ? null : id;
    this.save();
    this.emit();
  }
  removeFurni(i, id) {
    const room = this.state.rooms[i];
    if (!room) return;
    room.furni = room.furni.filter(p => p.id !== id);
    this.save();
    this.emit();
  }

  /* ── 출석 체크 (하루 한 번, 7일 도장판) ── */
  today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  // 이번 주 월요일 날짜 (출석 도장판은 매주 월요일에 새로 시작)
  weekStart() {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  attendState() {
    const st = this.state;
    const a = st.attend || (st.attend = { last: null, stamps: 0, week: null });
    if (a.week !== this.weekStart()) { a.week = this.weekStart(); a.stamps = 0; }
    return a;
  }
  canAttend() { const a = this.attendState(); return a.last !== this.today() && a.stamps < ATTEND_REWARDS.length; }
  attend() {
    const st = this.state;
    if (!this.canAttend()) return 0;
    const a = this.attendState();
    const gain = ATTEND_REWARDS[a.stamps];
    a.stamps++; a.last = this.today();
    st.acorns += gain;
    this.toast(`${a.stamps}번째 도장 콕! 도토리 +${gain}`, 'good');
    this.save();
    this.emit();
    return gain;
  }

  /* ── 쿠폰 ── */
  useCoupon(raw) {
    const st = this.state, code = String(raw || '').replace(/\s+/g, '').toUpperCase();
    if (!code) return { ok: false, msg: '쿠폰 번호를 입력해 주세요' };
    if (!Object.hasOwn(COUPONS, code)) return { ok: false, msg: '없는 쿠폰이에요. 번호를 다시 확인해 주세요' };
    if (st.coupons.includes(code)) return { ok: false, msg: '이미 받은 쿠폰이에요' };
    const { acorns = 0, legend = 0 } = COUPONS[code];
    st.coupons.push(code);
    st.acorns += acorns;
    st.legendTickets += legend;
    this.save();
    this.emit();
    return { ok: true, msg: legend ? '전설 확정 뽑기권 도착! 캡슐에서 써 보세요' : `선물 도착! 도토리 ${acorns}개를 받았어요` };
  }

  /* ── 마당 너구리 & 꾸미기 ── */
  saveEquip(rid, draft, quiet = false) {
    const eq = this.state.equip[rid] || (this.state.equip[rid] = { ...NO_EQUIP });
    for (const k of SLOTS) eq[k] = draft[k] && this.owned(draft[k]) ? draft[k] : null;
    const e = this.scene?.entOf(rid);
    if (e) { this.scene.react(e, 'happy', 1.8); this.scene.burst(e.x, e.y - 14, 'sparkle', 5); }
    if (!quiet) this.toast('새 모습이 잘 어울려요!', 'good');
    this.save();
    this.emit();
  }
  residentRef(id) {
    let h = 0;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    if (!this.state.equip[id]) this.state.equip[id] = { ...NO_EQUIP };
    return { id, sid: id, stage: 1, branch: null, equip: this.state.equip[id], variant: { stripes: 2 + (h % 3), tipDark: !!(h & 8), freckle: !!(h & 16), tuft: !!(h & 32) } };
  }
  residents() { return this.state.yard.filter(id => !this.walking(id)).map(id => this.residentRef(id)); }
  inYard(id) { return this.state.yard.includes(id); }
  toggleYard(id) {
    const st = this.state;
    if (this.inYard(id)) {
      if (st.yard.length <= 1) { this.toast('마당에 한 마리는 남아 있어야 해요'); return; }
      st.yard = st.yard.filter(x => x !== id);
      this.toast(`${j(this.displayName(id), '이가')} 쉬러 들어갔어요`);
    } else {
      if (st.yard.length >= YARD_MAX) { this.toast(`마당이 꽉 찼어요 (${YARD_MAX}마리)`); return; }
      st.yard.push(id);
      this.toast(`${j(this.displayName(id), '이가')} 놀러 나왔어요`, 'good');
    }
    this.scene.syncResidents(this.residents());
    this.save();
    this.emit();
  }

  /* ── 플레이어 닉네임 (30일에 한 번 변경, 중복 불가는 서버 연결 시) ── */
  nickWaitDays() {
    const t = this.state.profile?.changedAt;
    if (!t) return 0;
    return Math.max(0, Math.ceil((t + NICK_COOLDOWN_DAYS * 86400000 - Date.now()) / 86400000));
  }
  async changeNick(raw) {
    const st = this.state, nick = String(raw || '').trim().replace(/\s+/g, ' ');
    if (nick.length < NICK_MIN || nick.length > NICK_MAX) return `닉네임은 ${NICK_MIN}~${NICK_MAX}글자로 지어 주세요`;
    if (nick === st.profile.nick) return '지금 쓰는 닉네임이에요';
    if (this.nickWaitDays() > 0) return `${this.nickWaitDays()}일 뒤에 다시 바꿀 수 있어요`;
    if (!(await nicknameService.isAvailable(nick))) return '이미 누가 쓰고 있는 닉네임이에요';
    await nicknameService.claim(nick, st.profile.nick);
    st.profile = { nick, changedAt: Date.now() };
    this.toast(`닉네임을 '${nick}'${j(nick, '으로로').slice(nick.length)} 바꿨어요`, 'good');
    this.save();
    this.emit();
    return null;
  }
  equipItem(rid, slot, itemId) {
    const eq = this.state.equip[rid] || (this.state.equip[rid] = { ...NO_EQUIP });
    eq[slot] = itemId;
    const e = this.scene?.entOf(rid);
    if (e) { this.scene.react(e, 'happy', 1.6); this.scene.burst(e.x, e.y - 14, 'sparkle', 4); }
    this.toast(itemId ? `${this.displayName(rid)}에게 ${j(ITEMS[itemId].name, '을를')} ${slot === 'acc' ? '씌웠어요' : '달아 줬어요'}` : `${j(KIND_NAME[slot], '을를')} 뺐어요`);
    this.emit();
  }

  tapRaccoon(e) { // 쓰다듬기
    this.scene.react(e, Math.random() < 0.5 ? 'happy' : 'shy', 1.6);
    this.scene.burst(e.x, e.y - 16, 'heart', 3);
    if (this.ui) this.ui.dressRid = e.sid;
    const it = ITEMS[e.sid], nick = this.state.nicknames?.[e.sid];
    this.toast(`${nick ? `${nick} (${it.name})` : it.name} · ${RARITY[it.rarity].name}`);
    this.petRaccoon();
  }

}
Object.assign(Game.prototype, life, goldRules);
