// Ready-made wishes that were rewritten on 30 December 2026, as short fingerprints under the name of the idea.
// Someone's saved draft may still hold one they never edited. The form then shows the new wish in its place.
// Links carry their own message, so wishes already sent never change.
const old: Record<string, string> = {
  'Bright lights': 'o4o4do utg77y 1ilh6jn 1fddghn mqrudp 1xt14ow u4pxqu 77wdmx qysm4m w828s5 1h9ywwj 1dmiz58 pmr6af 126ljpi 1g2kf4x qz7kye 1bjaf1 10fw1uq 15nfs1s 1t088sl 1pz5ntz 3d0st2 1la4ph2 r81mul npqg4r 6qq26d mbv4so',
  'Good surprises': '7wrz0w 1879i6p 1axd9af 1e712yg 1sq401z cl2f17 18uy4wm wcag31 1v7sq9w 1n6dsg0 76dvm0 dekevp 1slxwwx y5tpb6 1kv50j6 2g7sfj 1wiyii9 xmghqd 53s3mc 1pw52z9 7jzfoy jjcyrh 1t75jfp avukk8 1h34hzx wx4f6b 1p5g861',
  'Rising wishes': 'vhcagm nyypm 16u7kvf 8duzmi ntnk53 vqso0z 17ffxyw 1bgwnr4 1sqaejg 4d2gij aewq2q wevw7b yx23l1 1m9c932 ja7bj 1ylaar4 1yuie8y 90tkr0 m03vwe top0dr rila62 3c2vtb m5kgj 9sf277 byqctb 1hkj4me 1s9rwm',
  'At midnight': '7i8hm9 x09gez r59o5n 1f3r3hp p9ja03 l88qkk nr5p02 isbwrj 7n2hpg 1g00ida cplggv 3ymp7q 1nv1qbc sd6w5e 9cgvzz 4xr5f 1o7k20u 1pq8upz 1k9hxqo 1i51dgs db07ne 78xqes 1ociatk o3ovsc eh421j 3aljuq 19xutj4',
  'Wishes come true': '1x6m44f o6f6e jqyy0 ttgm9m 2di5zn th2r6x 1x27xwb 1emg3jb cbfto 1vtbhr6 1vxf0vi 1l534f2 uems43 4j9p75 sqcdv4 6ccj1y 3cv8ul 18p9z87 1jo2umi acwyx5 1ljr6xu okqbv6 ce623o 680c8a 28ifp1 ymbkre 7c1rm1',
  'A great year': '1biyj7 9mn35i dz0t14 bwa4j2 1ns9zrh 1o5frc4 7v6riu owcjma 1giy2b8 r18umx 15mbhsl 1lydl60 u22wyn 1gdq52n 18n9l4s 37xi0p xct3m9 16mxz4w 6us0ue 1q4x7q5 1xx2aes 1x41u1r 13tswqs 1vbx3gp b1mqfh 12hpkim 1esdwh7',
  'Good fortune': '1uomiks 1c0r6yv 1kbazca 1n95lt0 3lfax8 ofh9j 1f10dan 13a4fqq ua2f0r urkla2 19iza2b 1hva10a 1bv7p8o mhbxcb 1icmj4h 1k3l256 4q6855 1u247s8 a8x9pv 1uxcmyb 1hwku16 ez9c58 1rxv2pi 1pzrwne 1jmjzok 1jdhpvu 1b40ikj',
  'For everyone': '18kkwdu ix603g rvwli uygswx rmnxj2 17hg5nl 1qtb81p 1h2en3a 4bkn8u 1fnjbrj 1mj4l1f 13pqmf4 ofuzgr 1rthdh5 4oxjk1 fcg1lp 10gj1h4 coktyf 1n5wr72 1das2w9 tipmk9 1ko8j0e 18uy35m 1iy5xbd 1hlogf e351vn 1e8hgwt',
  'For family': '105i6xc iyzenm cqqarf 19ipojd 1knpzqr 18bmqj2 12gpxdk e78di 1arwhc6 103z3y1 knsw14 udrytr pm2m0o ydrfgu 36hqrj rtljsg 1s0up5w g9plhi 1v5mmyp 9bkeab 1gtzl9g ra3ggb 1ketxst 4dn90n mc38va 1qnr3e5 qm3yj0',
  'For a friend': '1hi1qn4 12bpfet hq8l9o epbzj2 87yv1r 166av5i oafimm 1cob8uv 1lyafxr 1vut7f 1u56k48 14ny2xc 1sadeew 1xj4qvt 1gh62e1 1ff87w0 1v5xru4 1qb9yc6 1wobyf1 m1govz 1lqvb64 1bxz2ux 1ldmp78 o9qw60 135tqma 1ylklbp 1p7slu8',
  'Short wish': '13beebr 8eef4v tu9qfp 1uwqyp2 38w2ec 1jrojm2 64xiwc mqik72 1kqtl3q jvlq1 wmzejj 1u8nrar 1j0ty2j 1d7gsey vxkq2t 1mooo9o 2an53h 164uzvd uu6nz9 1iwvs4m 1yos8qv',
  'Sweet': '1bpdxo7 20w18r',
  'Far away': '1fyxjz6 15rxjdt 1fefakz bbocgk',
  'Asking': 'w1ord9 xjtnhx',
  'Friend': 'kr7oyj 1o7bt1x',
  'Family': '1k4kqel 1fndwsl'
};
const names = new Map(Object.entries(old).flatMap(([name, prints]) => prints.split(' ').map(p => [p, name] as const)));

export function oldIdea(text: string) {
  let n = 5381;
  for (const c of text) n = (n * 33 ^ c.codePointAt(0)!) >>> 0;
  return names.get(n.toString(36));
}
