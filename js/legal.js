// 법적 고지: 라이선스·크레딧, 이용약관, 개인정보처리방침, 앱 정보 푸터. UI 에 합쳐서 써요 (this = ui).
// ※ 약관·방침은 출시 전 검토가 필요한 초안이에요. 앱 정보는 config.js 에서 바꿔요.
import { APP, LIBRARIES } from './config.js?v=28451249e5';
import { $, esc } from './uikit.js?v=28451249e5';

const OFL = `SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide development of collaborative font projects, to support the font creation efforts of academic and linguistic communities, and to provide a free and open framework in which fonts may be shared and improved in partnership with others.

The OFL allows the licensed fonts to be used, studied, modified and redistributed freely as long as they are not sold by themselves. The fonts, including any derivative works, can be bundled, embedded, redistributed and/or sold with any software provided that any reserved names are not used by derivative works. The fonts and derivatives, however, cannot be released under any other type of license. The requirement for fonts to remain under this license does not apply to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright Holder(s) under this license and clearly marked as such. This may include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the copyright statement(s).

"Original Version" refers to the collection of Font Software components as distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting, or substituting -- in part or in whole -- any of the components of the Original Version, by changing formats or by porting the Font Software to a new environment.

"Author" refers to any designer, engineer, programmer, technical writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license. These can be included either as stand-alone text files, human-readable headers or in the appropriate machine-readable metadata fields within text or binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission is granted by the corresponding Copyright Holder. This restriction only applies to the primary font name as presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font Software shall not be used to promote, endorse or advertise any Modified Version, except to acknowledge the contribution(s) of the Copyright Holder(s) and the Author(s) or with their explicit written permission.

5) The Font Software, modified or unmodified, in part or in whole, must be distributed entirely under this license, and must not be distributed under any other license. The requirement for fonts to remain under this license does not apply to any document created using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM OTHER DEALINGS IN THE FONT SOFTWARE.`;

const section = (title, ...lines) => `<h4>${title}</h4>${lines.map(l => (Array.isArray(l) ? `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${l}</p>`)).join('')}`;
const mail = () => esc(APP.contactEmail);

