// 세밀한 도트(너구리 도트의 2배 해상도): 캡슐 아이템과 낚시·텃밭·산책 물건.
// 글자 한 칸이 색 하나예요 (pixel.js 의 CH 표). 외곽선은 자동으로 둘러요.
import { PAL } from './palette.js?v=28451249e5';
import { Grid, fromMap } from './pixel.js?v=28451249e5';

/* ───────── 악세서리: top = 56×48 너구리 그림에서 놓이는 윗줄, dx = 가운데에서 옮김 ───────── */
export const HD_ACC = {
  // 크리스마스
  holly: { top: 5, dx: 9, map: [
    '.vv......vv.', 'vopv....vpov', 'voopv..vpoov', '.vooovvooov.', '..vvvaavvv..', '....aafaa...', '...aaaaaaa..', '....aa.aa...'] },
  antler: { top: 0, dx: 0, map: [
    '.ww..........................ww.', 'wtw..ww..................ww..wtw', 'wtw.wtw..................wtw.wtw', '.wtwwtw..................wtwwtw.',
    '..wtttw..................wtttw..', '...wttwww..............wwwttw...', '....wttttw............wttttw....', '.....wwttw....aaaa....wttww.....',
    '.......wtwaaaafaaaaaaawtw.......', '.......wwaaaaaaaaaaaaaaww.......'] },
  scarf: { top: 30, dx: 0, map: [
    '..aaaaffaaaaffaaaaffaaaa..', 'aaaaaaffaaaaffaaaaffaaaaaa', 'aaaaaaffaaaaffaaaaffaaaaaa', '..vvvvffvvvvffvvvvffvvvv..',
    '..................aaaaaa..', '..................ffffff..', '..................aaaaaa..', '..................vvvvvv..', '..................f.f.f...'] },
  bell: { top: 30, dx: 0, map: [
    'aaa................aaa', '.aaaaaa........aaaaaa.', '....aaaaaaggaaaaaa....', '.........gffg.........', '........gfgggg........', '.......gggggggg.......', '.......sssksssss......', '..........kk..........'] },
  santa: { top: 0, dx: 1, map: [
    '.................ffff....', '..........aaaaaaffffff...', '........aaraaaaaaaffff...', '......aaraaaaaaaaaaff....', '.....aaraaaaaaaaaaa......',
    '....aaraaaaaaaaaaaaa.....', '...aaaaaaaaaaaaaaaaaa....', '..ffffffffffffffffffff...', '.fffhfffffhfffffhfffffff.', '..ffffffffffffffffffff...'] },
  // 크루아상 (빵집)
  kerchief: { top: 3, dx: 0, map: [
    '.........sssssss.........', '......ssscsssssssss......', '....sscssssssssssssss....', '...sscsssssssssssssssss..', '..ssssssssssssssssssssss.',
    '.teteteteteteteteteteteet', '.tttttttttttttttttttttttt', '......................ts.', '.......................ts'] },
  crpin: { top: 4, dx: 9, map: [
    '......wwwwwww......', '....wwwggggswww....', '..wwgswgsssswsgww..', '.wgssswsssssswssgw.', 'wsssswuusssuuwsssuw', 'wusuwuuuuuuuuuwuuuw', 'wuuuww.......wwuuuw', '.wuw...........wuw.'] },
  straw: { top: 0, dx: 0, map: [
    '.....................g.g.....',
    '..........sssssssss..gsg.....',
    '........ssgsgsgsgsgsssg......',
    '..f....sgsssssssssssgs.......',
    '.fgf...rrrrrrrrrrrrrrraa.aa..',
    '..f....aaaaaaaaaaaaaaaafafa..',
    '....ssssssssssssssssssaaaaa..',
    '.ssgsgsgsgsgsgsgsgsgsgsaaaas.',
    'ssssssssssssssssssssssssssass',
    'ttutuuttutuuttutuuttutuuttutt',
    '..f.......f.......f.......f..'] },
  bakescarf: { top: 30, dx: 0, map: [
    '..cccccccccccccccccccccc..',
    'frrfrrfrrfrrfrrfrrfrrfrrfr',
    'aaaaaaaaaaaaaaaaaaaaaaaaaa',
    '..cccccccccuggguccccccccc.',
    '....rrfrrugsusugurrfrr....',
    '.......ccugu.f.ugucc......',
    '.........rrfrrfrr.........',
    '..........ccccc...........',
    '...........aaa............',
    '..........g.g.g...........'] },
  toque: { top: 0, dx: 0, map: [
    '.........ffffff.........',
    '....fffffffffffffffh....',
    '..ffffffffffffffffffhh..',
    '.ffffffhffffffffhffffhh.',
    '.fffffffhffffffhfffffhh.',
    '..ffffffffffffffffffhh..',
    '....hffffffffffffffh....',
    '.....ffhffhffhffhff.....',
    '.....ffhffhffhffhff.....',
    '.....ffhffhffhffhff.....',
    '.....ggggggggggggss.....'] },
  // 딸기
  berrypin: { top: 4, dx: 9, map: [
    '...vv.vv...', '..vpvvvpv..', '.aaavvvaaa.', 'aagaaaaagaa', 'aaaaagaaaaa', '.agaaaaaga.', '..aaagaaa..', '....aaa....'] },
  cherry: { top: 3, dx: 9, map: [
    '........vpp.', '.......vvpv.', '......v.v...', '.....v...v..', '...aav...aa.', '..afaa..afaa', '..aaaa..aaaa', '...aa....aa.'] },
  lace: { top: 5, dx: 0, map: [
    '...r..r..r..r..r..r..r...', '..rfrrfrrfrrfrrfrrfrrfr..', '.rfffffffffffffffffffffr.', 'rrrrrrrrrrrrrrrrrrrrrrrrr', 'aa.....................aa', 'a.a...................a.a'] },
  leafhat: { top: 0, dx: 0, map: [
    '..........vv..........', '..........vpv.........', '....vv....vv....vv....', '...vppvv.vppv.vvppv...', '....vpppvppppvpppv....',
    '..vvvvppppppppppvvvv..', '.vpppppppooppppppppv..', '..vvvooooooooooovvv...', '.....aaaaaaaaaaaa.....', '....aagaaagaaagaaa....'] },
  cakecrown: { top: 0, dx: 0, map: [
    '.........aa.........', '........afaa........', '....g...aaaa...g....', '...ggg..ffff..ggg...', '..ffffffffffffffff..',
    '..frffrfffrfffrffr..', '..ssssssssssssssss..', '..rrrrrrrrrrrrrrrr..', '..ggfgggfgggfggfgg..', '..gggggggggggggggg..'] },
  // 모닥불
  marshpin: { top: 3, dx: 9, map: ['..ffff.....', '.ffffff....', '.fhfffs....', '.fhffss....', '..fsss.....', '.....ww....', '......ww...', '.......ww..'] },
  rangerhat: { top: 0, dx: 0, map: [
    '..........vvvvvvvv..........', '.........voopooooov.........', '........voopooooooov........', '........vooooooooooov.......', '........bbbbbbggbbbbb.......',
    '........wwwwwwggwwwww.......', '...vvvvvvvvvvvvvvvvvvvvvv...', '.vvooooooooooooooooooooooov.', '...vvvvvvvvvvvvvvvvvvvvvv...'] },
  plaidscarf: { top: 30, dx: 0, map: [
    '..oooossoooossoooossoooo..', 'ossssvvssssvvssssvvssssvso', 'oooossoooossoooossoooossoo', '..vvvvvv..ossoos..vvvvvv..', '..........sooosso.........', '.........ossoooosso.......', '.........s.s.s.s.s........'] },
  pinepin: { top: 3, dx: -10, map: ['.vv...vv.', 'vopv.vpov', '.vvvbvvv.', '...bwb...', '..bwtwb..', '..wtbtw..', '..bwtwb..', '...wbw...', '....b....'] },
  twigcrown: { top: 0, dx: 0, map: [
    '....e.........g.........e....', '...ege.......ege.......ege...', '....w....w....w....w....w....', '..w.w...ww....w....ww...w.w..', '..bwwb.bww...bwb...wwb.bwwb..',
    'bwwbwwwwbwwwwwbwwwwwbwwwwbwwb', '.bbwbbbbwbbbbbwbbbbbwbbbbwbb.'] },
  // 은하수
  starpins: { top: 3, dx: 9, map: ['.....g.....', '....ggg....', '..gggfggg..', '...ggggg...', '...gg.gg...', '.l.......d.', 'lfl.....dqd', '.l.......d.'] },
  goggles: { top: 7, dx: 0, map: [
    '....dddddd......dddddd....', '...dqqqqqqd....dqqqqqqd...', 'lllqfqqqqqqllllqfqqqqqqlll', '...dqqqqqqd....dqqqqqqd...', '....dddddd......dddddd....'] },
  cometbow: { top: 30, dx: 0, map: [
    '.llll.............llll.', 'llfllll....g....llllfll', 'lllllllllgggggllllllllll', 'llllll....ggg....llllll', '.ddd......g.g......ddd.'] },
  planetband: { top: 2, dx: 0, map: [
    '..eee..................qqq..', '.eesee................qqfqq.', 'sssssss..............lllllll', '.eeeee................qqqqq.', '...d....................d...',
    '....d..................d....', '.....d................d.....', '......ddddddddddddddddd.....', '......llllllllllllllll......'] },
  wizard: { top: 0, dx: 1, map: [
    '..............dd..........', '.............dddd.........', '............ddgddd........', '...........ddddddd........', '..........ddddddgdd.......', '.........dgdddddddd.......',
    '........ddddddddddddd.....', '.......gggggggggggggg.....', '..llllllllllllllllllllll..', '.dddddddddddddddddddddddd.'] },
  // 반딧불
  cloverpin: { top: 3, dx: -10, map: ['.pp...pp.', 'pfpp.pppp', 'ppppopppp', '..ppopp..', '..ppopp..', 'ppppopppp', 'pppp.pppp', '.pp.v.pp.', '.....v...'] },
  dragonfly: { top: 4, dx: 9, map: ['qq.....qq', 'qfqq.qqfq', '.qqqvqqq.', '..qqvqq..', '.qqqvqqq.', 'qq..v..qq', '....v....', '....g....'] },
  lotushat: { top: 0, dx: 0, map: [
    '.................rr.......', '................rfrr......', '..........vvvvvvvrrvv.....', '.......vvpppppppppppvvv...', '....vvppppppoppppppppppvv.', '..vppppoooppopppooopppppv.', '.vpppppppppooopppppppppv..', '..vvvvpppppppppppppvvvv...', '......vvvvvvv..vvvvv......'] },
  flowerlei: { top: 30, dx: 0, map: [
    '.rr................rr.', 'rgrpp.............prgr', '.rr.pffpp.....ppffprr.', '....fggf.pllp.fggf....', '.....ffpplggllpff.....', '.........pllp.........'] },
  glowtiara: { top: 0, dx: 0, map: [
    '....gg.......gg.......gg....', '...gffg.....gffg.....gffg...', '....gg.......gg.......gg....', '....v....gg..v..gg....v.....', '....v...gffg.v.gffg...v.....', '....vv...gg..v..gg...vv.....',
    '.....v....v..v..v....v......', '..ovvovvvvovvvvvovvvvovvo...', '...ooooooooooooooooooooo....'] },
  // 눈꽃
  earmuff: { top: 5, dx: 0, map: [
    '........dddddddddd........', '.....ddd..........ddd.....', '...dd................dd...', '.iii..................iii.', 'ifffi................ifffi', 'ffffi................iffff', 'fffii................iifff', 'ifiid................diifi', '.ddd..................ddd.'] },
  knitcap: { top: 0, dx: 0, map: [
    '..........ffff..........', '.........ffifff.........', '..........fffi..........', '.......dddddddddd.......', '.....ddiidiidiidiid.....', '....dfdfdfdfdfdfdfdd....', '...dddddddddddddddddd...', '..iiiiiiiiiiiiiiiiiiii..', '..idididididididididid..', '..iiiiiiiiiiiiiiiiiiii..'] },
  mittens: { top: 30, dx: 0, map: [
    '.dd..................dd.', '..ddddd..........ddddd..', '......dddddddddddd......', '.......d........d.......', '.....aaaa......aaaa.....', '....afaaaaa..aaafaaa....', '....aaaaaaa..aaaaaaa....', '.....fffff....fffff.....'] },
  crystalpin: { top: 2, dx: 10, map: [
    '.....f.....', '....fiq....', '.f..iqd..f.', 'fiq.iqd.fiq', 'iqd.iqd.iqd', '.qd.iqd.qd.', '..diiqdd...', '...ddddd...'] },
  icecrown: { top: 0, dx: 0, map: [
    '............ff............', '...........fiqd...........', '....f......iiqd......f....', '...fiq.....iiqd.....fiq...', '...iqd..f..iiqd..f..iqd...', '...iqd.fiq.iiqd.fiq.iqd...', '..iiqdiiqdiiiqddiiqdiiqd..', '..ffiffiffiffiffiffiffif..', '..dddddddddddddddddddddd..'] },
  snowhood: { top: 0, dx: 0, map: [
    '...........fff...........', '..........ffffh..........', '...........fhh...........', '.......iiiiiiiiiii.......', '.....iiffiiiiiiffiii.....', '....iiffffiiiiffffiii....', '...diiiffiiiiiiffiiiid...', '..ffffffffffffffffffffh..', '.ffhffffhffffhffffhffffh.', '..fhh..fhh..fhh..fhh..h..'] },
  // 오로라
  prismpin: { top: 3, dx: 10, map: [
    '....n....', '...nfq...', '..nfqqj..', '.nnqqjjl.', 'nnnqqjjll', '.yyqqjll.', '..yyjll..', '...yll...', '....l....'] },
  veil: { top: 3, dx: 0, map: [
    '.........nnnnnnnn.........', '......nnnfnnnnnnfnnn......', '....qqqqqqqqqqqqqqqqqq....', '...jjj..............jjj...', '..jjj................jjj..', '.jjj..................jjj.', '.llj..................jll.', 'llj....................jll', 'l.l....................l.l'] },
  gemchoker: { top: 30, dx: 0, map: [
    'll....................ll', '.llllll..........llllll.', '......llllllllllll......', '.........lnqqnl.........', '........nqfqqqjn........', '.........jqqqjj.........', '..........jjjj..........', '...........ll...........'] },
  wingpin: { top: 3, dx: -10, map: [
    'nn.........', 'nfnn.......', '.qqfqn.....', '.nnqqqq.g..', '..qqfqqgfg.', '..jjqqqqg..', '...jjjjq...', '.....ll....'] },
  raybow: { top: 4, dx: 0, map: [
    '.........nnnnnnnn.........', '......nnnnqqqqqqnnnn......', '....nnqqqqjjjjjjqqqqnn....', '...nqqjjjjyyyyyyjjjjqqn...', '..nqjjyyy........yyyjjqn..', '.nqjyy..............yyjqn.', 'fffff................fffff', '.fff..................fff.'] },
  aurorahalo: { top: 0, dx: 0, map: [
    '....f.........f.........f....', '...fnf...q...fqf...j...fjf...', '....n...qfq...q...jfj...j....', '..nnnnnnnqnnnnqnnnnjnnnnnnn..', '.nqqqqqqqqqqqqqqqqqqqqqqqqqn.', '.jj.....................jj...', '..jjjjjjjjjjjjjjjjjjjjjjj....', '....llllllllllllllllllll.....'] },
  // 버섯
  mushpin: { top: 3, dx: 10, map: [
    '...aaaa....', '..afaaaa...', '.aaaaafaa..', 'aafaaaaaaa.', '..ccccc.ss.', '...ccc.sfss', '...cch.ssss', '...chh..cc.'] },
  acornhat: { top: 0, dx: 0, map: [
    '...........bb...........', '............b...........', '........wwwwwwww........', '.....wwtwtwtwtwtwww.....', '...wwtwtwtwtwtwtwtwww...', '..wtwtwtwtwtwtwtwtwtww..', '..bwbwbwbwbwbwbwbwbwbw..', '..bbbbbbbbbbbbbbbbbbbb..'] },
  leafcape: { top: 30, dx: 0, map: [
    'ppp....................ppp', 'ppopp..ppp......ppp..ppopp', '.opppvppopp.ss.ppoppvpppo.', '..vooppppovssssvoppppoov..', '....vvoooov.ss.voooovv....', '......vvv...tt...vvv......', '............t.............'] },
  ladybug: { top: 3, dx: -10, map: [
    '..k...k..', '...k.k...', '...kkk...', '..aakaa..', '.afakaaa.', 'akkakakka', 'akkakakka', '.aaakaaa.', '..aakaa..'] },
  mosscrown: { top: 0, dx: 0, map: [
    '.........aaa..............', '........afaaa......sss....', '...ss...aaaaa.....sfsss...', '..sfss...cc........cc.....', '...cc....cc.......pcc.....', '.ppccpppppccpppppppccppp..', 'ppoppppoppppoppppoppppopp.', '.vooovooooovooooovooooov..', '..vv.vvv..vvvv..vvv..vv...'] },
  mushcap: { top: 0, dx: 0, map: [
    '..........aaaaaaaa..........', '.......aaaaffaaaaaaaa.......', '.....aaaaffffaaaaffaaaa.....', '...aaaaaaaffaaaaffffaaaaa...', '..affaaaaaaaaaaaaffaaaaaaa..', '.aaffaaaaaffaaaaaaaaaaffaaz.', 'aaaaaaaaaaffaaaaaaaaaaffaazz', 'zzzzzzzzzzzzzzzzzzzzzzzzzzzz', '...cscscscscscscscscscsc....'] },
  // 떠돌이 상인의 벙거지
  bucket: { top: 4, dx: 0, map: [
    '........tttttttttt........', '......ttsstttttttttt......', '.....tsstttttttttttt......', '.....wwwwwwwwwwwwwwww.....', '....tttttttttttttttttt....',
    '..tttsttttttttttttttttt...', 'tttttttttttttttttttttttttt', 'wwwwwwwwwwwwwwwwwwwwwwwwww'] },
};

