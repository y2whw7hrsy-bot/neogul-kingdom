// DOM UI v6: 독 [마당][뽑기][방][산책][상점] + 마당 사이드(도토리 · 출석 · 가방),
// 컴팩트 뽑기(확률 표기 없음), 너구리 도감(상세·별명), 가방(전체/발판/이펙트/악세서리 · 꾸미기 미리보기·저장 · 도토리 교환).
import { ITEMS, SEASONS, BOXES, STARTERS, RARITY, RARITY_ORDER, PULL_OPTIONS, PITY, EXCHANGE, ATTEND_REWARDS, YARD_MAX, NICK_COOLDOWN_DAYS, NICK_MIN, NICK_MAX, KIND_NAME, SLOTS, NO_EQUIP, slotOf, NOTICES, GOODS, FISH, CROPS } from './data.js?v=ea43cb644b';
import { PAL } from './palette.js?v=ea43cb644b';
import { iconURL, itemURL, itemTileURL, gachaMachineURL, raccoonURL, raccoonCanvas, bgSprite, accLook, goodURL, sideURL, RW, RH, pouchURL } from './sprites.js?v=ea43cb644b';
import { $, esc, img, setHTML, secH, fmtLeft, repaint } from './uikit.js?v=ea43cb644b';
import { lifeUI } from './lifeui.js?v=ea43cb644b';
import { coachUI } from './coach.js?v=ea43cb644b';
import { drawFx } from './fxmotion.js?v=ea43cb644b';
import { goldUI } from './goldshop.js?v=ea43cb644b';
import { legalUI } from './legal.js?v=ea43cb644b';
import { oddsUI } from './odds.js?v=ea43cb644b';
import { revealUI } from './reveal.js?v=ea43cb644b';
import { FishingGame } from './fishing.js?v=ea43cb644b';
import { j } from './game.js?v=ea43cb644b';
import { drawRoom, hitFurni, collides, ROOM_W, ROOM_H } from './room.js?v=ea43cb644b';
import { roomSet, missingNames } from './roomset.js?v=ea43cb644b';

const ui = (id, scale = 2, cls = 'ico-s') => img(iconURL('ui', id, scale), cls);
const rarTag = r => `<span class="rar rar-${r}">${RARITY[r].name}</span>`;
const rank = r => RARITY_ORDER.indexOf(r);
const BAG_CATS = [['all', '전체'], ['floor', '발판'], ['fx', '이펙트'], ['acc', '악세서리'], ['furni', '가구'], ['raccoon', '너구리']];
const SHOP_CATS = [...BAG_CATS, ['goods', '바구니']];
const BAG_TABS = [...BAG_CATS, ['fish', '물고기']];
const DRESS_CATS = [['all', '전체'], ['bg', '발판'], ['fx', '이펙트'], ['acc', '악세서리']];
const ROOM_CATS = [['all', '전체'], ['wall', '벽지'], ['floor', '바닥재'], ['furni', '가구']];
const isSurface = it => it.kind === 'floor' || it.kind === 'wall';
// 발판 탭 = 발판 + 방 바닥재, 가구 = 가구 + 벽지
const catOf = it => (it.kind === 'bg' || it.kind === 'floor' ? 'floor' : it.kind === 'wall' ? 'furni' : it.kind);
const isRoomItem = it => it.kind === 'furni' || isSurface(it);
const kindName = it => KIND_NAME[it.kind];
const NEW_MARK = '<span class="m-new" aria-label="새 아이템">N</span>'; // 처음 만난 선물 표시

export class UI {
  constructor(game, scene) {
    this.game = game; this.scene = scene;
    this.tab = 'yard'; this.boxId = null;
    this.bag = { open: false, cat: 'all' };
    this.dress = { open: false, cat: 'all', rid: null };
    this.walkSel = { place: 'forest', ids: [] };
    this.room = { i: null, sel: null }; // i 가 null 이면 방 목록
    this.shop = { cat: 'all', say: null, cart: {} };
  }