const DOCS = {
  licenses: () => ['오픈소스 및 폰트 라이선스', `
    ${section('폰트', ['사용 폰트: Cafe24 Ssurround (카페24 써라운드)', '저작권자: Copyright (c) Cafe24 Corp. All rights reserved.', '라이선스: SIL Open Font License 1.1 (OFL)'])}
    <pre>Copyright © Cafe24 Corp.
with Reserved Font Name Cafe24 Ssurround.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org

${OFL}</pre>
    ${section('오픈소스 라이브러리', LIBRARIES.length
      ? LIBRARIES.map(l => `${esc(l.name)} · ${esc(l.license)}${l.copyright ? ` · ${esc(l.copyright)}` : ''}`)
      : '이 게임은 외부 자바스크립트 라이브러리 없이 HTML·CSS·JavaScript로 만들었어요. 함께 담긴 오픈소스 라이브러리가 없어요.')}`],

  terms: () => ['이용약관', `<p>시행일: ${esc(APP.effectiveDate)} (초안)</p>
    ${section('1. 목적', `이 약관은 ${esc(APP.developer)}(이하 "운영자")가 제공하는 게임 "${esc(APP.name)}"(이하 "게임")의 이용 조건을 정합니다.`)}
    ${section('2. 서비스 내용', '게임은 너구리를 모으고 마당과 방을 꾸미는 놀이입니다. 회원 가입 없이 이용합니다.')}
    ${section('3. 게임 데이터', '놀이 기록(도토리, 아이템, 너구리, 닉네임 등)은 이용자의 기기에만 저장됩니다. 앱 삭제, 브라우저 데이터 삭제, 기기 변경, "처음부터 다시 하기"를 하면 기록이 사라지며 운영자는 복구할 수 없습니다.')}
    ${section('4. 게임 속 재화와 아이템', '도토리, 황금 도토리, 아이템은 게임 안에서만 쓰며 현금으로 바꾸거나 다른 사람에게 넘길 수 없습니다. 현재 게임에는 유료 결제가 없습니다. 뽑기 확률은 뽑기 화면의 "?" 버튼에서 확인할 수 있습니다.')}
    ${section('5. 이용자의 의무', ['게임을 변조하거나 비정상적인 방법으로 이용하지 않습니다.', '운영자나 다른 사람의 권리를 침해하지 않습니다.'])}
    ${section('6. 저작권', '게임의 그림, 글, 프로그램의 권리는 운영자 또는 해당 권리자에게 있습니다. 글꼴 등 외부 자료는 각 라이선스를 따릅니다.')}
    ${section('7. 변경과 중단', '운영자는 게임의 내용을 바꾸거나 제공을 중단할 수 있으며, 중요한 변경은 게임 안 공지로 알립니다.')}
    ${section('8. 책임의 제한', '운영자는 관련 법령이 허용하는 범위에서, 기기 문제나 이용자의 행동으로 생긴 데이터 손실에 책임지지 않습니다. 이 약관은 대한민국 법을 따릅니다.')}
    ${section('9. 문의', mail())}`],

  privacy: () => ['개인정보처리방침', `<p>시행일: ${esc(APP.effectiveDate)} (초안)</p>
    ${section('1. 수집하는 개인정보', `${esc(APP.developer)}는 회원 가입을 받지 않으며, 이용자의 개인정보를 운영자 서버로 수집하거나 전송하지 않습니다.`)}
    ${section('2. 기기에 저장하는 정보', '게임 진행을 위해 아래 정보를 이용자의 기기 안(localStorage 또는 앱 저장소)에만 저장합니다.', ['놀이 기록: 재화, 아이템, 너구리, 방·텃밭 상태, 출석·퀘스트 기록', '이용자가 지은 닉네임과 너구리 별명', '게임 파일의 임시 저장(오프라인 실행용 캐시)'])}
    ${section('3. 외부 연결', '글꼴 파일이 앱에 담겨 있지 않으면 외부 파일 서버(jsDelivr)에서 내려받습니다. 이때 접속 IP, 기기·브라우저 정보가 해당 서버에 전달될 수 있으며, 그 처리는 해당 서비스의 방침을 따릅니다.')}
    ${section('4. 제3자 제공·광고·분석', '운영자는 개인정보를 제3자에게 제공하지 않으며, 광고나 이용 분석 도구를 사용하지 않습니다.')}
    ${section('5. 보관과 삭제', '저장된 정보는 이용자가 직접 지울 수 있습니다. 설정의 "처음부터 다시 하기"를 누르거나 앱(브라우저 데이터)을 삭제하면 사라집니다.')}
    ${section('6. 어린이', '게임은 개인정보를 수집하지 않습니다. 닉네임에는 실명이나 연락처를 쓰지 말아 주세요.')}
    ${section('7. 변경 안내', '서버 저장, 광고, 결제 등 기능이 추가되면 이 방침을 먼저 고치고 게임 안 공지로 알립니다.')}
    ${section('8. 문의', mail())}`],
};

export const legalUI = {
  showLegal(id) {
    const url = id === 'terms' ? APP.termsUrl : id === 'privacy' ? APP.privacyUrl : '';
    if (url) { window.open(url, '_blank', 'noopener'); return; }
    const [title, html] = DOCS[id]();
    this.modal(title, `<div class="legal-doc">${html}</div><button class="btn" data-act="settings">설정으로 돌아가기</button>`);
    $('#modal .modal-panel').scrollTop = 0;
  },
  // 설정 창의 법적 고지 버튼과 맨 아래 앱 정보
  legalHTML() {
    return `<p class="row-label">정보</p><div class="legal-btns">
      <button class="btn" data-act="legal" data-id="licenses">오픈소스 및 폰트 라이선스</button>
      <button class="btn" data-act="legal" data-id="terms">이용약관</button>
      <button class="btn" data-act="legal" data-id="privacy">개인정보처리방침</button></div>`;
  },
  footHTML() {
    return `<footer class="app-foot">Ver ${esc(APP.version)}<br>${esc(APP.copyright)}<br>문의 ${mail()}</footer>`;
  },
};
