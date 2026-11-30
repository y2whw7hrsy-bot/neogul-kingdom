// 첫 안내: 실제 화면의 버튼을 밝게 비추고, 눌러서 따라가게 해요. UI 에 합쳐서 써요 (this = ui).
// 단계: target 눌러야 할 곳(요소 또는 canvas 안의 네모), done 이 참이 되면 다음으로, next 가 있으면 말풍선 버튼으로 다음.
import { ATTEND_REWARDS, YARD_AREA, BUNDLE, SLOTS, ITEMS, MERCHANT, FISH_DAILY } from './data.js?v=3c6e3f75f5';
import { $, setHTML } from './uikit.js?v=3c6e3f75f5';
import { raccoonURL } from './sprites.js?v=3c6e3f75f5';

const el = s => () => document.querySelector(s);
const modalOpen = () => $('#modal').classList.contains('show');
const side = name => el(`.side [data-act="${name}"]`);
const tab = name => el(`.tabbar button[data-tab="${name}"]`);
const closeX = el('#modal .modal-head [data-act="close-modal"]');
const emptyPlot = u => u.game.state.garden.findIndex(p => !p);
const WINDOWS = '#modal.show .modal-panel, #dress.show .bag-panel, #bag.show .bag-panel, #fishing.show .mg-panel, #gacha.show .gacha-card.show';

// 처음 안내는 짧게: 꾸러미 → 첫 뽑기 → 꾸미기. 나머지는 그 기능을 처음 열 때 하나씩 알려 줘요 (CHAPTERS)
const STEPS = [
  { title: '너굴 왕국에 어서 오세요!', body: '제가 먼저 세 가지만 알려 줄게요. 하나씩 같이 해 볼까요?', next: '좋아요' },
  // 꾸러미
  { title: '선물 꾸러미', body: '마당에 놓인 꾸러미를 눌러보세요!', tab: 'yard', skip: u => u.game.state.starter,
    target: u => u.bundleRect(), done: u => u.game.state.starter },
  { title: '첫 선물이에요', body: `도토리 ${BUNDLE.acorns}개와 텃밭 씨앗을 받았어요. 버튼을 눌러보세요!`, skip: () => !modalOpen(),
    target: el('#modal .btn[data-act="close-modal"]'), done: () => !modalOpen() },
  // 캡슐
  { title: '캡슐', body: '아래의 캡슐을 눌러보세요!', target: tab('gacha'), done: u => u.tab === 'gacha' },
  { title: '캡슐을 골라요', body: '밝게 반짝이는 캡슐을 눌러보세요!', tab: 'gacha',
    skip: u => u.game.state.freePull, target: el('#tab-gacha [data-act="box"]'), done: u => !!u.boxId },
  { title: '첫 뽑기는 무료!', body: '1회 버튼을 눌러보세요! 다음부터는 도토리로 새 아이템과 너구리를 만날 수 있어요.', tab: 'gacha', free: true,
    enter: u => { if (!u.boxId) u.boxId = u.currentBox().id; },
    skip: u => u.game.state.freePull, target: el('#tab-gacha [data-act="pull"][data-n="1"]'), done: u => u.game.state.freePull },
  { title: '아이템이 도착했어요', body: '받은 아이템은 가방에 쏙 담겨요. 닫기를 눌러보세요!', skip: () => !$('#gacha.show'),
    target: el('#gacha .gacha-card.show [data-act="gacha-close"]'), done: () => !$('#gacha.show') },
  // 너구리 꾸미기
  { title: '너구리 꾸미기', body: '이제 마당으로 돌아가 볼까요?', target: tab('yard'), done: u => u.tab === 'yard' },
  { title: '꾸미기 버튼', body: '오른쪽의 너구리 얼굴이 꾸미기예요. 눌러보세요!', tab: 'yard', target: side('dress'), done: u => u.dress.open },
  { title: '아이템을 입혀요', body: '위에서 너구리를 고를 수 있어요. 지금은 밝게 표시된 아이템을 눌러서 입혀보세요!', open: 'dress',
    skip: u => !u.wearable(), enter: u => { u.coachWorn = JSON.stringify(u.game.state.equip); u.dress.cat = 'all'; u.renderDress(); },
    target: u => u.wearable(), done: u => JSON.stringify(u.game.state.equip) !== u.coachWorn },
  { title: '잘 어울려요!', body: '발판·이펙트·악세서리를 하나씩 입힐 수 있고, 다시 누르면 벗어요. X를 눌러 닫아요.', skip: u => !u.dress.open,
    target: el('#dress [data-act="dress-close"]'), done: u => !u.dress.open },
  { title: '준비 끝!', body: '달력·퀘스트·텃밭·우물·표지판은 처음 눌러 보면 그때 알려 줄게요. 마음껏 놀아요!', tab: 'yard', next: '시작하기' },
];