/* ───────── 너구리 발판 (56×26) ───────── */
const oval = (g, rx, ry, c, cy = 13) => g.ellipse(28, cy, rx, ry, c);
const ring = (n, rx, ry, fn) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; fn(Math.round(28 + Math.cos(a) * rx), Math.round(13 + Math.sin(a) * ry), k); } };
const stamp = (g, map, x, y) => g.blit(fromMap(map), x - Math.floor(map[0].length / 2), y - Math.floor(map.length / 2));
const HD_BG = {
  icefloe: g => { g.fillPoly([[4, 12], [13, 4], [31, 2], [46, 6], [53, 14], [43, 22], [22, 24], [8, 20]].map(([x, y]) => ({ x, y })), PAL.dusk); g.fillPoly([[4, 11], [13, 3], [31, 1], [46, 5], [53, 12], [43, 19], [22, 21], [8, 17]].map(([x, y]) => ({ x, y })), PAL.mist); g.fillPoly([[10, 10], [18, 5], [32, 4], [42, 7], [46, 11], [36, 15], [20, 16], [12, 14]].map(([x, y]) => ({ x, y })), PAL.glass); g.line(14, 13, 26, 6, PAL.fur); g.line(30, 15, 40, 9, PAL.fur); g.line(20, 15, 24, 12, PAL.fur); },
  snowmound: g => { g.ellipse(28, 17, 26, 8, PAL.furShade); g.ellipse(14, 13, 12, 7, PAL.fur); g.ellipse(40, 13, 13, 8, PAL.fur); g.ellipse(27, 14, 16, 9, PAL.fur); for (const [x, y] of [[16, 15], [22, 18], [29, 15], [35, 18]]) { g.rect(x, y, 3, 2, PAL.mist); g.set(x, y - 1, PAL.mist); g.set(x + 2, y - 1, PAL.mist); } stamp(g, ['.p.', 'pop', '.o.', 'ovo', '.w.'], 49, 8); },
  aurorapool: g => { oval(g, 27, 12, PAL.dusk); oval(g, 25, 11, PAL.lavender, 12); for (let x = 4; x < 53; x++) { const w = Math.sin(x / 6) * 3; for (const [o, c] of [[-5, PAL.mint], [-1, PAL.glass], [3, PAL.lilac], [6, PAL.blush]]) { const y = Math.round(12 + w + o); if (((x - 28) / 23) ** 2 + ((y - 12) / 9) ** 2 < 1) g.rect(x, y, 1, 2, c); } } for (const [x, y] of [[12, 9], [43, 15], [27, 5]]) stamp(g, ['.f.', 'fff', '.f.'], x, y); },
  gemring: g => { oval(g, 24, 9, PAL.lilac, 14); oval(g, 18, 6, PAL.fur, 14); oval(g, 14, 4.4, PAL.glass, 14); ring(10, 22, 8, (x, y, k) => { const c = [PAL.mint, PAL.glass, PAL.lilac, PAL.blush, PAL.mist][k % 5]; g.fillPoly([{ x, y: y - 6 }, { x: x + 4, y: y - 1 }, { x: x + 2, y: y + 3 }, { x: x - 2, y: y + 3 }, { x: x - 4, y: y - 1 }], c); g.rect(x - 1, y - 3, 1, 4, PAL.fur); }); },
  capcushion: g => { g.ellipse(28, 18, 20, 7, PAL.straw); g.ellipse(28, 17, 17, 5, PAL.cream); oval(g, 27, 10, PAL.clayDark, 13); oval(g, 26, 9.4, PAL.berry, 11); oval(g, 18, 5, PAL.rose, 8); oval(g, 15, 4, PAL.berry, 9); for (const [x, y, r] of [[11, 10, 4], [43, 9, 3.4], [25, 5, 3], [34, 16, 3], [16, 17, 2.4], [48, 14, 2]]) g.ellipse(x, y, r, r * 0.6, PAL.fur); },
  mossring: g => { oval(g, 26, 11, PAL.moss); oval(g, 24, 10, PAL.olive, 12); oval(g, 15, 5.4, PAL.sprout, 13); oval(g, 11, 3.6, PAL.mint, 13); ring(9, 22, 8, (x, y, k) => stamp(g, k % 3 === 0 ? ['.aaa.', 'afaaa', '.ccc.', '..c..'] : k % 3 === 1 ? ['.ss.', 'sfss', '.cc.'] : ['pp.', '.pp', '.v.'], x, y - 1)); },
  stump: g => { g.ellipse(28, 17, 24, 8, PAL.bark); g.rect(4, 11, 48, 6, PAL.bark); for (let x = 8; x < 50; x += 7) g.rect(x, 17, 2, 5, PAL.wood); oval(g, 24, 9, PAL.wood, 11); oval(g, 21, 7.6, PAL.straw, 11); oval(g, 15, 5.4, PAL.tan, 11); oval(g, 12, 4.2, PAL.straw, 11); oval(g, 6, 2.2, PAL.tan, 11); oval(g, 3, 1.2, PAL.straw, 11); stamp(g, ['.pp.', 'pppv', '.vv.'], 51, 20); },
  firering: g => { oval(g, 25, 11, PAL.clayDark); oval(g, 19, 7.4, PAL.clay); oval(g, 14, 5.4, PAL.ember); oval(g, 8, 3.2, PAL.glow); ring(14, 22, 9, (x, y, k) => stamp(g, k % 2 ? ['.hhh.', 'hhhhm', '.mmm.'] : ['.fh.', 'hhmm', '.mm.'], x, y)); },
  mooncushion: g => { oval(g, 27, 12.5, PAL.glow); g.ellipse(28, 6, 19, 8, null); for (const [x, y] of [[10, 17], [19, 20], [31, 21], [43, 18]]) stamp(g, ['.f.', 'fff', '.f.'], x, y); stamp(g, ['..g..', '.ggg.', 'ggfgg', '.g.g.'], 28, 5); },
  swirl: g => { oval(g, 27, 12.5, PAL.dusk); for (let i = 8; i < 70; i++) { const a = i * 0.16, r = i / 74; for (const [o, c] of [[0, PAL.lavender], [Math.PI, PAL.mist]]) g.rect(Math.round(28 + Math.cos(a + o) * 25 * r), Math.round(13 + Math.sin(a + o) * 11 * r), 3, 2, c); } oval(g, 6, 3, PAL.glow); oval(g, 3, 1.5, PAL.fur); for (const [x, y] of [[9, 8], [45, 9], [38, 21], [17, 20], [30, 3]]) g.rect(x, y, 1, 1, PAL.fur); },
  lilypad: g => { oval(g, 27, 12, PAL.moss); oval(g, 25.5, 11, PAL.olive, 12); for (const [x, y] of [[5, 10], [12, 4], [28, 2], [10, 21], [28, 23], [46, 20]]) g.line(28, 13, x, y, PAL.sprout); g.fillPoly([{ x: 28, y: 13 }, { x: 56, y: 4 }, { x: 56, y: 15 }], null); stamp(g, ['..rr..', '.rffr.', 'rfggfr', '.rrrr.'], 9, 18); },
  mossrock: g => { oval(g, 26, 10, PAL.stone, 15); oval(g, 25, 9, PAL.furShade, 11); g.ellipse(13, 9, 9, 4, PAL.olive); g.ellipse(11, 7, 5, 2, PAL.sprout); g.ellipse(41, 15, 11, 4, PAL.moss); g.ellipse(40, 14, 8, 2.6, PAL.olive); for (const [x, y] of [[14, 8], [36, 14], [45, 16], [30, 6]]) stamp(g, ['.f.', 'fgf', '.f.'], x, y); },
  snowfield: g => { oval(g, 26, 11, PAL.furShade, 14); oval(g, 25, 10, PAL.fur, 12); ring(7, 19, 7, (x, y) => stamp(g, ['.d.', 'dfd', '.d.'], x, y)); g.ellipse(8, 17, 5, 3, PAL.fur); g.ellipse(48, 18, 5, 3, PAL.fur); },
  wreath: g => { oval(g, 26, 12, PAL.moss); oval(g, 25, 11, PAL.olive); ring(26, 22, 9, (x, y, k) => { g.ellipse(x, y, 3, 2, k % 2 ? PAL.moss : PAL.sprout); }); oval(g, 16, 6, PAL.cream); oval(g, 12, 4, PAL.berry); ring(8, 22, 9, (x, y) => stamp(g, ['aa.', 'afa', '.aa'], x, y)); stamp(g, ['aa...aa', 'aaagaaa', '.aagaa.', 'aa...aa'], 28, 22); },
  board: g => { g.rect(4, 4, 44, 18, PAL.tan); g.rect(4, 4, 44, 2, PAL.straw); g.rect(4, 20, 44, 2, PAL.wood); g.rect(48, 10, 7, 6, PAL.tan); g.rect(51, 12, 2, 2, PAL.wood); for (let x = 9; x < 46; x += 9) g.rect(x, 8, 6, 1, PAL.wood), g.rect(x + 3, 17, 5, 1, PAL.wood); for (const [x, y] of [[9, 12], [40, 8], [43, 16], [14, 18]]) stamp(g, ['.s.', 'sgs', '.t.'], x, y); },
  donut: g => { ring(18, 25, 11, (x, y, k) => g.ellipse(x, y, 2.6, 1.8, k % 2 ? PAL.fur : PAL.blush)); oval(g, 25, 11, PAL.fur); oval(g, 23, 10, PAL.tan); oval(g, 22, 8.4, PAL.straw, 12); oval(g, 21, 8, PAL.berry, 11); oval(g, 20, 7, PAL.rose, 10); oval(g, 12, 3.4, PAL.blush, 8); for (let k = 0; k < 11; k++) { const a = (k / 11) * Math.PI * 2; g.ellipse(28 + Math.cos(a) * 19, 12 + Math.sin(a) * 6.6, 1.8, 2.2, PAL.rose); } for (let i = 0; i < 40; i++) { const a = i * 2.39, r = 0.5 + (i % 5) * 0.1; g.rect(Math.round(28 + Math.cos(a) * 19 * r), Math.round(10 + Math.sin(a) * 6.4 * r), i % 3 ? 2 : 1, 1, [PAL.fur, PAL.glow, PAL.sprout, PAL.dusk, PAL.glow][i % 5]); } oval(g, 9, 3.4, PAL.clayDark, 11); oval(g, 8, 2.8, PAL.tan, 12); for (const [x, y] of [[4, 17], [51, 17], [28, 23]]) stamp(g, ['..sss..', '.sgsgs.', 'usgsgsu', 'uu...uu'], x, y); for (const [x, y] of [[8, 4], [47, 4], [18, 2], [39, 21]]) stamp(g, ['.g.', 'gfg', '.g.'], x, y); },
  berryplate: g => { oval(g, 27, 12, PAL.furShade, 14); oval(g, 26, 11, PAL.fur, 12); ring(30, 22, 9, (x, y) => g.rect(x, y, 2, 1, PAL.rose)); oval(g, 17, 6, PAL.cream, 12); ring(6, 22, 8, (x, y) => stamp(g, ['.vvv.', 'aaaaa', 'agaga', '.aaa.', '..a..'], x, y)); },
  layercake: g => { oval(g, 26, 9, PAL.straw, 17); g.rect(2, 11, 52, 6, PAL.straw); g.rect(2, 14, 52, 2, PAL.berry); oval(g, 26, 9, PAL.blush, 11); oval(g, 22, 7, PAL.fur, 10); for (let x = 5; x < 52; x += 6) g.ellipse(x, 14, 2, 2.6, PAL.fur); ring(9, 22, 7, (x, y) => stamp(g, ['.v.', 'aaa', '.a.'], x, y - 3)); },
};

