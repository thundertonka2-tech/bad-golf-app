import sys
root=sys.argv[1]
EDITS=[
("""function bgBadgeSvg(b, px) {
  const e = b && BG_BADGE_EMOJI[b.id];
""","""/* v2183 (Tyler 12/3: "use this same tool for creating new badge icons, so we stay with a
   consistent look and feel"): illustrated medallion art for all 77 badges, same style as the
   game icons. The art is its own coin (navy outline, royal rim), so the face drops its ring and
   tint (.has-art). The emoji/svg face stays underneath as the fallback when an image fails. */
const BG_BADGE_ART = new Set(['snowman','fullsend','bounce','comeback','sunrise','firsttee','cleancard','circles','bigbird','ace','newlow','board','snake','greenie','hammer','wolf','foursome','regulars','couch','weekwin','champ','commish','teetimes','courses','roadtrip','doublepar','collapse','centurion','parfree','beachday','fortyputts','herotax','spoon','rolo','partrain','twobirds','break90','break80','sandy','chipin','steal','dartboard','fairways','payday','bomb','arnie','nightowl','sixpack','podium','doubleheader','triplethreat','doover','breakfastball','waterhazard','faceplant','slide','fourjack','nobodyhome','levelpar','cleannine','turnaround','steadyeddie','careernine','streakbird','twentysomething','break100','skinsbandit','robbank','nassausweep','hotstreak','grinder','homegame','fullcart','weekender','fieldday','moneylist','ironman']);
function bgBadgeArt(b) { return !!(b && BG_BADGE_ART.has(b.id)); }
function bgBadgeImg(b) {
  if (!bgBadgeArt(b)) return '';
  return '<img class="bdg-art" src="assets/badges/' + b.id + '.webp" alt="" aria-hidden="true" decoding="async" loading="lazy" draggable="false" onerror="try{var c=this.closest(\\'.bdg-coin\\');if(c)c.classList.remove(\\'has-art\\');this.remove();}catch(e){}">';
}
function bgBadgeSvg(b, px) {
  const e = b && BG_BADGE_EMOJI[b.id];
""","art helper"),
("""  return '<span class="bdg-coin' + (earned ? ' on' : ' off') + '" data-bdg="' + b.id + '" style="width:' + size + 'px;height:' + size + 'px;' +
    (earned ? ('--bdg-ring:' + c.color + ';--bdg-tint:' + c.tint + ';') : '') + '--bdg-ringw:' + ring + 'px">' +
    '<span class="bdg-face">' + bgBadgeSvg(b, icon) + '</span>' + pip + dot + '</span>';""",
"""  return '<span class="bdg-coin' + (earned ? ' on' : ' off') + (bgBadgeArt(b) ? ' has-art' : '') + '" data-bdg="' + b.id + '" style="width:' + size + 'px;height:' + size + 'px;' +
    (earned ? ('--bdg-ring:' + c.color + ';--bdg-tint:' + c.tint + ';') : '') + '--bdg-ringw:' + ring + 'px">' +
    '<span class="bdg-face">' + bgBadgeSvg(b, icon) + bgBadgeImg(b) + '</span>' + pip + dot + '</span>';""","coin"),
("""  :root[data-theme="dark"] .bdg-coin.on .bdg-face{ background:rgba(255,255,255,.08); }
""","""  :root[data-theme="dark"] .bdg-coin.on .bdg-face{ background:rgba(255,255,255,.08); }
  /* v2183: illustrated badge art fills the coin; locked badges are the same art, greyed */
  .bdg-coin .bdg-face{ position:relative; }
  .bdg-coin.has-art .bdg-face{ border:0; background:transparent; }
  :root[data-theme="dark"] .bdg-coin.has-art.on .bdg-face{ background:transparent; }
  .bdg-coin.has-art .bdg-face > .bdg-emo, .bdg-coin.has-art .bdg-face > svg{ visibility:hidden; }
  .bdg-art{ position:absolute; inset:0; width:100%; height:100%; object-fit:contain; border-radius:50%; pointer-events:none; user-select:none; -webkit-user-drag:none; }
  .bdg-coin.on .bdg-art{ filter:drop-shadow(0 1px 2px rgba(10,30,70,.25)); }
  .bdg-coin.off .bdg-art{ filter:grayscale(1); opacity:.38; }
""","css"),
]
for f in ['golf-app.html','www/index.html']:
    p=root+'/'+f; s=open(p,encoding='utf-8').read()
    for old,new,name in EDITS:
        n=s.count(old); assert n==1,(f,name,n); s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
print('ok')