// 처음 열 때 나오는 안내: when 이 참이 되면 한 번만 시작해요
const CHAPTERS = {
  attend: { when: () => !!$('#modal.show .stamp-grid'), steps: [
    { title: '도장 콕!', body: `하루 한 번 도장을 콕 찍으면 도토리를 받아요. 7일째는 ${ATTEND_REWARDS[6]}개! 도장판은 월요일마다 새로 열려요.`,
      skip: u => !u.game.canAttend() || !modalOpen(), target: el('#modal [data-act="attend-claim"]'), done: u => !u.game.canAttend() || !modalOpen() },
    { title: '출석 체크', body: '내일도 잊지 말고 놀러 와요! X를 눌러 닫아요.', skip: () => !modalOpen(), target: closeX, done: () => !modalOpen() },
  ] },
  quest: { when: () => !!$('#modal.show .quest'), steps: [
    { title: '오늘의 퀘스트', body: '매일 새로 열려요. 퀘스트를 마친 뒤 보상받기를 누르면 도토리를 받아요.', next: '알겠어요' },
  ] },
  garden: { when: () => !!$('#modal.show .garden-bed'), steps: [
    { title: '씨앗 고르기', body: '아래에서 당근 씨앗을 골라보세요!', skip: u => !u.game.seedCount('carrot') || emptyPlot(u) < 0 || !$('#modal.show .garden-bed'),
      target: el('#modal [data-act="seed"][data-id="carrot"]'), done: u => u.gardenSel === 'carrot' || !modalOpen() },
    { title: '땅에 뿌리기', body: '밝게 표시된 흙을 눌러서 심어보세요!', skip: u => u.gardenSel !== 'carrot' || emptyPlot(u) < 0 || !modalOpen(),
      enter: u => { u.coachPlot = emptyPlot(u); }, target: u => document.querySelector(`#modal [data-act="soil"][data-i="${u.coachPlot}"]`), done: u => !!u.game.state.garden[u.coachPlot] || !modalOpen() },
    { title: '텃밭', body: '시간이 지나면 자라고, 다 자라면 눌러서 수확해요. 물은 안 줘도 되고, 씨앗은 마실에서 가져와요.', next: '알겠어요' },
  ] },
  well: { when: () => !!$('#fishing.show'), steps: [
    { title: '우물 낚시', body: `낚싯줄을 던지고 입질이 오면 꾹 눌러 막대를 움직여요. 1등급일수록 어려워요. 하루 ${FISH_DAILY}마리까지!`,
      skip: () => !$('#fishing.show'), next: '알겠어요' },
  ] },
  sign: { when: () => !!$('#modal.show .speech'), steps: [
    { title: '떠돌이 너구리', body: `매일 ${MERCHANT.hour}:00부터 한 시간 동안 수레 옆에 와요. 작물과 물고기를 넘기면 도토리를 넉넉히 줘요.`, next: '알겠어요' },
  ] },
};