/* ───────── 바닥재 무늬 (16×16 타일) ───────── */
const HD_FLOOR = {
  snowy: ['iiiiiiidffffffff', 'ifiiiiidfhffffff', 'iiiiiiidffffffff', 'iiifiiidffffifff', 'iifffiidfffiiiff', 'iiifiiidffffifff', 'iiiiiiidffffffff', 'dddddddddddddddd',
    'ffffffffiiiiiiid', 'ffffffhfiiiiifid', 'ffffffffiiiiiiid', 'ffffifffiiifiiid', 'fffiiiffiifffiid', 'ffffifffiiifiiid', 'ffffffffiiiiiiid', 'dddddddddddddddd'],
  aurora: ['nnnnqqqqjjjjyyyy', 'nnnqqqqjjjjyyyyn', 'nnqqqqjjjjyyyynn', 'nqqqfqjjjjyyynnn', 'qqqfffjjjyyynnnn', 'qqqqfjjjyyynnnnq', 'qqqjjjjyyynnnqqq', 'qqjjjjyyynnnqqqq',
    'qjjjjyyynnnqqqqj', 'jjjjyyynnnqqqqjj', 'jjjyyynnnqqfqjjj', 'jjyyynnnqqfffjjj', 'jyyynnnqqqqfjjjy', 'yyynnnqqqqjjjjyy', 'yynnnqqqqjjjjyyy', 'ynnnqqqqjjjjyyyy'],
  mushroom: ['ttttttttwttttttt', 'tsssssttwtsssstt', 'tsssssstwsssssst', 'tsswwsstwssttsst', 'tsssssstwsssssst', 'ttsssssswtsssstt', 'ttttttttwttttttt', 'wwwwwwwwwwwwwwww',
    'ttttwttttttttttt', 'sssswtsssssstttt', 'ssspwpssssssssst', 'sspppsssssswwsst', 'sssvwsssssssssst', 'sssswtssssssstts', 'ttttwttttttttttt', 'wwwwwwwwwwwwwwww'],
  christmas: ['aaaaaaazvvvvvvvz', 'afaaaaazvpvvvvvz', 'aaaaaaazvvvvvvvz', 'aaagaaazvvvfvvvz', 'aagggaazvvfffvvz', 'aaagaaazvvvfvvvz', 'aaaaaaazvvvvvvvz', 'zzzzzzzzzzzzzzzz',
    'vvvvvvvzaaaaaaaz', 'vpvvvvvzafaaaaaz', 'vvvvvvvzaaaaaaaz', 'vvvfvvvzaaagaaaz', 'vvfffvvzaagggaaz', 'vvvfvvvzaaagaaaz', 'vvvvvvvzaaaaaaaz', 'zzzzzzzzzzzzzzzz'],
  croissant: ['ggwwwwwwwwwwwwwg', 'gccccccccccccccc', 'wcssssssssssssss', 'wcsssssstsssssss', 'wcssssststssssss', 'wcsssstssstsssss', 'wcssstsscsstssss', 'wcsstsscccsstsss', 'wcstssccgccsstss', 'wcsstsscccsstsss', 'wcssstsscsstssss', 'wcsssstssstsssss', 'wcssssststssssss', 'wcsssssstsssssss', 'wcssssssssssssss', 'gcssssssssssssss'],
  strawberry: ['ffffffffrrrrrrrr', 'ffffffffrrrrrrrr', 'ffvvffffrrrrrrrr', 'faaaafffrrrffrrr', 'faafaffrrrffffrr', 'ffaafffrrrrffrrr', 'fffffffrrrrrrrrr', 'ffffffffrrrrrrrr',
    'rrrrrrrrffffffff', 'rrrrrrrrffffffff', 'rrrrrrrrffvvffff', 'rrrffrrrfaaaafff', 'rrffffrrfaafafff', 'rrrffrrrffaaffff', 'rrrrrrrrffffffff', 'rrrrrrrrffffffff'],
};

