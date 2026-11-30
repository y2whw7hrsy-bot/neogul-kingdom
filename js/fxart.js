// 이펙트 도트: 이펙트마다 큰 장식(a) · 작은 장식(b) · 부스러기(c) 세 가지와 반짝임 모양. 외곽선은 자동으로 둘러요.
// 글자 = 팔레트 색 (pixel.js 의 CH 표)
import { Grid, fromMap, CH } from './pixel.js?v=8660a1c135';

const ART = {
  snowman: { // 꼬마 눈사람 · 털장갑
    a: ['....bbb....', '...bbbbb...', '..bbbbbbb..', '...fffff...', '...fkfkf...', '...ffeff...', '..rrrrrrr..', '..fffffrf..', '.ffffbffrf.', '.fffffffhf.', '.ffffbfffh.', '..hhhhhhh..'],
    b: ['...aaa..', '..afaaa.', '..aaaaa.', 'aaaaaaa.', 'aa.aaaa.', '...aaaa.', '..fffff.', '..hfhfh.'], // 털장갑
    c: ['.f.', 'fff', '.f.'] },
  icicle: { // 얼음 조각과 고드름
    a: ['....f....', '...fiq...', '..fiiqd..', '.fiiiqqd.', '.fiiiqqd.', '..iiiqd..', '...iqd...', '....d....'],
    b: ['iiiiiii', 'fi.fi.i', 'fi.fi.q', 'iq.iq..', '.q.i...', '...q...'],
    c: ['..i..', '.ifq.', '..q..'] },
  snowbunny: { // 눈토끼
    a: ['.fh...fh..', '.ffh..ffh.', '.ffh.fffh.', '..fffffh..', '.ffffffffh', 'ffkffffkfh', 'fyfffaffyh', 'ffffffffhh', '.hffffffh.', '..hhhhhh..'],
    b: ['.......', '..vv...', '.vppv..', '.aaffh.', 'ffaffhh', 'fkffkfh', '.hhhhh.'],
    c: ['.d.', 'dfd', '.d.'] },
  lightribbon: { // 빛 리본
    a: ['.......nnn...', '.....nnffnn..', '...nnn....nn.', '..qq.......n.', '.qq...qqqq...', '.q..qqffqqq..', '.qqqq....jj..', '........jj...', '..jjjjjjj....', '.jj..........'],
    b: ['...yy..', '.yyffy.', 'yy...yy', 'j.....j', '.jj....', '..jjjj.'],
    c: ['.n.', 'nfq', '.j.'] },
  prism: { // 빛 조각 수정
    a: ['.....f.....', '....fnq....', '...fnnqq...', '..nnnqqqj..', '..nnqqqjj..', '..nqqqjjl..', '..qqqjjll..', '...qjjll...', '....jll....', '.....l.....'],
    b: ['..y..', '.yfj.', 'yyjjl', '.yjl.', '..l..'],
    c: ['n..', '.q.', '..j'] },
  halo: { // 빛 고리와 별
    a: ['....ggggg....', '..gg.....gg..', '.g..nnnnn..g.', 'g..n.....n..g', 'g..n..f..n..g', '.g..nnnnn..g.', '..gg.....gg..', '....ggggg....'],
    b: ['...q...', '...f...', '.qqfqq.', 'qfffffq', '.qqfqq.', '...f...', '...q...'],
    c: ['.y.', 'yfy', '.y.'] },
  spores: { // 포자 방울
    a: ['...pppp....', '..pfpppp...', '.ppppppo...', '.ppppppo...', '..pppoo.sss', '...ooo.sfss', '.......ssss', '........uu.'],
    b: ['.ss.', 'sfss', 'sssu', '.uu.'],
    c: ['.p.', 'pfo', '.o.'] },
  snail: { // 달팽이와 새싹
    a: ['....uuuu.....', '..uussssu....', '.usuuuussu...', '.usussusu.k.k', '.usuuusssu.s.', '.ussssssu.sss', '..uuuuuuusfks', '.sssssssssss.', '.uuuuuuuuuu..'],
    b: ['pp...pp', 'pfp.pfp', '.pp.pp.', '..ovo..', '...v...', '..www..'],
    c: ['pp.', '.pp', '..v'] },
  sprite: { // 숲 정령
    a: ['.....p.....', '....pvp....', '.....v.....', '...fffff...', '..fffffff..', '.ffkfffkff.', '.fyfffffyf.', '.ffffffffh.', '..fffffhh..', '...h.h.h...'],
    b: ['..aaa..', '.afaaa.', 'aaaafaa', '..ccc..', '..ccc..', '..chh..'],
    c: ['.g.', 'gfp', '.p.'] },
  crumbs: { // 버터 쿠키
    a: ['...us.su...', '..uggsggu..', '.usgsssgsu.', '.ugsaaasgu.', '..saafaas..', '.ugsaaasgu.', '.usgsssgsu.', '..uggsggu..', '...us.su...'],
    b: ['...uuuuu...', '..usssssu..', '.usggggssu.', '.usguuuggs.', '.usgugsugs.', '.usggssugs.', '.ussguuugs.', '..usgggggu.', '...uuuuuu..'],
    c: ['.su...', 'sggu..', '.uu.su', '...suu'] },
  butter: { // 녹는 버터
    a: ['....fffff....', '..ffggggggf..', '.fgfggggggggs', '.sssssssssggs', '.sggggggggssu', '.sgfgggggssuu', '..suuuuuuuuu.', '.....g..g....', '........s....'],
    b: ['..fff..', '.fgggs.', 'fgfggsu', '.gggsu.', '..suu..'],
    c: ['.f.', 'fgs', 'ggs', '.s.'] },
  steam: { // 갓 구운 크루아상과 하트 김
    a: ['......ggggg......', '....ugsfsssgu....', '..ugsgusfsgusgu..', '.usgusgsggsusgsu.', 'usgusggusuggsugsu', 'usuusggsusggsuusu', '.uu..uuuuuuu..uu.', '..g...........g..'],
    b: ['.ff...ff.', 'ffff.ffff', 'ffgfffffh', 'fffffffhh', '.fffffhh.', '..fffhh..', '...ffh...', '....h....', '..ff.....', '...fh....'],
    c: ['...g...', '..ff...', '.ffffh.', 'gfffffg', '.hffhh.', '...g...'] },
  cream: { // 크림 하트
    a: ['.rrr...rrr.', 'ryffr.ryyyr', 'ryfyyryyyyr', 'ryyyyyyyyrr', '.ryyyyyyrr.', '..ryyyyrr..', '...ryyrr...', '....rrr....', '.....r.....'],
    b: ['......v....', '.....aa....', '....afaa...', '.....aa....', '...ffffff..', '..ffcffffh.', '.ffffffchhh', '.hcffffffh.', '..hhhhhhh..'],
    c: ['rr.rr', 'ryryr', '.ryr.', '..r..'] },
  slice: { // 통딸기와 딸기꽃
    a: ['....vpv....', '..vvpvpvv..', '...vvvvv...', '..aarvraa..', '.arfaaaaaa.', '.afagaagaa.', '.agaaaaaaa.', '..aaagaga..', '...aaaaa...', '....aaa....', '.....a.....'],
    b: ['..vvv..', '.aaaaa.', 'aryyyra', 'ayffyra', 'ayfyyra', '.ayyra.', '..ara..', '...a...'],
    c: ['.f.f.', 'ffgff', '.geg.', 'ffgff', '.f.f.'] },
  sprinkle: { // 막대사탕과 알사탕
    a: ['...rrrr....', '..rffaar...', '.rfaffaar..', '.rafaaffr..', '.raffafar..', '..raaffr...', '...rrrr....', '.....cc....', '......cc...', '.......c...'],
    b: ['ll.......ll', '.ll.lll.ll.', '..llfllll..', '..lflllld..', '.ll.lld.ll.', 'll.......ll'],
    c: ['gg....pp', '.gg..pp.', '..g..p..', '.dd.....', '..dd.rr.', '.....r..'] },
  snow: { // 눈 결정
    a: ['......f......', '....i.f.i....', '.i...ifi...i.', '..f...f...f..', '...i..i..i...', '.i..f.f.f..i.', 'fffifffffifff', '.i..f.f.f..i.', '...i..i..i...', '..f...f...f..', '.i...ifi...i.', '....i.f.i....', '......f......'],
    b: ['...f...', '.i.f.i.', '..fif..', 'ffififf', '..fif..', '.i.f.i.', '...f...'],
    c: ['.i.', 'ifi', '.i.'] },
  gift: { // 선물 상자와 지팡이 사탕
    a: ['..gg...gg..', '.g..g.g..g.', '..ggsgsgg..', 'rrrrrgrrrrr', 'afaaagaaaaa', '.aaaagaaaa.', '.afaagaaaa.', '.aaaagaaaa.', '.aaaagaaaa.'],
    b: ['..aa.aa..', '...aaa...', 'ppppappoo', 'ovvvavvvv', '.vpvavvv.', '.vpvavvv.', '.vvvavvv.'],
    c: ['..aff..', '.a..fa.', '.f...f.', '.a...a.', '.f.....', '.a.....', '.f.....'] },
  bauble: { // 장식볼과 호랑가시
    a: ['.....w.....', '....sgs....', '....uuu....', '...aaaaa...', '..afraaaa..', '.affaaaaaa.', '.gsgsgsgsg.', '.aaaaaaaaa.', '..aaaaaaa..', '...aaaaa...'],
    b: ['....w....', '...sus...', '..ggggg..', '.gffgggs.', '.rarararr', '.ggggggs.', '..gggss..', '...sss...'],
    c: ['vv....vv', 'vpv..vpv', '.vpvvpv.', '..vaav..', '..aaaa..'] },
  spark: { // 모닥불 불꽃
    a: ['......e....', '.....ee....', '....eaee...', '...eaee..e.', '..eaeeeeae.', '..aeegeeae.', '.aeegggeea.', '.aegffggea.', '..aegffgea.', '...aeggea..', '....aaaa...'],
    b: ['...e..', '..ee..', '.aege.', '.egge.', '.egfg.', '..ee..'],
    c: ['.g.', 'gfe', '.e.'] },
  maple: { // 단풍잎과 도토리
    a: ['.....a.....', '....aea....', '.a..eee..a.', '.aeaegeaea.', '..eegegee..', 'aeeeegeeeea', '.aeggggeea.', '..eeegeee..', '.....z.....', '......z....'],
    b: ['...a...', '.a.a.a.', '.aaraa.', 'aaarraa', '.aara..', '...z...'],
    c: ['...w...', '.wwbww.', 'wbwbwbw', '.tsttw.', '.tsttw.', '..ttw..'] },
  marsh: { // 구운 마시멜로
    a: ['..ffffff...', '.fffffffh..', '.ffffffsu..', '.fffffsuu..', '..fffsuu...', '...suuw....', '......ww...', '.......ww..', '........ww.'],
    b: ['.ffff..', 'ffffffh', 'fffffhh', 'fssffhu', '.suuuu.'],
    c: ['..e..', '.ege.', 'egfge', '.ege.', '..e..'] },
  comet: { // 별똥별
    a: ['..........ggg..', '.........ggfgg.', '........igfffg.', '......iijggfg..', '....iijj.ggg...', '..lljj.ii......', '.ll..ii........', 'l..jj..........', '..l............'],
    b: ['.....j.....', '....jfj....', '....jfj....', 'jjjjjfjjjjj', '.jjfffjjjl.', '..ljjjjjl..', '..jjjljjj..', '.jjl...ljj.', '.l.......l.'],
    c: ['.f.', 'fgf', '.f.'] },
  planet: { // 고리 행성 · 달 · 꼬마 로켓
    a: ['.....llllll....', '....ljjjjlll...', '...ljfjjllllgg.', '...ljjjlllgggg.', '..gllllgggggd..', '.ggggggggllld..', 'gg..lllllldd...', '.....ddddd.....'],
    b: ['..ssss..', '.sggfss.', 'sggssggs', 'sgfsgsgs', 'sggggssu', '.sssssu.', '..uuuu..'],
    c: ['...a...', '..fff..', '..fif..', '..fff..', '.afffa.', 'aa.f.aa', '...g...', '...e...'] },
  crescent: { // 초승달과 별
    a: ['.....ggg...', '...ggfg....', '..ggfs.....', '.ggfs......', '.ggs.......', '.ggs.......', '.gggs......', '.sggss...g.', '..sgggssgg.', '...sgggggs.', '.....ssss..'],
    b: ['....g....', '...gfg...', 'ggggfgggg', '.sgfffgs.', '..ggggg..', '..gs.sg..', '.s.....s.'],
    c: ['.j.', 'jfj', '.j.'] },
  glowbug: { // 반딧불이
    a: ['.ii...ii.', 'ifqi.iqfi', '.iqqbqqi.', '..iibii..', '...bbb...', '..pgggp..', '.pgffggp.', '.pgggssp.', '..psspp..'],
    b: ['..ppp..', '.pggsp.', 'pgffgsp', 'pgffggp', 'psggggp', '.psssp.', '..ppp..'],
    c: ['.g.', 'gfg', '.g.'] },
  dandelion: { // 민들레와 클로버
    a: ['.....f.....', '..f.fcf.f..', '.f.chfhc.f.', '..chfffhc..', 'ffhffsffhff', '..chfsfhc..', '.f.chshc.f.', '..f..o..f..', '.....o.....', '....oo.....'],
    b: ['f.f.f', '.fff.', '..h..', '..w..', '..w..'],
    c: ['pp.pp', 'pfopp', '.ovo.', 'ppopp', 'pp.pv'] },
  dew: { // 이슬과 잎
    a: ['.....q.....', '....qq.....', '....qfq....', '...qfqqq...', '..qffqqqi..', '.qqfqqqqii.', '.qqqqqqqid.', '.iqqqqqiid.', '..iiiiidd..', '...ddddd...'],
    b: ['..q..', '.qfq.', 'qfqqi', 'qqqid', '.idd.'],
    c: ['.....pp', '..pppop', '.ppoppp', 'ppopvp.', '.opv...', 'v......'] },
};
// 반짝임 모양 (X = 색): S 큰 네 갈래 별, P 작은 점별, R 동그라미, N 음표
const GLINT = {
  S: ['...X...', '...X...', '..XfX..', 'XXfffXX', '..XfX..', '...X...', '...X...'],
  P: ['.X.', 'XfX', '.X.'],
  R: ['.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'],
  N: ['..XXX', '..X.X', '..X..', 'XXX..', 'XXX..'],
};

// part: 'a' | 'b' | 'c' 또는 반짝임 '모양:색글자' (예: 'S:g')
export function fxGrid(art, part, soft) {
  const [shape, color] = part.split(':');
  const m = fromMap(color ? GLINT[shape].map(r => r.replace(/X/g, color)) : ART[art][part]);
  const g = new Grid(m.w + 2, m.h + 2);
  g.blit(m, 1, 1);
  if (!color || shape !== 'P') g.selout(color ? () => CH[color === 'f' ? 'h' : color] : soft);
  return g;
}
// 목록·뽑기에서 보이는 모습: 세 장식과 반짝임을 모아서
export function fxIcon(art, soft) {
  const g = new Grid(32, 28), put = (part, cx, cy) => { const p = fxGrid(art, part, soft); g.blit(p, Math.max(0, Math.min(32 - p.w, Math.round(cx - p.w / 2))), Math.max(0, Math.min(28 - p.h, Math.round(cy - p.h / 2)))); };
  put('a', 10, 17); put('b', 23, 8); put('c', 25, 22); put('S:g', 6, 4); put('P:f', 17, 3);
  return g;
}
