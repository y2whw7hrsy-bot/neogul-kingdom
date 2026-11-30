// 뽑기 확률표: 뽑기 규칙(game.drawOne)이 쓰는 데이터(box.items 의 weight)를 그대로 계산해요. UI 에 합쳐서 써요.
import { RARITY, RARITY_ORDER, PITY, itemChance } from './data.js?v=8660a1c135';
import { esc } from './uikit.js?v=8660a1c135';

const pct = v => `${v.toFixed(2)}%`;

export const oddsUI = {
  showOdds() {
    const box = this.currentBox(), rarTag = r => `<span class="rar rar-${r}">${RARITY[r].name}</span>`;
    const items = [...box.items].sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity));
    const grade = RARITY_ORDER.map(r => {
      const list = box.items.filter(it => it.rarity === r);
      return `<tr><td class="rar-cell">${rarTag(r)}</td><td>${list.length}종</td><td>${pct(list.reduce((s, it) => s + itemChance(it), 0))}</td></tr>`;
    }).join('');
    this.modal('캡슐 확률표', `<div class="odds">
      <p><b>${box.name}</b> · 한 번 뽑을 때의 확률이에요. 소수점 셋째 자리에서 반올림해 보여서, 더한 값이 100%와 조금 다를 수 있어요.</p>
      <h4>1. 등급별 총 획득 확률</h4>
      <table><thead><tr><th>등급</th><th>종류</th><th>확률</th></tr></thead><tbody>${grade}</tbody></table>
      <h4>2. 아이템별 획득 확률</h4>
      <table><thead><tr><th>등급</th><th>아이템</th><th>확률</th></tr></thead><tbody>${items.map(it =>
        `<tr><td class="rar-cell">${rarTag(it.rarity)}</td><td>${esc(it.name)}</td><td>${pct(itemChance(it))}</td></tr>`).join('')}</tbody></table>
      <h4>3. 천장 규칙</h4>
      <p>캡슐마다 따로 세며, <b>${PITY}번째 뽑기</b>는 전설 너구리가 확정으로 나와요. 그 뒤에는 처음부터 다시 세요.</p>
      <p><b>도중에 전설이 나와도 천장 카운트는 초기화되지 않아요.</b></p>
      <p>튜토리얼의 무료 뽑기는 노멀 악세서리가 확정이에요. 전설 확정 뽑기권은 전설 너구리가 확정이며, 뽑기 1번으로 세요.</p>
    </div>`);
    document.querySelector('#modal .modal-panel').scrollTop = 0;
  },
};
