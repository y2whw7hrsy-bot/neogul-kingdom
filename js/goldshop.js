// 황금 상점: 30일마다 바뀌는 복각 캡슐 1종의 전설 너구리를 황금 도토리 티켓으로 만나요.
// goldRules 는 Game 에, goldUI 는 UI 에 합쳐서 써요.
import { BOXES, GOLD_NAME, GOLD_SHOP, PAST_BOXES, SEASONS, SEASON_DAYS, SEASON_EPOCH } from './data.js?v=99bd234a80';
import { itemURL, iconURL, goodURL } from './sprites.js?v=99bd234a80';
import { img, esc } from './uikit.js?v=99bd234a80';

const DAY = 86400000;
const legendOf = box => box.items.find(it => it.rarity === 'legend');

export const goldRules = {
  // 지금 진열된 복각 캡슐과 교체까지 남은 날 (기기 시간이 바뀌면 자동으로 따라가요)
  revival(now = Date.now()) {
    const { epoch, days } = GOLD_SHOP, len = days * DAY;
    // 지나간 캡슐만: 예전 캡슐 + 이미 끝난 시즌 (다음 시즌이 시작돼야 '끝난' 거예요)
    const passed = Math.max(0, Math.min(SEASONS.length - 1, Math.floor((now - SEASON_EPOCH) / (SEASON_DAYS * DAY))));
    const rotation = [...PAST_BOXES, ...SEASONS.slice(0, passed).flatMap(s => s.boxIds)];
    const k = Math.floor((now - epoch) / len), n = rotation.length;
    return {
      box: BOXES.find(b => b.id === rotation[((k % n) + n) % n]),
      daysLeft: Math.ceil((epoch + (k + 1) * len - now) / DAY),
      only: n === 1, // 지나간 캡슐이 하나뿐이면 교체 날짜를 보여 주지 않아요
    };
  },
  goldTicketCount(boxId) { return this.state.goldTickets[boxId] || 0; },
  // 티켓 구매: 지금 진열된 캡슐 것만, 황금 도토리 차감
  buyGoldTicket(boxId) {
    const st = this.state;
    if (this.revival().box.id !== boxId) { this.toast('진열된 캡슐이 바뀌었어요'); return false; }
    if (st.gold < GOLD_SHOP.price) { this.toast(`${GOLD_NAME}가 모자라요`); return false; }
    st.gold -= GOLD_SHOP.price;
    st.goldTickets[boxId] = this.goldTicketCount(boxId) + 1;
    this.save();
    this.emit();
    return true;
  },
  // 티켓 사용: 그 캡슐의 전설 너구리 확정 지급 (뽑기 천장에는 영향 없음). 교체된 뒤에도 쓸 수 있어요
  useGoldTicket(boxId) {
    const st = this.state, box = BOXES.find(b => b.id === boxId);
    if (!box || !this.goldTicketCount(boxId)) return null;
    if (!--st.goldTickets[boxId]) delete st.goldTickets[boxId];
    const results = [this.receive(legendOf(box))];
    this.save();
    this.emit();
    return { box, results };
  },
};

export const goldUI = {
  showGoldShop() {
    const g = this.game, { box, daysLeft, only } = g.revival(), it = legendOf(box);
    const have = g.state.gold, lack = GOLD_SHOP.price - have, gold = img(goodURL('goldacorn', 2), 'ico-gold');
    const tickets = Object.entries(g.state.goldTickets).map(([id, n]) => {
      const b = BOXES.find(x => x.id === id);
      return b ? `<button class="btn legend" data-act="gold-use" data-id="${id}">${esc(legendOf(b).name)} 티켓 사용 · ${n}장</button>` : '';
    }).join('');
    this.modal('황금 상점', `
      <div class="gold-top">${only ? '<span></span>' : `<span class="gold-dday">교체까지 D-${daysLeft}</span>`}<span class="gold-have">${gold}<b>${have}</b></span></div>
      <div class="card gold-card">
        <small>복각 캡슐</small><b>${box.name}</b>
        ${img(itemURL(it, 4), 'gold-pic')}
        <span class="rar rar-legend">전설</span><b>${it.name}</b>
        <small>${g.owned(it.id) ? `함께하는 친구예요 · x${g.count(it.id)}` : '아직 만나지 못한 친구예요'}</small>
      </div>
      <button class="btn warm" data-act="gold-buy" data-id="${box.id}" ${lack > 0 ? 'disabled' : ''}>복각 전설 확정 티켓 · ${gold}${GOLD_SHOP.price}</button>
      ${lack > 0 ? `<p class="sub center-text">${GOLD_NAME}가 ${lack}개 모자라요.</p>` : ''}
      ${tickets ? `<p class="row-label">가진 티켓</p>${tickets}` : ''}`);
  },
  buyGoldTicket(boxId) {
    if (!this.game.buyGoldTicket(boxId)) return this.showGoldShop();
    const box = BOXES.find(b => b.id === boxId);
    this.closeModal();
    this.showTicket(box.name, legendOf(box).name, GOLD_SHOP.price);
  },
  useGoldTicket(boxId) {
    const res = this.game.useGoldTicket(boxId);
    if (!res) return;
    this.closeModal();
    this.revealPull(res, 1, false, true);
  },
  // 상점의 반짝이는 입장 버튼
  goldButtonHTML() {
    const star = n => img(iconURL('ui', 'sparkle', 2), `gold-star s${n}`);
    return `<button class="gold-tab" data-act="gold-shop" aria-label="황금 상점">${img(goodURL('goldacorn', 3), 'gold-tab-ico')}${star(1)}${star(2)}${star(3)}${star(4)}</button>`;
  },
};