/* ───────── 낚시·텃밭·산책 물건 아이콘 ───────── */
const GOOD = {
  strawberry: ['....vv.vv....', '.....vvv.....', '..aaavvvaaa..', '.aagaaaaagaa.', '.aaaagaaaaaa.', '.agaaaaagaaa.', '..aaagaaaga..', '...aaaaaaa...', '.....aaa.....'],
  carrot: ['.......vp.vp.', '........vpvv.', '.......eevv..', '.....eeeee...', '....eseeee...', '...eeeeze....', '..esezee.....', '.eeeee.......', 'zee..........'],
  pumpkin: ['......vv.....', '.....vv......', '..eeeevveee..', '.eseezeezeee.', 'eseezeeezeeee', 'eseezeeezeeee', 'eeeezeeezeeee', '.eeezeeezeee.', '..eeeeeeeee..'],
  radish: ['....vv.vv....', '.....vvv.....', '......v......', '....fffff....', '...ffffffc...', '...fffffcc...', '....ffffc....', '.....ffc.....', '......c......'],
  corn: ['.........ggg.', '.......ggsgg.', '......gsgsgg.', '.....gsgsgsg.', '....vgsgsgg..', '...vpgsgsg...', '..vppvgsg....', '.vppvvpv.....', 'vvv..vv......'],
  goldpumpkin: ['......vv.....', '.....vv......', '..ggggvvggg..', '.gfggsggsggg.', 'gfggsgggsgggg', 'gfggsgggsgggg', 'ggggsgggsgggg', '.gggsgggsggg.', '..ggggggggg..'],
  minnow: ['.............', '..ddddd...d..', '.dfdddddd.dd.', 'dkdddddddddd.', '.dqqqqqdd.dd.', '..qqqqq...d..'],
  carp: ['....tt.......', '..ttttttt..t.', '.tstststtt.tt', 'tksttststtttt', 'tsssssssst.tt', '.cccccccc..t.', '...ww........'],
  goldfish: ['....ee.......', '..gggggge..e.', '.gfgsgsgge.ee', 'gkggsgsggeeee', 'gggggggggg.ee', '.sssssss...e.', '...ee........'],
  pebble: ['....hhhh.....', '..hhffhhhm...', '.hfhhhhhhmm..', '.hhhhhhhmmm..', '..mmmmmmmm...'],
  feather: ['.........dd..', '.......ddfd..', '.....ddfddd..', '....dfddd....', '...ffdd......', '..bdd........', '.b...........'],
  cone: ['.....bb......', '....wtwt.....', '...wtwtwt....', '..wtwtwtwt...', '..twtwtwtw...', '...wtwtwt....', '....bwbw.....'],
  button: ['....llll.....', '..llffllll...', '.llllllllll..', '.llkkllkkll..', '.llllllllll..', '.llkkllkkll..', '..llllllll...', '....llll.....'],
  leaf: ['.........ee..', '.....eeeeee..', '...eesseeee..', '..eeseeeee...', '..eseeeee....', '..seeeee.....', '.w...........'],
  leafred: ['.........aa..', '.....aaaaaa..', '...aarraaaa..', '..aaraaaaa...', '..araaaaa....', '..raaaaa.....', '.w...........'],
  leafgold: ['.........gg..', '.....gggggg..', '...ggeegggg..', '..ggeggggg...', '..geggggg....', '..eggggg.....', '.w...........'],
  twig: ['..........b..', '..b......bw..', '...bw...bw...', '....bwwbw....', '.....bww..b..', '...bwwbwwb...', '..bw.........'],
  acorn: ['......b......', '......b......', '..wwwwwwwww..', '.wtwtwtwtwtw.', 'wtwtwtwtwtwtw', '.wwwwwwwwwww.', '..tssssssst..', '..tssssssst..', '..tssssssst..', '...tssssst...', '....ttttt....', '.....ttt.....'], // 좌우 대칭
  goldacorn: ['......z......', '......z......', '..eeeeeeeee..', '.esesesesese.', 'esesesesesese', '.eeeeeeeeeee.', '..sgggggggs..', '..sgggggggs..', '..sgggggggs..', '...sgggggs...', '....sssss....', '.....sss.....'], // 도토리와 같은 모양, 색만 금빛
};

