// 갤럭시(안드로이드) '뒤로 가기': 열린 창이 있으면 게임에서 나가지 않고 맨 위 창만 닫아요.
// 창이 하나 열릴 때마다 방문 기록을 한 칸 쌓고, 뒤로 가기가 그 칸을 쓰면 창을 닫아요. X로 닫으면 칸도 함께 치워요.
// 크롬은 손으로 누르지 않고 쌓은 칸을 건너뛰므로, 칸은 누른 직후에만 쌓아요.
import { $ } from './uikit.js?v=d8438bb0bf';

export function initBackNav(ui) {
  if (!/Android/i.test(navigator.userAgent)) return; // 아이폰은 그대로
  const shown = s => !!document.querySelector(s);
  // [열려 있는지, 닫기] — 화면에서 위에 있는 것부터
  const LAYERS = [
    [() => shown('#ticket'), () => { ui.closeTicket(); ui.showGoldShop(); }],
    [() => shown('#modal.show'), () => ui.closeModal()],
    [() => shown('#parade.show'), () => ui.closeParade()],
    [() => shown('#gacha.show'), () => { if (shown('#gacha .gacha-card.show')) ui.closeGacha(); }], // 캡슐이 열리는 중에는 기다려요
    [() => shown('#fishing.show'), () => ui.closeFishing()],
    [() => shown('#bag.show'), () => ui.closeBag()],
    [() => shown('#dress.show'), () => ui.onAct('dress-close', {})],
    [() => ui.tab === 'gacha' && !!ui.boxId, () => ui.openBox(null)],          // 캡슐 안 → 캡슐 목록
    [() => ui.tab === 'room' && ui.room.i != null, () => ui.onAct('room-back', {})], // 방 안 → 방 목록
  ];
  // 튜토리얼 중에는 창을 닫지 않고, 실수로 나가지 않게 한 칸만 지켜요
  const count = () => (ui.coachI != null ? 1 : LAYERS.filter(([open]) => open()).length);

  let depth = history.state?.back || 0; // 우리가 쌓은 칸 수
  let skip = false;                     // 칸을 스스로 치우는 중
  const trim = () => { // 창이 닫혔으면 남는 칸을 치워요
    const n = count();
    if (skip || depth <= n) return;
    skip = true;
    history.go(n - depth);
    depth = n;
  };
  const grow = () => { // 새로 열린 만큼 칸을 쌓아요
    if (skip) return;
    for (const n = count(); depth < n; depth++) history.pushState({ back: depth + 1 }, '');
    trim();
  };

  window.addEventListener('popstate', e => {
    depth = e.state?.back || 0;
    if (skip) { skip = false; return; }
    if (ui.coachI != null) return;
    const top = LAYERS.find(([open]) => open());
    if (top) top[1]();
  });
  for (const type of ['pointerup', 'click', 'keyup']) window.addEventListener(type, () => setTimeout(grow, 0), true);
  // 시간이 지나 저절로 닫히는 창도 있어요
  new MutationObserver(trim).observe($('#app'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  trim(); // 새로고침 전에 남은 칸 정리
}
