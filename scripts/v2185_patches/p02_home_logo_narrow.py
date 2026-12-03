# v2185 (Tyler 12/3: "on the phone it won't fit. When it doesn't fit can we make a smaller version of it fit into the white
# space below message and settings icon?"): under 360px the mascot sits under the envelope + gear instead of disappearing.
import sys
root = sys.argv[1]
OLD = """  @media (max-width: 359px) {
    #home-hcp-card .bg-hk-head > .bg-hk-logo { display: none; }
    #home-hcp-card .bg-hk-head > .bg-hk-txt { flex: 1 1 auto; }
  }"""
NEW = """  @media (max-width: 359px) {
    /* v2185: on a narrow phone the mascot drops into the free space UNDER the envelope + gear (same 88px column the
       header already reserves), so it never touches the index text. */
    #home-hcp-card .bg-hk-head > .bg-hk-txt { flex: 1 1 auto; }
    #home-hcp-card .bg-hk-head > .bg-hk-logo { display: flex; position: absolute; top: 50px; right: 8px; width: 88px; height: 46px;
      flex: none; align-self: auto; margin: 0; }
    #home-hcp-card .bg-hk-logo img { max-height: 46px; }
    html #home-hcp-card > #home-my-hcp > .bg-hk-head { min-height: 84px; }
  }"""
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    assert s.count(OLD) == 1, f; s = s.replace(OLD, NEW); open(p, 'w', encoding='utf-8').write(s)
print('ok')
