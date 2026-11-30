// 화면: 퀘스트 · 텃밭 · 낚시 · 보물 상인 · 너구리 마실. UI 에 합쳐서 써요 (this = ui).
import { GOODS, GOLD_NAME, CROPS, PLOTS, MERCHANT, WALK, QUESTS, FISH, FISH_DAILY } from './data.js?v=ea43cb644b';
import { goodURL, soilURL, pouchURL, raccoonURL, raccoonCanvas, iconURL, RW, RH } from './sprites.js?v=ea43cb644b';
import { PAL } from './palette.js?v=ea43cb644b';
import { $, esc, img, setHTML, secH, fmtLeft } from './uikit.js?v=ea43cb644b';

const fmtMins = m => (m < 60 ? `${m}분` : `${m / 60}시간`);
import { j } from './game.js?v=ea43cb644b';

const good = (id, scale = 3, cls = 'ico-good') => img(goodURL(id, scale), cls);

export const lifeUI = {
  /* ── 매일 퀘스트 ── */
  showQuests() {
    const g = this.game, d = g.daily(), icons = { pet: iconURL('ui', 'heart', 3), clean: goodURL('leaf', 3), treasure: goodURL('cone', 3) };
    this.modal('오늘의 퀘스트', `<p class="sub">매일 새로 열려요. 모두 마당에서 해요.</p><div class="earn-list">
      ${Object.entries(QUESTS).map(([k, q]) => {
        const ready = g.questClaimable(k), got = !!d.claimed[k];
        const state = ready ? `<button class="btn warm quest-claim" data-act="quest-claim" data-id="${k}">보상받기</button>` : got ? '받음' : `${g.questProgress(k)}/${q.goal}`;
        return `<div class="card quest ${got ? 'done' : ''}">${img(icons[k], 'ico-good')}
          <span><b>${q.name}</b><small>${q.desc}</small></span>
          <em>${state}<small>${img(iconURL('ui', 'acorn', 2), 'ico-s')}${q.reward}</small></em></div>`;
      }).join('')}</div>`);
  },

  /* ── 처음 꾸러미 ── */
  openBundle() {
    const b = this.game.openBundle();
    if (!b) return;
    this.modal('반가운 꾸러미', `<p class="sub center-text">마당에 놓여 있던 선물이에요.</p>
      <div class="center acorn-big">${img(iconURL('ui', 'acorn', 5), 'ico-xl')}<b>+${b.acorns}</b></div>
      <div class="need-row">${Object.entries(b.seeds).map(([id, n]) => `<span class="need ok">${good(id, 2)}${GOODS[id].name} 씨앗 x${n}</span>`).join('')}</div>
      <p class="sub center-text">텃밭에 씨앗을 심어 보세요.</p>
      <button class="btn primary" data-act="close-modal">고마워!</button>`);
  },
  showSign() {
    this.modal('작은 표지판', `<p class="speech">${MERCHANT.hour}:00에 만나요!</p>`);
  },

  /* ── 떠돌이 너구리 ── */
  merchantTalk() {
    const g = this.game, m = g.merchant(), p = g.merchantPick(), crop = GOODS[m.crop].name;
    const face = `<div class="center">${img(raccoonURL({ sid: 'merchant', stage: 1, variant: { stripes: 3 }, pose: 'idle', eyes: 'open' }, 4), 'merchant-img')}</div>`;
    if (m.done) {
      this.modal('떠돌이 너구리', `${face}<p class="speech">"내일 또 만나!"</p><button class="btn primary" data-act="close-modal">잘 가요</button>`);
      return;
    }
    this.modal('떠돌이 너구리', `
      ${face}
      <p class="speech">"${p.rare ? `귀한 ${crop} ${m.n}개를 구해요!` : `오늘은 ${crop} ${m.n}개랑 물고기 ${m.fish}마리 구해요!`}"</p>
      <div class="need-row">
        <span class="need ${g.goodsCount(m.crop) >= m.n ? 'ok' : ''}">${good(m.crop, 2)}${Math.min(g.goodsCount(m.crop), m.n)}/${m.n}</span>
        ${m.fish ? `<span class="need ${g.fishOwned() >= m.fish ? 'ok' : ''}">${img(iconURL('ui', 'fishicon', 2), 'ico-good')}${Math.min(g.fishOwned(), m.fish)}/${m.fish}</span>` : ''}</div>
      <p class="sub center-text">${p.rare ? `도토리 ${MERCHANT.rarePay}개와 ${GOLD_NAME} 1개를 드려요.` : `그냥 팔 때의 ${MERCHANT.fishRate}배를 드리고, 가끔 ${GOLD_NAME}도 얹어 드려요.`}</p>
      <button class="btn primary" data-act="merchant-give" ${p.ok ? '' : 'disabled'}>${p.ok ? `한꺼번에 넘기기 · 도토리 +${p.pay}` : '아직 물건이 모자라요'}</button>
      <p class="sub center-text">작물은 텃밭에서, 물고기는 우물에서 구해요.</p>`);
  },

  /* ── 텃밭: 아래에서 씨앗을 고르고 흙을 누르면 뿌려져요 ── */
  openGarden() { this.gardenSel = null; this.gardenOpen = true; this.renderGarden(); },
  renderGarden() {
    const g = this.game;
    if (!g.seedCount(this.gardenSel)) this.gardenSel = null;
    const soils = Array.from({ length: PLOTS }, (_, i) => {
      const p = g.state.garden[i], left = g.plotLeft(i);
      if (!p) return `<button class="soil tap" data-act="soil" data-i="${i}" aria-label="${i + 1}번 땅, 비어 있음">${img(soilURL('empty'), 'soil-img')}<span>빈 땅</span></button>`;
      const done = 1 - left / (CROPS[p.crop].mins * 60000);
      const stage = !left ? 'ready' : done < 0.2 ? 'seed' : done < 0.6 ? 'sprout' : 'leaves';
      return `<button class="soil tap ${left ? '' : 'ready'}" data-act="soil" data-i="${i}" aria-label="${i + 1}번 땅, ${GOODS[p.crop].name}">${img(soilURL(stage, p.crop), 'soil-img')}
        <span>${left ? `${GOODS[p.crop].name} ${fmtLeft(left)}` : `${GOODS[p.crop].name} 수확!`}</span></button>`;
    }).join('');
    // 씨앗 6칸(3×2)은 늘 같은 자리. 없는 씨앗은 흐리게 보여요
    const seeds = Object.entries(CROPS).map(([id, c]) =>
      `<button class="seed ${this.gardenSel === id ? 'on' : ''}" data-act="seed" data-id="${id}" aria-pressed="${this.gardenSel === id}" aria-label="${GOODS[id].name} 씨앗 ${g.seedCount(id)}개" ${g.seedCount(id) ? '' : 'disabled'}>
        <span class="seed-pic">${img(pouchURL(id), 'seed-bag')}<i class="seed-n">${g.seedCount(id)}</i></span><b>${GOODS[id].name}</b><small>${fmtMins(c.mins)}</small></button>`).join('');
    this.modal('텃밭', `<div class="garden-bed">${soils}</div>
      <p class="row-label">${this.gardenSel ? `${GOODS[this.gardenSel].name} 씨앗을 뿌릴 땅을 눌러요` : '씨앗을 고른 다음 땅을 눌러요'}</p>
      <div class="seed-row">${seeds}</div>
      <p class="sub center-text">씨앗은 너구리 마실에서 가져와요.</p>`);
    this.gardenOpen = true;
  },
  pickSeed(id) { this.gardenSel = id; this.renderGarden(); },
  tapSoil(i) {
    const g = this.game, p = g.state.garden[i];
    if (p) {
      if (g.plotLeft(i)) this.toast(`${GOODS[p.crop].name}, ${fmtLeft(g.plotLeft(i))} 뒤에 다 자라요`);
      else g.harvest(i);
    } else if (this.gardenSel) g.plant(i, this.gardenSel);
    else this.toast('아래에서 씨앗을 먼저 골라 주세요');
    this.renderGarden();
  },

  /* ── 낚시 ── */
  openFishing() {
    this.closeModal();
    $('#fishing').classList.add('show');
    this.fishView('intro');
    this.fishing.open();
    this.fishCount();
  },
  fishView(name) { // 아래 칸: intro(등급표) · wait · reel · result
    for (const v of document.querySelectorAll('#fishing .mg-view')) v.classList.toggle('show', v.classList.contains(`mg-${name}`));
  },
  fishTag(id) { return `<span class="rar rar-${FISH[id].tone}">${FISH[id].grade}등급</span>`; },
  fishHelp() { // 위쪽 ? : 그림과 함께 보는 물고기 등급
    this.modal('물고기 등급', `<div class="fish-help">${Object.keys(FISH).reverse().map(id => `<div class="card fish-row fish-${FISH[id].tone}">
        ${good(id, 4, 'ico-fish')}<span><span class="fish-name">${this.fishTag(id)}<b>${GOODS[id].name}</b></span><small>${FISH[id].desc}</small></span>
        <em>${img(iconURL('ui', 'acorn', 2), 'ico-s')}${GOODS[id].price}</em></div>`).join('')}</div>`);
  },
  fishCount() { // 위쪽 '오늘 몇/20번' 표시와 버튼 잠그기
    const n = this.game.fishUsed(), full = n >= FISH_DAILY;
    $('#fishing [data-fish-count]').textContent = `오늘 ${n}/${FISH_DAILY}번`;
    document.querySelectorAll('#fishing [data-act=fishing-start]').forEach(b => {
      b.disabled = full;
      if (full) b.textContent = '오늘은 다 낚았어요';
      else if (b.closest('.mg-intro')) b.textContent = '낚싯줄 던지기';
    });
  },
  startFishing() {
    if (!this.game.canFish()) return this.fishCount();
    this.fishCount();
    this.fishView('wait');
    this.fishing.start(this.game.pickFish());
  },
  fishingBite(fish) {
    setHTML($('#fishing [data-bite]'), `${this.fishTag(fish)} ${GOODS[fish].name} 입질!`);
    this.fishView('reel');
  },
  fishingEnd(won, fish) { // 낚은 물고기는 바로 가방에 담겨요
    if (won) this.game.catchFish(fish);
    setHTML($('#fishing .mg-result'), `<h3>${won ? `${GOODS[fish].name}를 낚았어요!` : '앗, 놓쳤어요'}</h3>
      ${won ? `${good(fish, 4, 'ico-fish big')}<p class="sub">${this.fishTag(fish)} 가방에 담았어요</p>` : '<p class="sub">초록 막대 안에 물고기를 가둬 보세요.</p>'}
      <div class="mg-btns"><button class="btn" data-act="fishing-close">마당으로</button>
      <button class="btn primary" data-act="fishing-start">한 번 더 낚기</button></div>`);
    this.fishView('result');
    this.fishCount();
  },
  closeFishing() { this.fishing.close(); $('#fishing').classList.remove('show'); },

  /* ── 너구리 마실 ── */
  renderWalk() {
    const g = this.game, st = g.state, w = st.walk, root = $('#tab-walk .inner');
    const face = id => `<div class="cc-pic">${img(raccoonURL(this.lookOf(id), 2), 'cc-img')}</div><b>${esc(g.displayName(id))}</b>`;
    if (w) {
      const done = !g.walkLeft();
      setHTML(root, `<section class="sec">${secH('마실 중', WALK.places[w.place]?.name || '')}
        <div class="card walk-status"><p>${done ? '친구들이 돌아왔어요!' : '친구들이 돌아오기까지'}</p><b data-walk-left>${done ? '' : fmtLeft(g.walkLeft())}</b></div>
        <div class="walk-grid">${w.ids.map(id => `<div class="card codex-card">${face(id)}</div>`).join('')}</div>
        <button class="btn primary" data-act="walk-claim" ${done ? '' : 'disabled'}>${done ? '보따리 풀기' : '아직 마실 중이에요'}</button></section>`);
      return;
    }
    const sel = this.walkSel, limit = g.walkLimit();
    sel.ids = sel.ids.filter(id => st.raccoons.includes(id)).slice(0, limit);
    if (!WALK.places[sel.place]) sel.place = 'forest';
    setHTML(root, `<section class="sec">${secH('너구리 마실', `${sel.ids.length}/${limit}마리`)}
      <div class="walk-places">${Object.entries(WALK.places).map(([id, p]) => `<button class="card walk-place tap ${sel.place === id ? 'on' : ''}" data-act="walk-place" data-v="${id}" aria-pressed="${sel.place === id}">
        <b>${p.name}</b><small>${fmtMins(p.minutes)}</small><em>${img(iconURL('ui', 'acorn', 2), 'ico-s')}${p.acorns[0]}~${p.acorns[1]}</em></button>`).join('')}</div>
      <p class="sub">친구가 많을수록 더 여럿이 갈 수 있어요 (최대 ${WALK.max}마리).</p>
      <div class="walk-grid">${st.raccoons.map(id => `<button class="card codex-card tap ${sel.ids.includes(id) ? 'on' : ''}" data-act="walk-pick" data-id="${id}">${face(id)}</button>`).join('')}</div>
      <button class="btn primary" data-act="walk-start" ${sel.ids.length ? '' : 'disabled'}>${sel.ids.length ? '마실 보내기' : '함께 갈 친구를 골라 주세요'}</button></section>`);
  },
  startWalk() {
    const s = this.walkSel, ids = [...s.ids];
    if (!this.game.startWalk(ids, s.place)) return;
    s.ids = [];
    this.playParade(ids, s.place);
  },
  claimWalk() {
    const r = this.game.claimWalk();
    if (!r) return;
    this.modal('마실 보따리', `<p class="sub center-text">${r.names.map(esc).join(', ')}의 선물이에요.</p>
      <div class="center acorn-big">${img(iconURL('ui', 'acorn', 5), 'ico-xl')}<b>+${r.acorns}</b></div>
      <div class="need-row">${Object.entries(r.goods).map(([id, n]) => `<span class="need ok">${good(id, 2)}${GOODS[id].name} x${n}</span>`).join('')}</div>
      <div class="need-row">${Object.entries(r.seeds).map(([id, n]) => `<span class="need ok">${good(id, 2)}${GOODS[id].name} 씨앗 x${n}</span>`).join('')}</div>
      ${r.gold ? `<div class="gold-get">${good('goldacorn', 4, 'ico-fish')}<b>${GOLD_NAME} +${r.gold}</b></div>` : ''}
      <button class="btn primary" data-act="close-modal">고마워!</button>`);
  },
  // 출발 장면: 줄지어 통통 걸어가며 장난치기
  playParade(ids, place) {
    const el = $('#parade'), cv = el.querySelector('canvas'), c = cv.getContext('2d');
    const W = 160, H = 90, S = 4;
    cv.width = W * S; cv.height = H * S;
    const where = WALK.places[place].name;
    el.querySelector('p').textContent = `${j(where, '으로로')} 출발!`;
    el.classList.add('show');
    const looks = ids.map(id => this.lookOf(id)), start = performance.now(), total = 3.2 + ids.length * 0.45;
    const draw = t => {
      c.setTransform(S, 0, 0, S, 0, 0);
      c.imageSmoothingEnabled = false;
      const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
      box(0, 0, W, H, PAL.cream);
      for (let x = -10; x < W; x += 34) { // 뒷산 또는 개울 풍경
        const off = x - ((t * 6) % 34);
        if (place !== 'creek') for (let j = 0; j < 22; j++) { // 둥근 뒷산
          const half = Math.round(24 * Math.sqrt(1 - ((22 - j) / 23) ** 2));
          box(off + 17 - half, 24 + j, half * 2, 1, j < 5 ? PAL.sprout : PAL.olive);
        }
        else { box(off, 36, 36, 10, PAL.dusk); box(off + 6, 39, 10, 1, PAL.glass); box(off + 22, 43, 8, 1, PAL.glass); }
      }
      box(0, 46, W, H - 46, PAL.sage); box(0, 64, W, 12, PAL.straw);
      looks.forEach((look, i) => {
        const x = -30 - i * 26 + t * 52;
        if (x > W) return;
        const hop = Math.round(Math.abs(Math.sin(t * 7 + i * 1.3)) * 3);
        const jump = Math.sin(t * 2.2 + i * 2) > 0.92 ? 6 : 0; // 가끔 폴짝
        box(x + 7, 72, 13, 2, PAL.olive);
        c.drawImage(raccoonCanvas({ ...look, blush: true, pose: jump ? 'hold' : 'idle' }), Math.round(x), 51 - hop - jump, RW, RH);
        if (jump) { box(x + 11, 40, 2, 2, PAL.rose); box(x + 14, 40, 2, 2, PAL.rose); box(x + 12, 41, 3, 3, PAL.rose); }
      });
    };
    cancelAnimationFrame(this.paradeRaf);
    const loop = () => {
      const t = (performance.now() - start) / 1000;
      draw(Math.min(t, total));
      if (t < total && el.classList.contains('show')) this.paradeRaf = requestAnimationFrame(loop);
    };
    loop();
  },
  closeParade() { cancelAnimationFrame(this.paradeRaf); $('#parade').classList.remove('show'); },

  // 시간이 흐르는 화면 갱신 (0.2초마다)
  tickLife() {
    const g = this.game, now = Math.floor(Date.now() / 1000);
    if (this.tab === 'walk' && g.state.walk && now !== this.lifeSec) this.renderWalk();
    if (this.gardenOpen && $('#modal').classList.contains('show') && now !== this.lifeSec) this.renderGarden();
    this.lifeSec = now;
    document.querySelector('.tabbar button[data-tab="walk"]')?.classList.toggle('new', !!g.state.walk && !g.walkLeft() && this.tab !== 'walk');
  },
};