  init() {
    const icons = { yard: iconURL('ui', 'house', 3), gacha: iconURL('capsule', 'rare', 2), room: iconURL('ui', 'door', 3), walk: iconURL('ui', 'walk', 3), shop: iconURL('ui', 'shop', 3) };
    document.querySelectorAll('.tabbar button').forEach(b => {
      b.querySelector('img').src = icons[b.dataset.tab];
      // 손가락이 닿는 순간 바로 바꿔요 (떼기를 기다리지 않아요). 키보드로 누를 때는 click
      b.addEventListener('pointerdown', e => { if (e.button === 0) this.switchTab(b.dataset.tab); });
      b.addEventListener('click', e => { if (!e.detail) this.switchTab(b.dataset.tab); });
    });
    document.querySelectorAll('[data-side]').forEach(im => { im.src = sideURL(im.dataset.side); });
    document.querySelectorAll('[data-close]').forEach(im => { im.src = iconURL('ui', 'close', 2); });
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (el && !el.disabled) this.onAct(el.dataset.act, el.dataset);
    });
    this.fishing = new FishingGame($('#fishing'), { onBite: fish => this.fishingBite(fish), onEnd: (won, fish) => this.fishingEnd(won, fish) });
    $('#fishing .icon-btn img').src = iconURL('ui', 'close', 2);
    $('#dress .icon-btn img').src = iconURL('ui', 'close', 2);
    this.game.on(() => this.requestRender());
    setInterval(() => this.tickLive(), 200);
    setInterval(() => { // 세트 효과가 있는 방은 더 부드럽게 다시 그려요
      const room = this.tab === 'room' && this.game.state.rooms[this.room.i];
      if (room && !document.hidden && roomSet(room)?.done) this.paintRoom();
    }, 80);
    document.getElementById('app').dataset.tab = this.tab;
    this.render();
    this.initCoach();
    if (!this.game.state.tutorial) (this.titleDone || Promise.resolve()).then(() => this.startTutorial());
  }

  requestRender() {
    if (this.rq) return;
    // 다음 화면을 그릴 때 갱신하되, 그 신호가 늦는 휴대폰에서도 바로 바뀌도록 짧은 예비 시계를 함께 둬요
    const run = () => { if (!this.rq) return; cancelAnimationFrame(this.rq); clearTimeout(this.rqTimer); this.rq = 0; this.render(); };
    this.rq = requestAnimationFrame(run);
    this.rqTimer = setTimeout(run, 60);
  }

  switchTab(t) {
    this.tab = t;
    this.resetScreens();
    document.getElementById('app').dataset.tab = t;
    document.querySelectorAll('.tab').forEach(s => s.classList.toggle('active', s.id === 'tab-' + t));
    document.querySelectorAll('.tabbar button').forEach(b => {
      const on = b.dataset.tab === t;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on);
      if (on) b.classList.remove('new');
    });
    if (t === 'yard') { this.scene.resize(); this.scene.render(); }
    this.render();
    const panel = document.getElementById('tab-' + t);
    if (panel && t !== 'yard') panel.scrollTop = 0;
  }
  // 아래 독을 누르면 어느 화면이든 첫 화면부터 보여 줘요
  resetScreens() {
    this.boxId = null;
    this.room = { i: null, sel: null };
    this.shop = { cat: 'all', say: null, cart: {} };
    this.walkSel = { place: 'forest', ids: [] };
  }
  markNew(t) { if (this.tab !== t) document.querySelector(`.tabbar button[data-tab="${t}"]`)?.classList.add('new'); }

  onAct(act, d) {
    const g = this.game;
    switch (act) {
      case 'goto': this.closeModal(); this.switchTab(d.tab); break;
      case 'box': this.openBox(d.id); break;
      case 'box-back': this.openBox(null); break;
      case 'pull': this.doPull(Number(d.n), this.coachFree()); break;
      case 'pull-legend': this.doPull(1, false, true); break;
      case 'gacha-close': this.closeGacha(); break;
      case 'gacha-bag': this.closeGacha(); this.openBag(); break;
      case 'raccoon-detail': this.raccoonDetail(d.id); break;
      case 'nick-save': g.setNick(d.id, $('#nick-input')?.value); this.raccoonDetail(d.id); break;
      case 'nick-clear': g.setNick(d.id, ''); this.raccoonDetail(d.id); break;
      case 'pnick-save': this.saveProfileNick(); break;
      // 사이드
      case 'acorn-info': this.acornInfo(); break;
      case 'attend': this.attendBoard(); break;
      case 'attend-claim': g.attend(); this.attendBoard(); break;
      case 'bag': this.closeModal(); this.openBag(); break;
      case 'quest': this.showQuests(); break;
      case 'quest-claim': g.claimQuest(d.id); this.showQuests(); break;
      case 'dress': this.closeModal(); this.openDress(); break;
      // 메뉴
      case 'menu': this.showMenu(); break;
      case 'tut-replay': this.closeModal(); this.startTutorial(); break;
      case 'coach-next': this.coachNext(); break;
      case 'menu-codex': this.closeModal(); this.switchTab('deco'); break;
      case 'notice': this.showNotices(); break;
      case 'coupon': this.showCoupon(); break;
      case 'coupon-use': this.useCoupon(); break;
      // 가방
      case 'bag-close': this.closeBag(); break;
      case 'bag-cat': this.bag.cat = d.cat; this.renderBag(); break;
      // 꾸미기
      case 'dress-close': this.dress.open = false; $('#dress').classList.remove('show'); break;
      case 'dress-pick': this.dress.rid = d.id; this.renderDress(); break;
      case 'dress-cat': this.dress.cat = d.cat; this.renderDress(); break;
      case 'dress-item': this.wear(d.id); break;
      case 'dress-off': g.saveEquip(this.dress.rid, {}, true); break;
      case 'dress-yard': g.toggleYard(this.dress.rid); this.renderDress(); break;
      // 퀘스트·상인·텃밭·낚시·산책
      case 'merchant-give': if (g.deliver()) this.merchantTalk(); else this.closeModal(); break;
      case 'seed': this.pickSeed(d.id); break;
      case 'soil': this.tapSoil(Number(d.i)); break;
      case 'fishing': this.openFishing(); break;
      case 'fishing-start': this.startFishing(); break;
      case 'fishing-close': this.closeFishing(); break;
      case 'bag-fish': this.fishMenu(d.id); break;
      case 'fishing-help': if (!this.fishing.running) this.fishHelp(); break;
      case 'walk-place': this.walkSel.place = d.v; this.renderWalk(); break;
      case 'walk-pick': {
        const ids = this.walkSel.ids;
        if (ids.includes(d.id)) this.walkSel.ids = ids.filter(x => x !== d.id);
        else if (ids.length < g.walkLimit()) ids.push(d.id);
        else if (g.walkLimit() === 1) this.walkSel.ids = [d.id];
        else this.toast(`한 번에 ${g.walkLimit()}마리까지 갈 수 있어요`);
        this.renderWalk(); break;
      }
      case 'walk-start': this.startWalk(); break;
      case 'walk-claim': this.claimWalk(); break;
      case 'parade-close': this.closeParade(); break;
      case 'room-open': this.room = { i: Number(d.i), sel: null }; this.render(); $('#tab-room').scrollTop = 0; break;
      case 'room-back': this.room = { i: null, sel: null }; this.render(); $('#tab-room').scrollTop = 0; break;
      // 방
      case 'room-who': this.roomChooser(); break;
      case 'room-set': this.closeModal(); g.setRoomRaccoon(this.room.i, d.id || null); break;
      case 'room-cat': this.room.cat = d.cat; this.render(); break;
      case 'room-item': {
        if (isSurface(ITEMS[d.id])) { this.room.sel = null; g.toggleSurface(this.room.i, d.id); this.render(); repaint($('#tab-room .inner')); break; }
        if (!g.state.rooms[this.room.i].furni.some(p => p.id === d.id)) g.placeFurni(this.room.i, d.id);
        this.room.sel = g.state.rooms[this.room.i].furni.some(p => p.id === d.id) ? d.id : null; this.render(); break;
      }
      case 'room-remove': { const id = this.room.sel; this.room.sel = null; g.removeFurni(this.room.i, id); this.render(); break; }
      // 상점
      case 'odds': this.showOdds(); break;
      case 'legal': this.showLegal(d.id); break;
      case 'gold-shop': this.showGoldShop(); break;
      case 'gold-buy': this.buyGoldTicket(d.id); break;
      case 'ticket-ok': this.closeTicket(); this.showGoldShop(); break;
      case 'gold-use': this.useGoldTicket(d.id); break;
      case 'cart-add': this.cartChange(d.key, 1); break;
      case 'cart-remove': this.cartChange(d.key, -1); break;
      case 'cart-clear': this.shop.cart = {}; this.render(); break;
      case 'cart-bulk': this.cartBulk(); break;
      case 'cart-sell': this.confirmSell(); break;
      case 'cart-sell-ok': this.sellNow(); break;
      case 'shop-cat': this.shop.cat = d.cat; this.render(); $('#tab-shop .shop-list').scrollTop = 0; break;
      // 기타
      case 'close-modal': this.closeModal(); break;
      case 'settings': this.showSettings(); break;
      case 'reset': if (confirm('정말 처음부터 시작할까요? 지금까지의 마당과 친구들이 모두 사라져요.')) g.reset(); break;
    }
  }

  /* ── 렌더 ── */
  render() {
    if (!this.game.state) return; // 초기화 직후 새로고침 대기 중
    this.renderHud();
    this.renderYard();
    // 뽑는 동안에는 뽑기 화면을 그대로 둬요 (결과보다 먼저 목록·남은 횟수가 바뀌지 않게)
    if (this.tab === 'gacha' && !this.revealing) this.renderGacha();
    if (this.tab === 'deco') this.renderCodex();
    if (this.tab === 'room') this.renderRoom();
    if (this.tab === 'shop') this.renderShop();
    if (this.tab === 'walk') this.renderWalk();
    if (this.dress.open) this.renderDress();
    if (this.bag.open) this.renderBag();
    this.tickLive();
  }

  renderHud() {
    const st = this.game.state;
    setHTML($('#hud'), `
      <button class="badge hud-coin hud-acorn" data-act="acorn-info" aria-label="도토리 ${st.acorns}개">${img(goodURL('acorn', 3), 'ico-coin')}<b>${st.acorns}</b></button>
      <span class="badge hud-coin hud-gold" aria-label="황금 도토리 ${st.gold}개">${img(goodURL('goldacorn', 3), 'ico-coin')}<b>${st.gold}</b></span>`);
  }

  renderYard() {
    const g = this.game, st = g.state;
    const hint = $('#yard-hint');
    $('#place-banner').classList.remove('show');
    document.querySelector('[data-side-dot]')?.classList.toggle('on', g.canAttend());
    document.querySelector('[data-quest-dot]')?.classList.toggle('on', Object.keys(g.daily().claimed).length < 3); // 할 일이나 받을 보상이 남으면 점
    const showHint = st.tutorial && st.starter && st.pulls === 0;
    hint.classList.toggle('show', showHint);
    if (showHint) setHTML(hint, `<div class="hint-card px-box">
      <div class="hint-title">${img(iconURL('capsule', 'rare', 2), 'ico-s')}<span>반가워요! 첫 캡슐을 뽑아 볼까요?</span></div>
      <p>도토리 ${PULL_OPTIONS[0].cost}개면 아이템을 하나 뽑을 수 있어요.</p>
      <div class="hint-steps"><button class="btn primary" data-act="goto" data-tab="gacha">캡슐 보러 가기</button>
      <button class="btn warm" data-act="attend">출석 체크</button></div></div>`);
  }

  currentBox() {
    const boxes = this.game.season().def.boxes;
    return boxes.find(b => b.id === this.boxId) || boxes[0];
  }

  /* ── 뽑기: 캡슐 목록 → 캡슐을 누르면 뽑기 화면 ── */
  renderCapsules() {
    const g = this.game, s = g.season(), ms = s.endsAt - Date.now();
    const days = Math.max(0, Math.floor(ms / 86400000)), left = s.open ? '진행 중' : days ? `${days}일 남음` : '오늘까지';
    const tiles = s.def.boxes.map(b => {
      const own = b.items.filter(it => g.owned(it.id)).length;
      return `<button class="cap-item tap" data-act="box" data-id="${b.id}" aria-label="${b.name}, ${left}, 모은 아이템 ${own}/${b.items.length}">
        <span class="card cap-face"><i class="cap-days ${!s.open && days <= 3 ? 'soon' : ''}">${left}</i>${img(gachaMachineURL([b.colors[1], b.colors[0]], 3), 'cap-img')}<small>${own}/${b.items.length}</small></span>
        <b>${b.name}</b></button>`;
    }).join('');
    setHTML($('#tab-gacha .inner'), `<section class="sec">${secH('캡슐')}
      <div class="cap-grid">${tiles}</div></section>`);
  }
  openBox(id) { this.boxId = id; this.render(); $('#tab-gacha').scrollTop = 0; }

  renderGacha() {
    const g = this.game, st = g.state, s = g.season(), box = s.def.boxes.find(b => b.id === this.boxId);
    if (!box) return this.renderCapsules();
    const pity = st.pity[box.id] || 0;
    const free = this.coachFree(); // 첫 안내의 무료 뽑기
    const pulls = PULL_OPTIONS.map(o => `<button class="btn ${o.n === 1 ? 'warm' : 'primary'}" data-act="pull" data-n="${o.n}" ${g.canPull(o.n) || (free && o.n === 1) ? '' : 'disabled'}>
      <span>${o.n}회</span><span class="cost">${free && o.n === 1 ? '무료' : `${ui('acorn')}${o.cost}`}</span></button>`).join('');
    const items = [...box.items].sort((a, b) => rank(b.rarity) - rank(a.rarity));
    const slots = items.map(it => {
      const has = g.owned(it.id);
      return `<div class="mini-slot r-${it.rarity} ${has ? 'has' : ''}" title="${has ? esc(it.name) : '???'}">
        ${img(itemTileURL(it, !has), 'ms-pic')}</div>`;
    }).join('');
    setHTML($('#tab-gacha .inner'), `
      <section class="sec">
        <button class="btn mini cap-back" data-act="box-back">‹ 캡슐 목록</button>
        <div class="season card compact box-${box.id}">
          <button class="odds-btn" data-act="odds" aria-label="${box.name} 확률표">?</button>
          <div class="gacha-top">
            <div class="machine">${img(gachaMachineURL([box.colors[1], box.colors[0]], 3), 'machine-img')}</div>
            <div class="gacha-info"><h2><span>${box.name}</span></h2><p>${box.desc}</p><p class="box-left">${s.forced ? '테스트 고정 · ' : ''}${s.open ? '새 시즌을 준비하고 있어요' : '새 캡슐까지 <b data-countdown></b>'}</p>
              <div class="pity"><b class="pity-num">${PITY - pity}</b>
              <small>${PITY - pity}번 뒤에 전설 너구리를 만날 수 있어요</small>
              <div class="bar"><i style="width:${(pity / PITY) * 100}%"></i></div></div></div>
          </div>
          <div class="pull-btns">${pulls}</div>
          ${st.legendTickets > 0 ? `<button class="btn legend" data-act="pull-legend">전설 확정 뽑기 · 뽑기권 ${st.legendTickets}장</button>` : ''}
        </div>
      </section>
      <section class="sec">
        <div class="card gacha-box">
          <div class="legend-row">${RARITY_ORDER.map(r => `<span><i class="dot-l r-${r}"></i>${RARITY[r].name}</span>`).join('')}</div>
          <div class="mini-grid gacha-grid">${slots}</div></div></section>`);
  }

  /* ── 도감 (너구리 전용) ── */
  renderCodex() {
    const g = this.game, st = g.state;
    const cards = st.raccoons.map(id => {
      const it = ITEMS[id], from = it.box ? `${BOXES.find(b => b.id === it.box).word} 친구` : '첫 친구';
      return `<button class="card codex-card tap" data-act="raccoon-detail" data-id="${id}">
        <div class="cc-pic">${img(raccoonURL(this.lookOf(id), 2), 'cc-img')}</div>
        ${g.inYard(id) ? '<span class="yard-badge">마당</span>' : ''}
        <b>${esc(g.displayName(id))}</b><small>${st.nicknames?.[id] ? it.name : from}</small>
        ${g.count(id) > 1 ? `<span class="ms-n">x${g.count(id)}</span>` : ''}</button>`;
    }).join('');
    setHTML($('#tab-deco .inner'), `<section class="sec">${secH('너구리 도감', `${st.raccoons.length}마리`)}<div class="grid3">${cards}</div></section>`);
  }

  equipOf(id) { return { ...NO_EQUIP, ...(this.game.state.equip[id] || {}) }; }
  lookOf(id, eq = this.equipOf(id)) {
    const acc = eq.acc && ITEMS[eq.acc], neck = eq.neck && ITEMS[eq.neck];
    return { ...(neck ? { neck: neck.art } : {}), sid: id, stage: 1, branch: null, variant: this.game.residentRef(id).variant, pose: 'idle', eyes: 'open', blush: true, ...(acc ? { acc: accLook(acc) } : {}) };
  }
  // 미리보기: 발판 + 너구리 + 이펙트. t = 시간(초), bob = 통통 높이
  paintPreview(cv, id, eq, t, bob = 0) {
    const S = 10, W = 44, H = 40, FOOT = 32, c = cv.getContext('2d');
    if (cv.width !== W * S) { cv.width = W * S; cv.height = H * S; }
    c.setTransform(S, 0, 0, S, 0, 0);
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, W, H);
    const bg = eq.bg && ITEMS[eq.bg], fx = eq.fx && ITEMS[eq.fx];
    if (bg) { const s = bgSprite(bg); c.drawImage(s.cv, W / 2 - s.w / 2, FOOT - 6, s.w, s.h); }
    c.drawImage(raccoonCanvas(this.lookOf(id, eq)), W / 2 - 13, FOOT - 22 + bob, RW, RH);
    if (fx) drawFx(c, fx, W / 2, FOOT, t);
  }
  previewURL(id, eq = this.equipOf(id)) {
    const cv = document.createElement('canvas');
    this.paintPreview(cv, id, eq, 1.2);
    return cv.toDataURL();
  }
  // 꾸미기 창이 열려 있는 동안 아주 천천히 통통
  animateDress() {
    cancelAnimationFrame(this.dressRaf);
    let drawn = 0;
    const frame = now => {
      if (!this.dress.open) return;
      this.dressRaf = requestAnimationFrame(frame);
      if (now - drawn < 30) return; // 초당 30번
      drawn = now;
      const cv = document.querySelector('#dress canvas.dress-img'), t = now / 1000;
      if (cv) this.paintPreview(cv, this.dress.rid, this.equipOf(this.dress.rid), t, Math.sin(t * 1.6) > 0.35 ? -1 : 0);
    };
    frame(performance.now());
  }

  /* ── 가방: 가진 아이템 목록 ── */
  openBag() { this.bag.open = true; $('#bag').classList.add('show'); this.renderBag(); }
  closeBag() { this.bag.open = false; $('#bag').classList.remove('show'); }
  tile(it, { act, worn = false, count = true, badge = '착용' }) {
    return `<button class="mini-slot tap r-${it.rarity} has ${worn ? 'worn' : ''}" data-act="${act}" data-id="${it.id}" aria-label="${esc(it.name)}">
      ${img(itemURL(it, 2), 'ms-pic')}${count ? `<span class="ms-n">x${this.game.count(it.id)}</span>` : ''}${worn ? `<span class="ms-worn">${badge}</span>` : ''}</button>`;
  }
  ownedItems(filter) {
    return Object.keys(this.game.state.counts).map(id => ITEMS[id]).filter(it => it && filter(it))
      .sort((x, y) => rank(y.rarity) - rank(x.rarity) || x.kind.localeCompare(y.kind));
  }
  catSeg(cats, cur, act) { return `<div class="seg bag-cats">${cats.map(([k, l]) => `<button class="${cur === k ? 'on' : ''}" data-act="${act}" data-cat="${k}">${l}</button>`).join('')}</div>`; }
  renderBag() {
    const cat = this.bag.cat, list = this.ownedItems(it => cat === 'all' || catOf(it) === cat);
    // 낚은 물고기도 가방에 (전체·물고기 탭), 높은 등급부터
    const fish = cat === 'all' || cat === 'fish' ? Object.keys(FISH).reverse().filter(id => this.game.goodsCount(id) > 0) : [];
    const tiles = [...fish.map(id => this.fishTile(id)), ...list.map(it => this.tile(it, { act: 'bag-item' }))];
    setHTML($('#bag .bag-body'), `${this.catSeg(BAG_TABS, cat, 'bag-cat')}
      ${tiles.length ? `<div class="mini-grid bag-grid">${tiles.join('')}</div>`
        : `<p class="sub empty">${cat === 'fish' ? '아직 낚은 물고기가 없어요.<br>마당 우물에서 낚아 보세요!' : '아직 모은 아이템이 없어요.<br>캡슐에서 만나 보세요!'}</p>`}`);
  }
  fishTile(id) {
    return `<button class="mini-slot tap r-${FISH[id].tone} has" data-act="bag-fish" data-id="${id}" aria-label="${GOODS[id].name}">
      ${img(goodURL(id, 4), 'ms-pic')}<span class="ms-n">x${this.game.goodsCount(id)}</span></button>`;
  }
  fishMenu(id) {
    this.modal(GOODS[id].name, `
      <div class="center">${img(goodURL(id, 8), 'gc-pic fish-pic')}</div>
      <div class="detail-tags"><span class="rar rar-${FISH[id].tone}">${FISH[id].grade}등급</span><span class="pill-tag">물고기</span><span class="pill-tag">보유 x${this.game.goodsCount(id)}</span></div>
      <p class="sub center-text">상점의 너구리 영감에게 도토리 ${GOODS[id].price}개에 팔 수 있어요.</p>`);
  }
  itemMenu(id) {
    const g = this.game, it = ITEMS[id];
    this.modal(it.name, `
      <div class="center">${img(itemURL(it, 4), 'gc-pic')}</div>
      <div class="detail-tags">${rarTag(it.rarity)}<span class="pill-tag">${kindName(it)}</span><span class="pill-tag">보유 x${g.count(id)}</span></div>
      <p class="sub center-text">${it.kind === 'raccoon' ? '마당의 꾸미기와 도감에서 만나요.' : isRoomItem(it) ? '방 화면에서 사용할 수 있어요.' : '마당의 꾸미기에서 입혀 줄 수 있어요.'}</p>`);
  }

  /* ── 꾸미기: 누르면 바로 입어요 ── */
  openDress() {
    const st = this.game.state;
    if (!st.raccoons.includes(this.dress.rid)) this.dress.rid = st.raccoons.includes(this.dressRid) ? this.dressRid : st.raccoons[0];
    this.dress.open = true;
    $('#dress').classList.add('show');
    this.renderDress();
    this.animateDress();
  }
  wear(id) {
    const it = ITEMS[id], eq = this.equipOf(this.dress.rid);
    const slot = slotOf(it);
    eq[slot] = eq[slot] === id ? null : id;
    this.game.saveEquip(this.dress.rid, eq, true);
    this.renderDress();
  }
  renderDress() {
    const g = this.game, st = g.state, { rid, cat } = this.dress, eq = this.equipOf(rid);
    const picker = st.raccoons.map(id => `<button class="card pick tap ${id === rid ? 'on' : ''}" data-act="dress-pick" data-id="${id}">
      ${img(raccoonURL(this.lookOf(id), 2), 'pick-img')}<span>${esc(g.displayName(id))}</span></button>`).join('');
    const list = this.ownedItems(it => SLOTS.includes(it.kind) && (cat === 'all' || it.kind === cat));
    const worn = SLOTS.map(k => eq[k]).filter(Boolean);
    setHTML($('#dress .dress-top'), `<div class="pick-row">${picker}</div>
      <div class="dress-stage"><canvas class="dress-img px-img" aria-label="너구리 미리보기"></canvas></div>
      <div class="bag-actions"><button class="btn" data-act="dress-off" ${worn.length ? '' : 'disabled'}>모두 벗기</button>
        <button class="btn ${g.inYard(rid) ? '' : 'primary'}" data-act="dress-yard">${g.inYard(rid) ? '마당에서 쉬게 하기' : '마당에 내보내기'}</button></div>
      ${this.catSeg(DRESS_CATS, cat, 'dress-cat')}`);
    setHTML($('#dress .dress-items'), list.length ? `<div class="mini-grid bag-grid">${list.map(it => this.tile(it, { act: 'dress-item', worn: eq[slotOf(it)] === it.id, count: false })).join('')}</div>`
      : '<p class="sub empty">입힐 아이템이 아직 없어요.<br>캡슐에서 만나 보세요!</p>');
    this.paintPreview($('#dress canvas.dress-img'), rid, eq, performance.now() / 1000);
  }

  /* ── 사이드: 도토리 · 출석 ── */
  acornInfo() {
    const st = this.game.state;
    this.modal('도토리', `
      <div class="center acorn-big">${ui('acorn', 5, 'ico-xl')}<b>${st.acorns}</b></div>
      <p class="row-label">캡슐을 뽑을 때 써요. 이렇게 모아 보세요!</p>
      <div class="earn-list">
        <button class="card earn tap" data-act="attend">${ui('calendar', 2, 'ico-m')}<span>출석 체크<small>하루 한 번, 최대 ${Math.max(...ATTEND_REWARDS)}개</small></span></button>
        <button class="card earn tap" data-act="goto" data-tab="shop">${ui('shop', 2, 'ico-m')}<span>상점에서 바꾸기<small>너구리 영감이 아이템을 사 줘요</small></span></button>
      </div>`);
  }
  attendBoard() {
    const g = this.game, a = g.attendState();
    const can = g.canAttend();
    const done = a.stamps;
    const cells = ATTEND_REWARDS.map((r, i) => {
      const stamped = i < done, next = can && i === done;
      return `<div class="stamp ${stamped ? 'on' : ''} ${next ? 'next' : ''} ${i === 6 ? 'big' : ''}">
        <small>${i + 1}일</small>${stamped ? ui('calendar', 2, 'ico-m stamp-mark') : ui('acorn', 2, 'ico-s')}<b>+${r}</b></div>`;
    }).join('');
    this.modal('출석 체크', `
      <p class="row-label">매일 도장 콕! 월요일마다 새 도장판이 열려요.</p>
      <div class="stamp-grid">${cells}</div>
      <button class="btn primary" data-act="attend-claim" ${can ? '' : 'disabled'}>${can ? `도장 찍고 도토리 ${ATTEND_REWARDS[done]}개 받기` : done >= ATTEND_REWARDS.length ? '이번 주 도장 완성!' : '내일 또 만나요!'}</button>`);
  }

  /* ── 메뉴: 너구리 도감 · 공지사항 · 쿠폰 ── */
  showMenu() {
    const item = (act, icon, name) => `<button class="card earn tap" data-act="${act}">${ui(icon, 2, 'ico-m')}<span>${name}</span></button>`;
    this.modal('메뉴', `<div class="earn-list">
      ${item('menu-codex', 'book', '너구리 도감')}
      ${item('notice', 'notice', '공지사항')}
      ${item('coupon', 'coupon', '쿠폰 넣기')}
      ${item('settings', 'gear', '설정')}
    </div>`);
  }
  showNotices() {
    this.modal('공지사항', `<div class="earn-list">${NOTICES.map(n => `<article class="card notice">
      <small>${n.date}</small><b>${n.title}</b><p>${n.body}</p></article>`).join('')}</div>
      <button class="btn" data-act="menu">메뉴로 돌아가기</button>`);
  }
  showCoupon() {
    this.modal('쿠폰 넣기', `<p class="sub">받은 쿠폰 번호를 입력해 주세요.</p>
      <div class="nick-row">
        <input id="coupon-input" class="nick-input" type="text" maxlength="24" placeholder="쿠폰 번호" autocomplete="off" autocapitalize="characters" enterkeyhint="done">
        <button class="btn primary" data-act="coupon-use">받기</button>
      </div>
      <p class="sub coupon-msg" role="status"></p>
      <button class="btn" data-act="menu">메뉴로 돌아가기</button>`);
    const input = $('#coupon-input');
    input.value = '';
    $('.coupon-msg').textContent = '';
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); this.useCoupon(); } };
  }
  useCoupon() {
    const input = $('#coupon-input'), res = this.game.useCoupon(input.value), msg = $('.coupon-msg');
    msg.textContent = res.msg;
    msg.classList.toggle('ok', res.ok);
    if (res.ok) input.value = '';
  }

  /* ── 너구리 방 ── */
  renderRoom() {
    const g = this.game, st = g.state, root = $('#tab-room .inner'), { i, sel } = this.room;
    if (i === null) { // 방 목록
      root.dataset.view = 'list';
      setHTML(root, `${secH('너구리 방', `${st.rooms.length}개`)}<div class="room-list">${st.rooms.map((r, k) => `
        <button class="card room-card tap" data-act="room-open" data-i="${k}">${img(this.roomThumb(r), 'room-thumb')}
          <b>${k + 1}번 방</b><small>${r.rid ? esc(g.displayName(r.rid)) : '빈 방'} · 가구 ${r.furni.length}</small>${roomSet(r)?.done ? `<span class="set-mark">${esc(roomSet(r).box.word)} 세트</span>` : ''}</button>`).join('')}</div>`);
      return;
    }
    const room = st.rooms[i];
    if (root.dataset.view !== 'room') { // 캔버스는 한 번만 만들어야 끌기가 끊기지 않아요
      root.dataset.view = 'room';
      root._h = null;
      root.innerHTML = '<div class="room-head"></div><div class="room-stage"><canvas class="room-cv"></canvas></div><div class="room-tools"></div><div class="room-items"></div>';
      this.initRoomDrag(root.querySelector('canvas'));
    }
    const q = s => root.querySelector(s);
    setHTML(q('.room-head'), `<button class="room-chip" data-act="room-back">‹ 방 목록</button><b>${i + 1}번 방</b>`);
    setHTML(q('.room-tools'), `<div class="room-who"><b>${room.rid ? esc(g.displayName(room.rid)) : '빈 방'}</b>
      <button class="btn warm" data-act="room-who">${room.rid ? '너구리 바꾸기' : '너구리 부르기'}</button></div>
      ${sel && room.furni.some(p => p.id === sel) ? `<div class="room-who"><span>${ITEMS[sel].name}</span><button class="btn" data-act="room-remove">치우기</button></div>`
        : '<p class="sub">가구는 끌어서 옮기고, 바닥재·벽지는 눌러서 바꿔요.</p>'}${this.setLine(room)}`);
    const cat = this.room.cat || 'all', list = this.ownedItems(it => isRoomItem(it) && (cat === 'all' || it.kind === cat));
    setHTML(q('.room-items'), secH('방 꾸미기', `가구 ${room.furni.length}개 놓음`) + this.catSeg(ROOM_CATS, cat, 'room-cat') + (list.length
      ? `<div class="mini-grid">${list.map(it => {
          const on = isSurface(it) ? room[it.kind] === it.id : room.furni.some(p => p.id === it.id);
          return this.tile(it, { act: 'room-item', worn: on, count: false, badge: isSurface(it) ? '적용' : '놓음' });
        }).join('')}</div>`
      : `<p class="sub empty">아직 ${cat === 'all' ? '방 아이템이' : cat === 'wall' ? '벽지가' : cat === 'floor' ? '바닥재가' : '가구가'} 없어요.<br>캡슐에서 만나 보세요!</p>`));
    this.paintRoom();
  }
  // 세트 진행: 어느 캡슐 세트를 몇 개 놓았는지, 남은 것은 무엇인지
  setLine(room) {
    const set = roomSet(room);
    if (!set) return '<p class="set-line">같은 캡슐의 가구·벽지·바닥재를 모두 놓으면 특별한 효과가 나요!</p>';
    if (set.done) return `<p class="set-line done"><b>${esc(set.box.word)} 세트 완성!</b></p>`;
    return `<p class="set-line"><b>${esc(set.box.word)} 세트 ${set.have}/${set.total}</b><br>남은 것: ${missingNames(room, set.box).map(n => esc(n.replace(`${set.box.word} `, ''))).join(', ')}</p>`;
  }
  roomThumb(r) {
    const key = JSON.stringify([r, r.rid && this.equipOf(r.rid)]);
    this._rt = this._rt || new Map();
    if (!this._rt.has(key)) {
      const cv = document.createElement('canvas');
      cv.width = ROOM_W * 2; cv.height = ROOM_H * 2;
      drawRoom(cv.getContext('2d'), r, r.rid ? this.lookOf(r.rid) : null, r.rid ? this.equipOf(r.rid) : {}, null, 0);
      this._rt.set(key, cv.toDataURL());
    }
    return this._rt.get(key);
  }
  paintRoom() {
    const cv = $('#tab-room .room-cv'), room = this.game.state.rooms[this.room.i];
    if (!cv || !room) return;
    // 도트가 고르게 보이도록 화면 픽셀의 정수배 크기로
    const dpr = window.devicePixelRatio || 1, wide = cv.parentElement.clientWidth;
    const scale = Math.max(1, Math.floor((wide * dpr) / ROOM_W));
    if (cv.width !== ROOM_W * 2) { cv.width = ROOM_W * 2; cv.height = ROOM_H * 2; }
    if (wide) { cv.style.width = `${(ROOM_W * scale) / dpr}px`; cv.style.height = `${(ROOM_H * scale) / dpr}px`; }
    const bob = Math.floor(Date.now() / 700) % 2;
    const d = this.roomDrag, p = d && room.furni.find(q => q.id === d.id);
    drawRoom(cv.getContext('2d'), room, room.rid ? this.lookOf(room.rid) : null, room.rid ? this.equipOf(room.rid) : {}, this.room.sel, bob, p ? collides(room.furni, p.id, p.x, p.y) : false);
  }
  initRoomDrag(cv) {
    const at = e => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * ROOM_W, y: ((e.clientY - r.top) / r.height) * ROOM_H }; };
    cv.addEventListener('pointerdown', e => {
      if (this.roomDrag) return;
      const p = at(e), hit = hitFurni(this.game.state.rooms[this.room.i].furni, p.x, p.y);
      this.room.sel = hit?.id || null;
      if (hit) { this.roomDrag = { pointer: e.pointerId, room: this.room.i, id: hit.id, from: { x: hit.x, y: hit.y }, dx: p.x - hit.x, dy: p.y - hit.y }; cv.setPointerCapture?.(e.pointerId); }
      this.renderRoom();
    });
    cv.addEventListener('pointermove', e => {
      const d = this.roomDrag;
      if (!d || d.pointer !== e.pointerId) return;
      const p = at(e);
      this.game.moveFurni(d.room, d.id, p.x - d.dx, p.y - d.dy);
      this.paintRoom();
    });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => {
      const d = this.roomDrag;
      if (!d || d.pointer !== e.pointerId) return;
      this.roomDrag = null;
      if (t === 'pointercancel') this.game.moveFurni(d.room, d.id, d.from.x, d.from.y);
      this.game.dropFurni(d.room, d.id, d.from);
      this.paintRoom();
    });
  }
  roomChooser() {
    const g = this.game, cur = g.state.rooms[this.room.i].rid;
    const cards = g.state.raccoons.map(id => {
      const k = g.roomOf(id);
      return `<button class="card codex-card tap ${id === cur ? 'on' : ''}" data-act="room-set" data-id="${id}">
        <div class="cc-pic">${img(raccoonURL(this.lookOf(id), 2), 'cc-img')}</div><b>${esc(g.displayName(id))}</b><small>${k < 0 ? '자유' : `${k + 1}번 방`}</small></button>`;
    }).join('');
    this.modal('누구를 부를까요?', `<p class="sub">다른 방의 친구를 부르면 서로 방을 바꿔요.</p><div class="grid3">${cards}</div>
      ${cur ? '<button class="btn" data-act="room-set" data-id="">방 비우기</button>' : ''}`);
  }

  /* ── 상점: 너구리 영감 (위에 고정) + 팔 물건을 담는 칸 + 아이템 목록 ── */
  // 담는 칸의 열쇠: 'i:아이템id' · 'g:바구니 물건id' · 's:씨앗(작물)id'
  sellInfo(key) {
    const g = this.game, id = key.slice(2);
    if (key[0] === 'g') return { id, goods: true, name: GOODS[id].name, price: GOODS[id].price, max: g.goodsCount(id), pic: goodURL(id, 3) };
    if (key[0] === 's') return { id, seed: true, name: `${GOODS[id].name} 씨앗`, price: CROPS[id].sell, max: g.seedCount(id), pic: pouchURL(id) };
    const it = ITEMS[id];
    return { id, it, name: it.name, price: EXCHANGE[it.rarity], max: g.exchangeable(id), have: g.count(id), pic: itemTileURL(it) };
  }
  // 가진 수가 줄었으면 담은 것도 맞춰 줄여요
  cartList() {
    const cart = this.shop.cart;
    return Object.keys(cart).map(key => {
      const info = this.sellInfo(key), n = Math.min(cart[key], info.max);
      if (n > 0) cart[key] = n; else delete cart[key];
      return { key, n, ...info };
    }).filter(e => e.n > 0);
  }
  shopKeys(cat) {
    const g = this.game;
    const items = cat === 'goods' ? [] : g.sellable().map(id => ITEMS[id]).filter(it => cat === 'all' || catOf(it) === cat)
      .sort((a, b) => rank(b.rarity) - rank(a.rarity) || a.kind.localeCompare(b.kind)).map(it => `i:${it.id}`);
    const goods = cat === 'goods' || cat === 'all' ? Object.keys(GOODS).filter(id => g.goodsCount(id) > 0).map(id => `g:${id}`) : [];
    const seeds = cat === 'goods' || cat === 'all' ? Object.keys(CROPS).filter(id => g.seedCount(id) > 0).map(id => `s:${id}`) : [];
    return [...items, ...goods, ...seeds];
  }
  renderShop() {
    const root = $('#tab-shop .inner'), cat = this.shop.cat;
    if (!root.querySelector('.shop-top')) root.innerHTML = '<div class="shop-top"></div><div class="shop-list"></div>';
    const elder = raccoonURL({ sid: 'elder', stage: 1, variant: { stripes: 3 }, pose: 'idle', eyes: 'open' }, 4);
    const cart = this.cartList(), total = cart.reduce((a, e) => a + e.price * e.n, 0), count = cart.reduce((a, e) => a + e.n, 0);
    setHTML(root.querySelector('.shop-top'), `
      <div class="card keeper">${img(elder, 'keeper-img')}<div class="keeper-text"><b>너구리 영감</b>
        <p>${this.shop.say || '어서 오게. 팔 물건을 눌러 담아 보게.'}</p></div>${this.goldButtonHTML()}</div>
      <div class="card sell-box">
        <div class="sell-pile">${cart.length ? cart.map(e => `<button class="sell-chip tap" data-act="cart-remove" data-key="${e.key}" aria-label="${e.name} ${e.n}개 담음, 누르면 하나 빼기">
            ${img(e.pic, 'sell-pic')}<i>${e.n}</i></button>`).join('') : '<p class="sell-empty">여기에 팔 물건이 쌓여요</p>'}</div>
        <div class="sell-foot">
          <span class="sell-total">${ui('acorn')}<b>${total}</b><small>${count ? `${count}개` : ''}</small></span>
          <button class="btn mini" data-act="cart-clear" ${count ? '' : 'disabled'}>비우기</button>
          <button class="btn mini primary" data-act="cart-sell" ${count ? '' : 'disabled'}>팔기</button>
        </div>
      </div>
      <div class="seg shop-cats">${SHOP_CATS.map(([k, l]) => `<button class="${cat === k ? 'on' : ''}" data-act="shop-cat" data-cat="${k}">${l}</button>`).join('')}</div>`);
    const keys = this.shopKeys(cat), goodsTab = cat === 'goods';
    const more = keys.some(k => this.bulkCount(k) > (this.shop.cart[k] || 0));
    setHTML(root.querySelector('.shop-list'), keys.length ? `
      <div class="sell-bulk"><button class="btn mini ghost" data-act="cart-bulk" ${more ? '' : 'disabled'}>${goodsTab ? '바구니 모두 담기' : '겹치는 것 담기'}</button></div>
      <div class="sell-grid">${keys.map(key => {
        const e = this.sellInfo(key), full = (this.shop.cart[key] || 0) >= e.max;
        return `<button class="sell-item tap ${full ? 'full' : ''}" data-act="cart-add" data-key="${key}" aria-label="${e.name} ${e.have ?? e.max}개, 담기">
          <span class="card sell-face">${img(e.pic, 'sell-pic')}<span class="ms-n">x${e.have ?? e.max}</span></span><b>${e.name}</b></button>`;
      }).join('')}</div>`
      : `<p class="sub empty">${goodsTab ? '낚시, 텃밭, 마실에서 얻은 물건과 씨앗이 여기에 담겨요.' : '팔 물건이 아직 없구먼.'}</p>`);
  }
  // '모두 담기'가 담는 수: 아이템은 하나씩 남기고, 바구니 물건은 전부. 씨앗은 실수로 팔지 않게 하나씩만 담아요
  bulkCount(key) { if (key[0] === 's') return 0; return key[0] === 'g' ? this.game.goodsCount(key.slice(2)) : this.game.spare(key.slice(2)); }
  cartChange(key, d) {
    const n = Math.max(0, Math.min((this.shop.cart[key] || 0) + d, this.sellInfo(key).max));
    if (n) this.shop.cart[key] = n; else delete this.shop.cart[key];
    this.shop.say = null;
    this.render();
    // 담는 칸이 넘치면 방금 담은 것이 보이게
    const chip = d > 0 && document.querySelector(`#tab-shop .sell-chip[data-key="${key}"]`);
    if (chip) { const pile = chip.parentElement; pile.scrollTop = chip.offsetTop - pile.firstElementChild.offsetTop; }
  }
  cartBulk() {
    for (const key of this.shopKeys(this.shop.cat)) {
      const n = Math.max(this.shop.cart[key] || 0, this.bulkCount(key));
      if (n) this.shop.cart[key] = n;
    }
    this.render();
  }
  // 팔기 전에: 받을 도토리 총액을 보여 주고 한 번 더 물어봐요
  confirmSell() {
    const g = this.game, cart = this.cartList();
    if (!cart.length) return;
    const total = cart.reduce((a, e) => a + e.price * e.n, 0), count = cart.reduce((a, e) => a + e.n, 0);
    const last = cart.some(e => e.it && e.it.kind !== 'raccoon' && e.n >= g.count(e.id));
    this.modal('팔기', `<p class="sub center-text">담은 물건 ${count}개를 팔아요.</p>
      <div class="center acorn-big">${ui('acorn', 5, 'ico-xl')}<b>+${total}</b></div>
      <p class="sub center-text">지금 ${g.state.acorns}개 → 팔고 나면 <b>${g.state.acorns + total}개</b></p>
      ${last ? '<p class="sub center-text">마지막 하나까지 파는 물건이 있어요. 착용 중이거나 방에 놓은 것도 사라져요.</p>' : ''}
      <p class="ask">정말 팔까요?</p>
      <div class="seg3 two"><button class="btn" data-act="close-modal">그만두기</button><button class="btn primary" data-act="cart-sell-ok">팔기</button></div>`);
  }
  sellNow() {
    const gain = this.game.sellCart(this.cartList());
    this.shop.cart = {};
    if (gain) this.shop.say = `고맙구먼. 도토리 ${gain}개 여기 있네.`;
    this.closeModal();
    this.render();
  }

  tickLive() {
    const g = this.game;
    if (!g.state) return;
    if (this.tab === 'room') this.paintRoom();
    this.tickLife();
    const cd = document.querySelector('[data-countdown]');
    if (cd) cd.textContent = fmtLeft(g.season().endsAt - Date.now());
  }

  /* ── 뽑기 연출 ── */
  doPull(n, free = false, ticket = false) {
    if (this.revealing) { this.revealing = false; this.renderGacha(); } // 'N회 더': 방금 본 결과는 반영
    const box = this.currentBox();
    this.revealing = true;
    const res = ticket ? this.game.pullLegend(box.id) : this.game.pull(box.id, n, free);
    if (res) { this.renderHud(); repaint($('#hud')); this.revealPull(res, n, free); } // 쓴 도토리는 누르는 순간 바로 보여 줘요
    else this.revealing = false;
  }
  // 결과 창을 닫으면 그때 뽑기 화면에 반영해요
  closeGacha() {
    clearTimeout(this.popT);
    this.stopIntro(); this.stopRays?.();
    $('#gacha').classList.remove('show');
    this.revealing = false;
    this.render();
  }
  revealPull(res, n, free = false, gold = false) {
    const top = res.results.reduce((a, r) => (rank(r.item.rarity) > rank(a) ? r.item.rarity : a), 'normal');
    const el = $('#gacha'), cap = el.querySelector('.capsule'), card = el.querySelector('.gacha-card');
    el.className = `overlay show rarity-${top}`;
    card.classList.remove('show');
    cap.src = iconURL('capsule', top, 6);
    cap.classList.remove('pop'); cap.classList.add('shake');
    this.stopRays?.();
    this.stopIntro();
    const cv = el.querySelector('canvas');
    cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    clearTimeout(this.popT);
    // 전설이 섞여 있으면 터지기 전에 특별 연출
    const wait = top === 'legend' ? this.legendIntro(el, cap, cv) : n === 1 ? 1100 : 1400;
    this.popT = setTimeout(() => {
      cancelAnimationFrame(this.introRaf);
      el.classList.remove('legend-intro');
      el.classList.remove('legend-gold');
      cap.classList.remove('shake'); cap.classList.add('pop');
      this.stopRays = this.rays(cv, top);
      const body = n === 1 ? this.singleResult(res.results[0]) : `
        <h3>${n}회 뽑기 결과</h3>
        <div class="multi">${res.results.map(r => `<div class="m-tile rar-b-${r.item.rarity}">
          ${img(itemURL(r.item, 2), 'm-pic')}${r.dup ? '' : NEW_MARK}</div>`).join('')}</div>
        ${res.results.some(r => r.pityHit) ? '<p class="gc-sub">기다리던 전설 너구리가 왔어요!</p>' : ''}`;
      setHTML(card, free || gold ? `${body}<button class="btn primary" data-act="gacha-close">닫기</button>` : `${body}
        <div class="gc-btns">
          <button class="btn" data-act="gacha-bag">가방 열기</button>
          <button class="btn primary" data-act="pull" data-n="${n}" ${this.game.canPull(n) ? '' : 'disabled'}>${n}회 더</button>
        </div>
        <button class="btn mini ghost" data-act="gacha-close">닫기</button>`);
      card.classList.add('show');
    }, wait);
  }
  singleResult(r) {
    const it = r.item;
    return `<div class="gc-img">${img(itemURL(it, 5), 'gc-pic')}${r.dup ? '' : NEW_MARK}</div>
      ${rarTag(it.rarity)} <span class="kind">${kindName(it)}</span>
      <h3>${it.name}</h3>
      <p class="gc-sub">${r.dup ? `하나 더 생겼어요! 지금 ${r.count}개`
        : it.kind === 'raccoon' ? `${r.pityHit ? '드디어! ' : ''}새 친구가 찾아왔어요!` : isRoomItem(it) ? '가방에 담았어요. 방을 꾸며 보세요!' : '가방에 담았어요. 꾸미기에서 입혀 보세요!'}</p>`;
  }

  // 등급색 빛줄기 (픽셀 단위, 블러 없음)
  rays(cv, rarity) {
    const S = 3, N = 96;
    cv.width = N * S; cv.height = N * S;
    const ctx = cv.getContext('2d');
    const col = PAL[RARITY[rarity].color], n = { normal: 8, rare: 10, epic: 12, legend: 16 }[rarity];
    let t = 0, raf;
    const loop = () => {
      t += 1 / 60;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + t * 0.6;
        for (let r = 14; r < 46; r++) {
          if ((r + i) % 3 === 0 && rarity === 'normal') continue;
          ctx.fillRect(Math.round(N / 2 + Math.cos(a) * r) * S, Math.round(N / 2 + Math.sin(a) * r) * S, S, S);
        }
      }
      if (rarity === 'epic' || rarity === 'legend') {
        ctx.fillStyle = PAL.fur;
        for (let i = 0; i < (rarity === 'legend' ? 14 : 7); i++) {
          const a = i * 2.4 + t * 1.3, r = 20 + ((t * 30 + i * 7) % 26);
          ctx.fillRect(Math.round(N / 2 + Math.cos(a) * r) * S, Math.round(N / 2 + Math.sin(a) * r) * S, S, S);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }

  /* ── 너구리 상세 & 별명 (도감) ── */
  raccoonDetail(id) {
    const g = this.game, it = ITEMS[id], nick = g.state.nicknames?.[id] || '';
    const eq = this.equipOf(id);
    const from = it.box ? `${BOXES.find(b => b.id === it.box).word} 캡슐` : '첫 친구';
    this.modal('너구리 친구', `
      <div class="detail">
        <div class="detail-pic">${img(this.previewURL(id), 'detail-img')}</div>
        <h3 class="detail-name">${it.name}</h3>
        <div class="detail-tags">${rarTag(it.rarity)}<span class="pill-tag">${from}</span></div>
        <div class="nick-row">
          <input id="nick-input" class="nick-input" type="text" maxlength="10" placeholder="예: ${esc(it.nickHint || '몽실이')}" value="${esc(nick)}" autocomplete="off" enterkeyhint="done">
          <button class="btn primary" data-act="nick-save" data-id="${id}">저장</button>
        </div>
        ${nick ? `<p class="sub">지금 별명은 <b>${esc(nick)}</b> · <button class="link" data-act="nick-clear" data-id="${id}">지우기</button></p>` : '<p class="sub">10글자까지 별명을 지어 줄 수 있어요.</p>'}
        <p class="sub">${it.desc}</p>
      </div>`);
    const input = $('#nick-input');
    input?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); g.setNick(id, input.value); this.raccoonDetail(id); } });
  }

  /* ── 모달 & 토스트 ── */
  modal(title, html) {
    this.gardenOpen = false;
    setHTML($('#modal .modal-body'), `<div class="modal-head"><h3>${title}</h3>
      <button class="icon-btn px-box" data-act="close-modal" aria-label="닫기">${ui('close')}</button></div>${html}`);
    $('#modal').classList.add('show');
  }
  closeModal() { $('#modal').classList.remove('show'); this.gardenOpen = false; }
  showSettings() {
    const g = this.game;
    const wait = g.nickWaitDays();
    this.modal('설정', `
      <p class="row-label">내 닉네임</p>
      <div class="profile-nick card"><b>${esc(g.state.profile.nick)}</b>
        <small>${wait ? `${wait}일 뒤에 다시 바꿀 수 있어요` : `${NICK_COOLDOWN_DAYS}일에 한 번 바꿀 수 있어요`}</small></div>
      <div class="nick-row">
        <input id="pnick-input" class="nick-input" type="text" minlength="${NICK_MIN}" maxlength="${NICK_MAX}" placeholder="새 닉네임 (${NICK_MIN}~${NICK_MAX}글자)" autocomplete="off" ${wait ? 'disabled' : ''}>
        <button class="btn primary" data-act="pnick-save" ${wait ? 'disabled' : ''}>바꾸기</button>
      </div>
      <p class="sub pnick-msg"></p>
      <p class="row-label">놀이 기록은 이 기기에 자동으로 저장돼요.</p>
      <button class="btn" data-act="tut-replay">튜토리얼 다시 보기</button>
      <button class="btn danger" data-act="reset">처음부터 다시 하기</button>
      ${this.legalHTML()}
      <button class="btn" data-act="menu">메뉴로 돌아가기</button>
      ${this.footHTML()}`);
  }
  async saveProfileNick() {
    const v = $('#pnick-input')?.value;
    if (!v) return;
    const err = await this.game.changeNick(v);
    if (err) { const m = $('.pnick-msg'); if (m) m.textContent = err; return; }
    this.showSettings();
  }
  toast(msg, kind = '') {
    const box = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.textContent = msg;
    box.appendChild(el);
    while (box.children.length > 2) box.firstChild.remove();
    setTimeout(() => el.classList.add('out'), 2600);
    setTimeout(() => el.remove(), 2900);
  }
}
Object.assign(UI.prototype, lifeUI, coachUI, goldUI, legalUI, oddsUI, revealUI);