export const coachUI = {
  initCoach() {
    // 화면을 그릴 때마다 확인해서, 누르자마자 표시가 따라가요 (늦게 사라지거나 빠른 누름이 씹히지 않게)
    const follow = () => {
      if (this.game.state) { if (this.coachI != null) this.coachTick(); else this.coachWatch(); }
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
    // 안내 중에는 밝게 표시한 곳과 말풍선만 눌려요 (건너뛰기 버튼은 없어요)
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      window.addEventListener(type, e => {
        if (this.coachI == null || this.coachAllows(e)) return;
        e.stopPropagation();
        e.preventDefault();
      }, true);
    }
  },
  coachAllows(e) {
    if (e.target.closest?.('#coach .coach-card')) return true;
    const s = this.coachSteps[this.coachI];
    if (!s.target || s.next || this.coachI !== this.coachShown) return false; // 설명만 하는 단계는 말풍선 버튼만
    const t = s.target(this);
    if (!t) return false;
    if (t instanceof Element) return t.contains(e.target);
    return e.target === this.scene.canvas && (e.type === 'click' || (e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom));
  },
  bundleRect() {
    const s = this.scene, L = s.L;
    if (!L) return null;
    const r = s.canvas.getBoundingClientRect(), p = L.at(YARD_AREA.bundle.x, YARD_AREA.bundle.y), k = r.width / s.W;
    const left = r.left + (p.x - 13 - s.camX) * k, top = r.top + (p.y - 33 - s.camY) * k;
    return { left, top, width: 26 * k, height: 38 * k, right: left + 26 * k, bottom: top + 38 * k };
  },
  // 마당 그림 속 장소의 화면 위치
  yardRect(name) {
    const s = this.scene, L = s.L;
    if (!L) return null;
    const r = s.canvas.getBoundingClientRect(), k = r.width / s.W;
    let b = L[name];
    if (name === 'sign') { const p = L.at(YARD_AREA.sign.x, YARD_AREA.sign.y); b = { x0: p.x - 9, x1: p.x + 9, y0: p.y - 17, y1: p.y + 4 }; }
    const left = r.left + (b.x0 - s.camX) * k, top = r.top + (b.y0 - s.camY) * k, width = (b.x1 - b.x0) * k, height = (b.y1 - b.y0) * k;
    return { left, top, width, height, right: left + width, bottom: top + height };
  },
  wearable() { // 꾸미기 창에서 입혀 볼 첫 번째 아이템
    const has = Object.keys(this.game.state.counts).some(id => SLOTS.includes(ITEMS[id]?.kind));
    if (!has) return null;
    return document.querySelector('#dress [data-act="dress-item"]') || (this.dress.open ? null : true);
  },
  startTutorial() {
    this.closeModal(); this.closeBag(); if ($('#fishing.show')) this.closeFishing();
    this.dress.open = false; $('#dress').classList.remove('show');
    this.switchTab('yard');
    this.game.state.guide = {}; // 처음부터 다시 보면 기능별 안내도 다시 나와요
    this.runCoach(STEPS);
  },
  runCoach(steps) {
    this.coachSteps = steps;
    this.coachI = 0; this.coachShown = null; this.coachLost = null; this.coachSide = null; this.coachSpot = null;
    this.coachTick();
  },
  coachWatch() { // 처음 안내를 마친 뒤, 아직 안 본 기능을 처음 열면 안내해요
    const st = this.game.state;
    if (!st.tutorial) return;
    for (const [key, ch] of Object.entries(CHAPTERS)) {
      if (st.guide[key] || !ch.when()) continue;
      st.guide[key] = true;
      this.game.save();
      return this.runCoach(ch.steps);
    }
  },
  endTutorial() {
    this.coachI = null;
    this.game.state.tutorial = true;
    this.game.save();
    $('#coach').classList.remove('show');
    $('#app').classList.remove('coach-docked', 'coach-panel', 'coach-top');
    this.render();
  },
  coachFree() { return this.coachI != null && !!this.coachSteps[this.coachI].free && !this.game.state.freePull; },
  coachNext() { this.coachI++; this.coachShown = null; if (this.coachI >= this.coachSteps.length) return this.endTutorial(); this.coachTick(); },
  // 끝난 단계는 넘기고, 표시 위치를 맞춰요
  coachTick() {
    if (this.coachI == null) return;
    let s = this.coachSteps[this.coachI];
    if (this.coachShown !== this.coachI) {
      if (s.open === 'dress' && !this.dress.open) this.openDress();
      if (s.skip?.(this)) return this.coachNext();
      if (s.tab && this.tab !== s.tab) this.switchTab(s.tab);
      if (s.tab === 'yard') { this.closeModal(); if ($('#fishing.show')) this.closeFishing(); } // 남은 창이 마당을 가리지 않게
      this.coachShown = this.coachI;
      s.enter?.(this);
      if (s.free) this.render();
      const first = s.target?.(this);
      if (first instanceof Element) first.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } else if (s.done?.(this)) return this.coachNext();
    // 건너뛰기가 없으니, 눌러야 할 곳이 8초 넘게 사라지면 다음으로 넘겨 갇히지 않게 해요
    if (s.next || s.target?.(this)) this.coachLost = null;
    else if (Date.now() - (this.coachLost ||= Date.now()) > 8000) { this.coachLost = null; return this.coachNext(); }
    this.coachDraw(s);
  },
  // 안내하는 너구리(우리 흰 너구리)가 눌러야 할 곳 곁으로 걸어와 말풍선으로 알려 줘요.
  // 말풍선은 다른 창·버튼을 덮지 않아요: 창이나 화면이 열려 있으면 그 화면을 줄여 빈자리를 만들어요
  coachDraw(s) {
    const box = $('#coach'), ring = box.querySelector('.coach-ring'), card = box.querySelector('.coach-card'), root = $('#app');
    const rac = card.querySelector('.coach-rac'), bubble = card.querySelector('.coach-bubble');
    if (!rac.src) rac.src = raccoonURL({ sid: 'mongsil', stage: 1, variant: { stripes: 3 }, pose: 'idle', eyes: 'open', blush: true }, 6);
    box.classList.add('show');
    const total = this.coachSteps.length;
    setHTML(bubble, `${total > 1 ? `<small>${this.coachI + 1} / ${total}</small>` : ''}<h3>${s.title}</h3><p>${s.body}</p>
      ${s.next ? `<button class="btn primary" data-act="coach-next">${s.next}</button>` : ''}`);
    const dock = document.querySelector('.tabbar').getBoundingClientRect();
    const hudTop = parseFloat(getComputedStyle($('#hud')).paddingTop) || 8;
    const win = document.querySelector(WINDOWS), panel = !win && this.tab !== 'yard';
    root.classList.toggle('coach-docked', !!win);
    root.classList.toggle('coach-panel', panel);

    let app = root.getBoundingClientRect(), t = s.target?.(this), rect = t instanceof Element ? t.getBoundingClientRect() : t;
    const h = card.offsetHeight, aboveDock = dock.top - app.top - h - 8;
    if (win) { // 창: 눌러야 할 곳이 위쪽이면 너구리도 위에, 아니면 아래에 (단계마다 한 번만 정해요)
      if (this.coachSide?.i !== this.coachI) {
        const w = win.getBoundingClientRect();
        this.coachSide = { i: this.coachI, top: !!rect && (rect.top + rect.height / 2 - w.top) / w.height < 0.3 };
      }
      root.classList.toggle('coach-top', this.coachSide.top);
      root.style.setProperty('--coach-space', `${h + (this.coachSide.top ? hudTop : app.bottom - dock.bottom + 4) + 10}px`);
    } else {
      root.classList.remove('coach-top');
      if (panel) root.style.setProperty('--coach-panel', `${h + 14}px`);
    }
    if (t instanceof Element) { // 화면이 줄어 눌러야 할 곳이 가려졌으면 보이게 넘겨요
      const frame = t.closest('.modal-panel, .bag-panel, .dress-items, .mg-panel, .gacha-card, .tab.panel');
      if (frame) { const a = t.getBoundingClientRect(), b = frame.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) t.scrollIntoView({ block: 'nearest' }); }
      rect = t.getBoundingClientRect();
    }

    box.classList.toggle('dim', !rect);
    ring.style.display = rect ? 'block' : 'none';
    if (rect) { // 강조 테두리는 눌러야 할 곳 안쪽에, 그것을 담은 칸 밖으로 나가지 않게
      let { left, top, right, bottom } = rect;
      const holder = t instanceof Element && t.closest('.tabbar, .garden-bed, .modal-panel, .bag-panel, .mg-panel, .gacha-card');
      if (holder) {
        const c = holder.getBoundingClientRect(), m = 8;
        left = Math.max(left + 1, c.left + m); top = Math.max(top + 1, c.top + m); right = Math.min(right - 1, c.right - m); bottom = Math.min(bottom - 1, c.bottom - m);
      }
      Object.assign(ring.style, { left: `${left - app.left}px`, top: `${top - app.top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
    }

    let top;
    if (win) top = this.coachSide.top ? hudTop : app.height - h - (app.bottom - dock.bottom) - 4;
    else if (panel || !rect) top = aboveDock;
    else { // 마당: 위쪽 도토리 창·옆 버튼·독·눌러야 할 곳을 피해 가까운 빈자리로
      const solid = [...document.querySelectorAll('#hud .badge, .side-btn')].map(el => el.getBoundingClientRect()).concat(rect, dock);
      const sides = Math.max(...[...document.querySelectorAll('.side-btn')].map(el => el.getBoundingClientRect().bottom)) - app.top + 10;
      const free = y => y >= hudTop && y + h <= dock.top - app.top - 4
        && solid.every(r => r.bottom <= y + app.top || r.top >= y + app.top + h);
      top = [rect.bottom - app.top + 10, rect.top - app.top - h - 10, sides, aboveDock].find(free) ?? aboveDock;
    }
    // 눌러야 할 곳이 있는 쪽으로 너구리가 서요. 자리가 바뀌면 통통 걸어가요
    const right = !!rect && rect.left + rect.width / 2 - app.left > app.width / 2;
    const spot = `${Math.round(top / 6)}|${right}`;
    if (this.coachSpot !== spot) {
      this.coachSpot = spot;
      card.classList.add('walking');
      clearTimeout(this.coachWalkT);
      this.coachWalkT = setTimeout(() => card.classList.remove('walking'), 520);
    }
    card.classList.toggle('right', right);
    card.style.top = `${Math.round(top)}px`;
  },
};