const outlined = (src, w, h, x, y, soft) => { const g = new Grid(w, h); g.blit(src, x, y); g.selout(soft); return g; };

// 너구리(56×48)에 겹칠 악세서리 층
const AS_DRAWN = ['kerchief', 'snowhood', 'aurorahalo', 'mushcap', 'bucket']; // 한쪽에 매듭이 있거나 너구리 고유 모자: 그린 그대로
export function accLayer(key, soft) {
  const a = HD_ACC[key];
  let m = fromMap(a.map), x = Math.round(26 - m.w / 2) + a.dx;
  if (a.dx === 0 && !AS_DRAWN.includes(key)) { // 가운데 악세서리는 너구리 중심(x=26)에 정확히
    let x0 = m.w, x1 = 0;
    m.each(i => { x0 = Math.min(x0, i); x1 = Math.max(x1, i); });
    if ((x1 - x0 + 1) % 2) { // 폭이 홀수면 가운데 한 줄을 겹쳐 짝수로
      const mid = (x0 + x1) / 2, wide = new Grid(m.w + 1, m.h);
      m.each((i, j, c) => { wide.set(i > mid ? i + 1 : i, j, c); if (i === mid) wide.set(i + 1, j, c); });
      m = wide; x1++;
    }
    x = 26 - (x0 + x1 + 1) / 2;
  }
  return outlined(m, 56, 48, x, a.top, soft);
}
export function accIcon(key, soft) {
  const m = fromMap(HD_ACC[key].map);
  return outlined(m, Math.max(24, m.w + 2), Math.max(20, m.h + 2), Math.floor((Math.max(24, m.w + 2) - m.w) / 2), Math.floor((Math.max(20, m.h + 2) - m.h) / 2), soft);
}
export function bgHD(key, soft) {
  const art = new Grid(56, 26);
  HD_BG[key](art);
  art.selout(soft);
  return art;
}
export function floorHD(key, w, h) {
  const t = fromMap(HD_FLOOR[key]), g = new Grid(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g.set(x, y, t.get(x % 16, y % 16) || PAL.tan);
  return g;
}
/* ───────── 텃밭 흙 한 칸 (48×40): 몽글몽글한 흙 방석 + 둥근 흙무더기 + 심은 단계 ───────── */
const SEED = ['.ss.', 'ssst', '.tt.'];
const SPROUT = ['.pp.pp.', 'pfppfpp', 'oppoppo', '.ooooo.', '...o...', '...v...'];
const LEAVES = ['...ppp...', '..pfppp..', '.ppopppp.', 'pfpoooppp', 'pppooooo.', '.oooovoo.', '..oovoo..', '....v....'];
const roundBox = (g, x, y, w, h, r, c) => {
  for (let j = 0; j < h; j++) {
    const d = Math.min(j, h - 1 - j), inset = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) ** 2)) : 0;
    g.rect(x + inset, y + j, w - inset * 2, 1, c);
  }
};
export function soilGrid(stage, crop, soft) { // stage: empty | seed | sprout | leaves | ready
  const g = new Grid(48, 40);
  const base = new Grid(48, 40);
  roundBox(base, 1, 4, 46, 35, 13, PAL.bark);   // 아래 두께
  roundBox(base, 1, 1, 46, 34, 13, PAL.clay);
  roundBox(base, 4, 3, 40, 10, 5, PAL.tan);      // 윗부분 빛
  roundBox(base, 3, 7, 42, 25, 10, PAL.clay);
  base.selout(soft); g.blit(base);
  const spots = [[14, 12], [34, 12], [24, 20], [13, 28], [35, 28]];
  for (const [x, y] of spots) { // 동그란 흙무더기
    g.ellipse(x, y + 2, 7.5, 3.6, PAL.clayDark); g.ellipse(x, y + 0.6, 6.6, 3.2, PAL.wood); g.ellipse(x - 1.5, y - 0.4, 3.4, 1.4, PAL.tan);
    if (stage === 'empty') { g.ellipse(x, y + 0.8, 1.8, 1, PAL.clayDark); }
  }
  for (const [x, y] of [[6, 20], [42, 19], [24, 7], [24, 33]]) { g.rect(x, y, 2, 2, PAL.straw); g.set(x + 1, y + 1, PAL.tan); }
  const put = (m, cx, cy) => { const p = outlined(fromMap(m), m[0].length + 2, m.length + 2, 1, 1, soft); g.blit(p, cx - Math.floor(p.w / 2), cy - p.h + 3); };
  if (stage === 'seed') for (const [x, y] of spots) put(SEED, x, y); // 흙 방석마다 씨앗 한 알
  if (stage === 'sprout') for (const [x, y] of spots) put(SPROUT, x, y);
  if (stage === 'leaves') for (const [x, y] of spots) put(LEAVES, x, y + 1);
  if (stage === 'ready') {
    for (const [x, y] of [[14, 17], [34, 17], [24, 30]]) { g.ellipse(x, y + 3, 7, 2.4, PAL.clayDark); const p = goodGrid(crop, soft); g.blit(p, x - 7, y - p.h + 6); }
    for (const [x, y] of [[6, 6], [42, 7], [41, 30]]) { g.rect(x - 2, y, 5, 1, PAL.glow); g.rect(x, y - 2, 1, 5, PAL.glow); g.set(x, y, PAL.fur); }
  }
  return g;
}
// 씨앗 주머니 (24×26): 끈으로 묶은 도톰한 주머니에 작물 그림
export function pouchGrid(crop, soft) {
  const g = new Grid(24, 26), bag = new Grid(24, 26), rare = crop === 'goldpumpkin';
  bag.ellipse(12, 17, 10.5, 8.5, rare ? PAL.glow : PAL.straw);
  bag.ellipse(12, 8, 5.5, 4, rare ? PAL.glow : PAL.straw);
  bag.ellipse(12, 3.5, 6.5, 2.6, rare ? PAL.glow : PAL.straw);
  bag.each((x, y) => { if ((x - 8) * 0.5 + (y - 18) > 4) bag.set(x, y, rare ? PAL.straw : PAL.caramel); });
  bag.ellipse(8, 13, 3.4, 2.6, rare ? PAL.fur : PAL.cream);
  bag.rect(7, 7, 10, 2, PAL.rose); bag.rect(16, 8, 3, 3, PAL.rose); bag.set(17, 11, PAL.berry);
  bag.selout(soft); g.blit(bag);
  g.ellipse(12, 17.5, 7.6, 6.2, PAL.fur);
  const p = goodGrid(crop, soft);
  g.blit(p, 5, 17 - Math.floor(p.h / 2));
  return g;
}

/* ───────── 마당 소품: 첫 꾸러미 · 수레 · 표지판 ───────── */
const YARD_ART = {
  bundle: ['....rr...rr....', '...rarr.rraa...', '....raarara....', '.....aaaaa.....', '...ssssssssst..', '..sgsssassssst.', '.sgsssssssssstt', '.sssssssssssstt', '.ssassssssassst', '.sssssssssssttt', '..tssssssssttt.', '...tttttttttt..'],
  cart: ['.....ee....vv..pp...........', '....eeee..appaappa..........', '...ttttttttttttttttttttt....', '...tssssssssssssssssssst....', '...wwwwwwwwwwwwwwwwwwwwwbbbb', '...wttwttwttwttwttwttwtw..bb', '...wttwttwttwttwttwttwtw....', '...wwwwwwwwwwwwwwwwwwwww....', '.....bbbb..........bbbb.....', '....bwwwwb........bwwwwb....', '....bwttwb........bwttwb....', '....bwttwb........bwttwb....', '....bwwwwb........bwwwwb....', '.....bbbb..........bbbb.....'],
  sign: ['ttttttttttt', 'tsssssssast', 'tswwsswwsst', 'tsssssssast', 'tswwwswwsst', 'tsssssssast', 'ttttttttttt', '....bwb....', '....bwb....', '....bwb....', '...obwbo...'],
};
// 튜토리얼에서 눌러야 할 곳을 가리키는 빨간 화살표 (크림 테두리 + 진한 외곽선)
export function arrowGrid() {
  return fromMap(['..kkkkkkk..', '..kfffffk..', '..kfraafk..', '..kfraafk..', '..kfraafk..', 'kkkfraafkkk', 'kfffraafffk', 'kfraaaaaafk', '.kfaaaaafk.', '..kfaaafk..', '...kfafk...', '....kfk....', '.....k.....']);
}
export function yardArtGrid(key, soft) { const m = fromMap(YARD_ART[key]); return outlined(m, m.w + 2, m.h + 2, 1, 1, soft); }

/* ───────── 화면 버튼 아이콘 (물건 아이콘과 같은 그림체) ───────── */
const ICON = {
  calendar: ['..ww.....ww..', '.aawaaaaawaa.', 'aaaaaaaaaaaaa', 'arraaaaaaaaaa', 'fffffffffffff', 'ffhhffhhffhhf', 'ffhhffhhffhhf', 'fffffffffffff', 'ffhhffaaffhhf', 'ffhhffaaffhhf', 'fffffffffffff', '.ccccccccccc.'],
  bag: ['....wwwww....', '...ww...ww...', '.ttttttttttt.', 'ttsssssssssst', 'tssssssssssst', 'twwwwwgwwwwwt', 'tttttgggttttt', 'ttttttwtttttt', 'tsttttttttttt', 'tttttttttttst', 'wttttttttttww', '.wwwwwwwwwww.'],
  quest: ['....ssss....', '.ttsggggstt.', '.tffffffftt.', '.tvvfhhhhft.', '.tvvfffffft.', '.tffffffftt.', '.taafhhhhft.', '.taafffffft.', '.tffffffftt.', '.tvvfhhhhft.', '.tvvfffffft.', '.tttttttttt.'],
  menu: ['..hhhhhhhhh..', '.hfffffffffh.', 'hfffffffffffh', 'hffwwwwwwwffh', 'hfffffffffffh', 'hffwwwwwwwffh', 'hfffffffffffh', 'hffwwwwwwwffh', 'hfffffffffffh', 'hfffffffffffh', '.hfffffffffh.', '..ccccccccc..'],
  house: ['......aa......', '....aaraaa....', '...araaaaaa...', '..araaaaaaaa..', 'aaaaaaaaaaaaaa', '..ffffffffff..', '..fqqffffffc..', '..fqqfwwwffc..', '..fffwwwwffc..', '..fffwwgwffc..', '..hhhwwwwhhh..'],
  door: ['...ccccccc...', '..cwwwwwwwc..', '.cwtttbtttwc.', '.cwtqqbqqtwc.', '.cwtqqbqqtwc.', '.cwtttbtttwc.', '.cwtttbtggwc.', '.cwtssbssgwc.', '.cwtssbsstwc.', '.cwtttbtttwc.', 'hhhhhhhhhhhhh'],
  walk: ['........t.t..', '......t.....t', '.......ttttt.', '.......ttttt.', '........ttt..', '..t.t........', 't.....t......', '.ttttt.......', '.ttttt.......', '..ttt........'],
  shop: ['..aaaaaaaaaa..', '.aaffaaffaaff.', 'aaffaaffaaffaa', 'aaffaaffaaffaa', '.a..a..a..a...', '.cccccccccccc.', '.cqqqccwwwwcc.', '.cqqqccwwgwcc.', '.ccccccwwwwcc.', '.hhhhhhwwwwhh.'],
  book: ['..dddddddd...', '.dddddddddd..', '.ddsssssddd..', '.ddsfffsddd..', '.ddsssssddd..', '.dddddddddd..', '.dddddddddd..', '.ffffffffffd.', '.hhhhhhhhhhd.', '..ddddddddd..'],
  notice: ['.........aa.', '.......aaaa.', '.....aarrra.', '.tttarrrraa.', '.tfsarraaaa.', '.tttaaaaaaa.', '..ww.aaaaaa.', '..ww...aaaa.', '..ww.....aa.'],
  coupon: ['.rrrrrrrrrrr.', 'rrffrrrrrrrrr', 'rrrrrfrrgrrrr', '.rrrrfrgggrr.', 'rrrrrfrrgrrrr', 'rrrrrfrrrrrrr', '.rrrrrrrrrrr.'],
  gear: ['.....mm.....', '..mm.hm.mm..', '..mhhhhhhm..', '...hhmmhh...', 'mmhhm..mhhmm', 'mhhhm..mhhhm', '...hhmmhh...', '..mhhhhhhm..', '..mm.mm.mm..', '.....mm.....'],
  close: ['ww.....ww', 'www...www', '.www.www.', '..wwwww..', '...www...', '..wwwww..', '.www.www.', 'www...www', 'ww.....ww'],
};
export function uiArtGrid(key, soft) { // 모두 같은 크기 칸의 가운데에: 버튼 줄이 가지런해요
  if (!ICON[key]) return null;
  const m = fromMap(ICON[key]), w = Math.max(17, m.w + 2), h = Math.max(15, m.h + 2);
  return outlined(m, w, h, Math.floor((w - m.w) / 2), Math.floor((h - m.h) / 2), soft);
}

export function goodGrid(key, soft) {
  const m = fromMap(GOOD[key]), w = 15, h = Math.max(12, m.h + 2); // 가운데에 놓아 좌우가 같게
  return outlined(m, w, h, Math.floor((w - m.w) / 2), Math.floor((h - m.h) / 2), soft);
}
