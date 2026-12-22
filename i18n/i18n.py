"""Engleska verzija statičke kopije.

  python i18n/i18n.py extract   -> i18n/units.json (svi jedinstveni tekstovi sa srpskih strana)
  python i18n/i18n.py build     -> en/ (engleske strane) + zastava i hreflang na srpskim stranama
  python i18n/i18n.py missing   -> spisak tekstova bez prevoda

Prevodi su u i18n/en.json (ključ = srpski tekst, vrednost = engleski).
U tekstovima su oznake ⟦n⟧ ⟦/n⟧ ⟦n/⟧ umesto ugnežđenih tagova (link, strong...): prevod ih mora zadržati.
Srpske strane se menjaju samo na označenim mestima (zastava, hreflang), pa je build ponovljiv.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.join(ROOT, 'i18n')
BASE = 'https://markon09.github.io/mika-antic-prikaz'

# srpska putanja -> engleska putanja
SLUGS = {
    '/': '/en/',
    '/o-skoli/': '/en/about/',
    '/o-skoli/nas-tim/': '/en/about/our-team/',
    '/o-skoli/nastava-i-sekcije/': '/en/about/lessons-and-clubs/',
    '/za-roditelje/': '/en/for-parents/',
    '/za-roditelje/saveti/': '/en/for-parents/advice/',
    '/za-roditelje/saveti/page/2/': '/en/for-parents/advice/page/2/',
    '/za-roditelje/saveti/izbor-skole-i-buduceg-zanimanja/': '/en/for-parents/advice/choosing-a-school-and-a-future-career/',
    '/za-roditelje/saveti/kako-razvijati-samopouzdanje/': '/en/for-parents/advice/building-self-confidence/',
    '/za-roditelje/saveti/kako-steci-i-zadrzati-prijatelja/': '/en/for-parents/advice/making-and-keeping-friends/',
    '/za-roditelje/saveti/naucite-da-budete-asertivni/': '/en/for-parents/advice/learning-to-be-assertive/',
    '/za-roditelje/saveti/program-negovanja-zdravlja/': '/en/for-parents/advice/health-care-programme/',
    '/za-roditelje/saveti/realna-slika-deteta-o-sebi/': '/en/for-parents/advice/a-realistic-self-image/',
    '/za-roditelje/saveti/recenice-koje-ne-treba-govoriti-deci/': '/en/for-parents/advice/things-not-to-say-to-children/',
    '/za-roditelje/saveti/socijalne-vestine-pre-polaska-u-skolu/': '/en/for-parents/advice/social-skills-before-starting-school/',
    '/za-roditelje/saveti/spremnost-za-polazak-u-skolu/': '/en/for-parents/advice/school-readiness/',
    '/za-roditelje/saveti/stilovi-komunikacije/': '/en/for-parents/advice/communication-styles/',
    '/za-roditelje/saveti/svetski-dan-deteta/': '/en/for-parents/advice/world-childrens-day/',
    '/za-roditelje/saveti/uticaj-nasilja-u-medijima/': '/en/for-parents/advice/the-impact-of-media-violence/',
    '/upis/': '/en/admissions/',
    '/kontakt/': '/en/contact/',
    '/alumni/': '/en/alumni/',
    '/politika-privatnosti/': '/en/privacy-policy/',
    '/pristupacnost/': '/en/accessibility/',
    '/zivot-skole/dogadjaji/dan-skole/': '/en/school-life/events/school-day/',
    '/zivot-skole/dogadjaji/fruskogorski-maraton/': '/en/school-life/events/fruska-gora-marathon/',
    '/zivot-skole/dogadjaji/mikino-skijanje/': '/en/school-life/events/mikas-ski-trip/',
    '/zivot-skole/galerija/': '/en/school-life/gallery/',
    '/zivot-skole/galerija/mikin-tim/': '/en/school-life/gallery/mikas-team/',
    '/zivot-skole/galerija/mikino-skijanje/': '/en/school-life/gallery/mikas-ski-trip/',
    '/zivot-skole/mikin-letnji-kamp/': '/en/school-life/mikas-summer-camp/',
    '/zivot-skole/mikino-skijanje/': '/en/school-life/mikas-ski-trip/',
    '/zivot-skole/vesti/': '/en/school-life/news/',
    '/zivot-skole/vesti/vazni-datumi-u-drugom-polugodistu/': '/en/school-life/news/important-dates-in-the-second-term/',
}

INLINE = {'a', 'strong', 'em', 'b', 'i', 'span', 'br', 'small', 'abbr', 'time', 'mark', 'sup', 'sub', 'code', 'q', 's', 'u', 'wbr', 'bdi', 'cite', 'del', 'ins'}
VOID = {'br', 'wbr', 'img', 'input', 'meta', 'link', 'hr', 'source', 'col', 'area', 'base', 'embed', 'param', 'track'}
SKIP_BLOCKS = {'script', 'style', 'svg', 'template'}
ATTRS = ['alt', 'title', 'aria-label', 'placeholder', 'data-tabs', 'data-tab', 'data-area', 'data-zoom', 'data-alt', 'data-slider', 'aria-description', 'label']
META_CONTENT = re.compile(r'<meta\s+(?:name|property)="(?:description|og:title|og:description|og:site_name|og:image:alt|twitter:title|twitter:description)"', re.I)
LD_KEYS = {'name', 'description', 'headline', 'alternateName', 'about', 'text', 'caption', 'jobTitle'}

TOKEN = re.compile(r'<!--.*?-->|<[^>]+>|[^<]+', re.S)
LETTER = re.compile(r'[A-Za-zÀ-žА-я]')
LANG_MARK = ('<!--lang-->', '<!--/lang-->')

# Crtane zastave: zaobljen pravougaonik, debela kontura, "3D" donja ivica i odsjaj.
# Platno je 64x50: zastava 60x40 na (2,2), ispod nje tamna ivica od 5 px.
def _cartoon(uid, inner):
    c = 'ma-fc-' + uid
    return ('<svg class="ma-flagico" viewBox="0 0 64 50" width="44" height="34" aria-hidden="true">'
            '<rect x="2" y="6" width="60" height="40" rx="11" fill="#1b2a41"/>'
            '<clipPath id="%s"><rect x="2" y="2" width="60" height="40" rx="11"/></clipPath>'
            '<g clip-path="url(#%s)"><g transform="translate(2 2)">%s</g>'
            '<path d="M2,2 h60 v9 c-18,4 -42,4 -60,0 z" fill="#fff" opacity=".14"/></g>'
            '<rect x="2" y="2" width="60" height="40" rx="11" fill="none" stroke="#1b2a41" stroke-width="3"/>'
            '<path d="M44,8 h8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>'
            '</svg>') % (c, c, inner)


def flag_en(uid):
    q = 'ma-fq-' + uid
    inner = ('<clipPath id="%s"><path d="M30,20 h30 v20 z v20 h-30 z h-30 v-20 z v-20 h30 z"/></clipPath>'
             '<rect width="60" height="40" fill="#1F3C8F"/>'
             '<path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" stroke-width="9"/>'
             '<path d="M0,0 L60,40 M60,0 L0,40" clip-path="url(#%s)" stroke="#E5383B" stroke-width="5"/>'
             '<path d="M30,0 v40 M0,20 h60" stroke="#fff" stroke-width="14"/>'
             '<path d="M30,0 v40 M0,20 h60" stroke="#E5383B" stroke-width="8"/>') % (q, q)
    return _cartoon('en' + uid, inner)


def flag_sr(uid):
    inner = ('<rect width="60" height="14" fill="#E5383B"/><rect y="13.5" width="60" height="13.5" fill="#1F4E9E"/>'
             '<rect y="26.5" width="60" height="13.5" fill="#fff"/>')
    return _cartoon('sr' + uid, inner)


def pages():
    out = []
    for sr in SLUGS:
        f = os.path.join(ROOT, sr.strip('/'), 'index.html') if sr != '/' else os.path.join(ROOT, 'index.html')
        if os.path.isfile(f):
            out.append((sr, f))
        else:
            print('NEMA FAJLA', sr, file=sys.stderr)
    return out


def tag_name(tok):
    m = re.match(r'</?\s*([a-zA-Z0-9-]+)', tok)
    return m.group(1).lower() if m else ''


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


def units_in(tokens):
    """Vraća listu (start, end) indeksa tokena koji čine prevodive celine."""
    runs, cur = [], []
    skip = None
    for i, t in enumerate(tokens):
        if skip:
            if t.startswith('</') and tag_name(t) == skip:
                skip = None
            continue
        if t.startswith('<!--'):
            if cur:
                runs.append(cur)
                cur = []
            continue
        if t.startswith('<'):
            n = tag_name(t)
            if n in SKIP_BLOCKS and not t.startswith('</'):
                if cur:
                    runs.append(cur)
                    cur = []
                if not t.endswith('/>'):
                    skip = n
                continue
            if n in INLINE:
                cur.append(i)
                continue
            if cur:
                runs.append(cur)
                cur = []
            continue
        cur.append(i)
    if cur:
        runs.append(cur)
    result = []
    for run in runs:
        # nespareni inline tagovi su granice
        stack, pair = [], {}
        for i in run:
            t = tokens[i]
            if not t.startswith('<'):
                continue
            n = tag_name(t)
            if n in VOID or t.endswith('/>'):
                pair[i] = i
            elif t.startswith('</'):
                for k in range(len(stack) - 1, -1, -1):
                    if tag_name(tokens[stack[k]]) == n:
                        o = stack.pop(k)
                        pair[o] = i
                        pair[i] = o
                        break
            else:
                stack.append(i)
        sub = []
        for i in run:
            if tokens[i].startswith('<') and i not in pair:
                if sub:
                    result.append(sub)
                sub = []
            else:
                sub.append(i)
        if sub:
            result.append(sub)
    final = []
    for sub in result:
        # skini spoljne razmake i prazne tagove sa ivica (npr. ikonice), ali ne parove koji obuhvataju tekst
        text = ''.join(html.unescape(tokens[i]) for i in sub if not tokens[i].startswith('<'))
        if LETTER.search(text):
            final.append(sub)
    return final


def encode(tokens, sub):
    """Celina -> (ključ, lista tagova po indeksu, vodeći razmak, prateći razmak)."""
    tags, out, stack = [], [], []
    for i in sub:
        t = tokens[i]
        if t.startswith('<'):
            n = tag_name(t)
            if n in VOID or t.endswith('/>'):
                tags.append(t)
                out.append('⟦%d/⟧' % (len(tags) - 1))
            elif t.startswith('</'):
                k = stack.pop()
                out.append('⟦/%d⟧' % k)
                tags.append(t)
            else:
                tags.append(t)
                stack.append(len(tags) - 1)
                out.append('⟦%d⟧' % (len(tags) - 1))
        else:
            out.append(html.unescape(t))
    raw = ''.join(out)
    lead = re.match(r'\s*', raw).group(0)
    trail = re.search(r'\s*$', raw).group(0)
    return norm(raw), tags, lead, trail


def decode(text, tags):
    def rep(m):
        if m.group(1):
            return tags[int(m.group(2)) + 1] if False else closing(tags, int(m.group(2)))
        return tags[int(m.group(2))]
    out, pos = [], 0
    for m in re.finditer(r'⟦(/?)(\d+)(/?)⟧', text):
        out.append(html.escape(text[pos:m.start()], quote=False))
        n = int(m.group(2))
        if m.group(1):
            out.append(closing(tags, n))
        else:
            out.append(tags[n])
        pos = m.end()
    out.append(html.escape(text[pos:], quote=False))
    return ''.join(out)


def closing(tags, n):
    # zatvarajući tag para n: prvi sledeći zatvarajući tag istog imena koji nije već dodeljen
    name = tag_name(tags[n])
    return '</%s>' % name


def attr_units(s):
    for m in re.finditer(r'<[a-zA-Z][^>]*>', s):
        tag = m.group(0)
        for a in ATTRS:
            for am in re.finditer(r'\s%s="([^"]*)"' % re.escape(a), tag):
                v = html.unescape(am.group(1))
                if LETTER.search(v):
                    yield v
        if META_CONTENT.match(tag):
            cm = re.search(r'\scontent="([^"]*)"', tag)
            if cm and LETTER.search(cm.group(1)):
                yield html.unescape(cm.group(1))
        if re.match(r'<input\b', tag) and re.search(r'type="(?:submit|button)"', tag):
            vm = re.search(r'\svalue="([^"]*)"', tag)
            if vm and LETTER.search(vm.group(1)):
                yield html.unescape(vm.group(1))


def ld_strings(s):
    for m in re.finditer(r'(<script type="application/ld\+json">)(.*?)(</script>)', s, re.S):
        data = json.loads(m.group(2))
        yield from walk_ld(data)


def walk_ld(o, key=None):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from walk_ld(v, k)
    elif isinstance(o, list):
        for v in o:
            yield from walk_ld(v, key)
    elif isinstance(o, str) and key in LD_KEYS and LETTER.search(o):
        yield o


def strip_lang(s):
    """Uklanja ranije dodate oznake (zastava, hreflang) da bi build bio ponovljiv."""
    return re.sub(re.escape(LANG_MARK[0]) + r'.*?' + re.escape(LANG_MARK[1]), '', s, flags=re.S)


def extract():
    seen = {}
    order = []
    for sr, f in pages():
        s = strip_lang(open(f, encoding='utf-8').read())
        tokens = TOKEN.findall(s)
        keys = []
        for sub in units_in(tokens):
            keys.append(encode(tokens, sub)[0])
        keys += list(attr_units(s))
        keys += list(ld_strings(s))
        for k in keys:
            if k not in seen:
                seen[k] = sr
                order.append(k)
    data = [{'sr': k, 'page': seen[k]} for k in order]
    json.dump(data, open(os.path.join(HERE, 'units.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(data), 'jedinstvenih tekstova;', sum(len(d['sr']) for d in data), 'znakova')


def load_tr():
    p = os.path.join(HERE, 'en.json')
    tr = {}
    for name in sorted(os.listdir(HERE)):
        if re.match(r'en(\..+)?\.json$', name):
            tr.update(json.load(open(os.path.join(HERE, name), encoding='utf-8')))
    return tr


def url_map(u):
    """Apsolutna srpska adresa -> engleska (samo za poznate strane)."""
    if not u.startswith(BASE + '/'):
        return u
    rest = u[len(BASE):]
    m = re.match(r'([^#?]*)(.*)$', rest)
    path, tail = m.group(1), m.group(2)
    if not path.endswith('/') and '.' not in path.rsplit('/', 1)[-1]:
        path += '/'
    if path in SLUGS:
        return BASE + SLUGS[path] + tail
    return u


def rewrite_urls(s):
    return re.sub(re.escape(BASE) + r'/[^"\'\s<>)]*', lambda m: url_map(m.group(0)), s)


def lang_link(target, to_en, small=False):
    cls = 'ma-lang ma-lang--sm' if small else 'ma-lang'
    if to_en:
        return '%s<a class="%s" href="%s" hreflang="en" lang="en" title="English" aria-label="English version">%s</a>%s' % (LANG_MARK[0], cls, target, flag_en('s' if small else 'd'), LANG_MARK[1])
    return '%s<a class="%s" href="%s" hreflang="sr-Latn" lang="sr-Latn" title="Srpski" aria-label="Srpska verzija">%s</a>%s' % (LANG_MARK[0], cls, target, flag_sr('s' if small else 'd'), LANG_MARK[1])


def add_lang(s, sr_url, en_url, is_en):
    other = sr_url if is_en else en_url
    alt = '%s<link rel="alternate" hreflang="sr-Latn" href="%s" />\n<link rel="alternate" hreflang="en" href="%s" />\n<link rel="alternate" hreflang="x-default" href="%s" />\n%s' % (LANG_MARK[0], sr_url, en_url, sr_url, LANG_MARK[1])
    s = s.replace('</head>', alt + '</head>', 1)
    # pored dugmeta Upis (desktop) i pored dugmeta Meni (mobilni)
    s, n = re.subn(r'(<a class="ma-nav__cta"[^>]*>.*?</a>)', lambda m: m.group(1) + lang_link(other, not is_en), s, count=1, flags=re.S)
    s, k = re.subn(r'(<a class="ma-burger")', lambda m: lang_link(other, not is_en, True) + m.group(1), s, count=1)
    if not (n and k):
        print('UPOZORENJE: zastava nije ubačena', sr_url, n, k, file=sys.stderr)
    return s


def translate_page(s, tr, missing):
    def t(v):
        if v in tr and tr[v]:
            return tr[v]
        missing.add(v)
        return v
    tokens = TOKEN.findall(s)
    subs = units_in(tokens)
    repl = {}
    for sub in subs:
        key, tags, lead, trail = encode(tokens, sub)
        en = t(key)
        if en is key:
            continue
        try:
            repl[sub[0]] = (sub[-1], lead + decode(en, tags) + trail)
        except (IndexError, ValueError):
            print('LOŠE OZNAKE u prevodu:', key[:80], file=sys.stderr)
    out, i = [], 0
    while i < len(tokens):
        if i in repl:
            end, text = repl[i]
            out.append(text)
            i = end + 1
        else:
            out.append(tokens[i])
            i += 1
    s = ''.join(out)

    def fix_tag(m):
        tag = m.group(0)
        for a in ATTRS:
            tag = re.sub(r'(\s%s=")([^"]*)(")' % re.escape(a), lambda am: am.group(1) + (html.escape(t(html.unescape(am.group(2))), quote=True) if LETTER.search(am.group(2)) else am.group(2)) + am.group(3), tag)
        if META_CONTENT.match(tag):
            tag = re.sub(r'(\scontent=")([^"]*)(")', lambda am: am.group(1) + html.escape(t(html.unescape(am.group(2))), quote=True) + am.group(3), tag)
        if re.match(r'<input\b', tag) and re.search(r'type="(?:submit|button)"', tag):
            tag = re.sub(r'(\svalue=")([^"]*)(")', lambda am: am.group(1) + (html.escape(t(html.unescape(am.group(2))), quote=True) if LETTER.search(am.group(2)) else am.group(2)) + am.group(3), tag)
        return tag
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', s, flags=re.S)
    for idx in range(0, len(parts), 2):
        parts[idx] = re.sub(r'<[a-zA-Z][^>]*>', fix_tag, parts[idx])
    s = ''.join(parts)

    def fix_ld(m):
        data = json.loads(m.group(2))

        def w(o, key=None):
            if isinstance(o, dict):
                return {k: ('en' if k == 'inLanguage' else w(v, k)) for k, v in o.items()}
            if isinstance(o, list):
                return [w(v, key) for v in o]
            if isinstance(o, str) and key in LD_KEYS and LETTER.search(o):
                return t(o)
            return o
        return m.group(1) + json.dumps(w(data), ensure_ascii=False, separators=(',', ':')) + m.group(3)
    s = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', fix_ld, s, flags=re.S)
    s = s.replace('<html lang="sr-Latn"', '<html lang="en"', 1)
    s = s.replace('content="sr_RS"', 'content="en_GB"')
    return s


def build(write=True):
    tr = load_tr()
    missing = set()
    for sr, f in pages():
        src = strip_lang(open(f, encoding='utf-8').read())
        en_path = SLUGS[sr]
        sr_url, en_url = BASE + sr, BASE + en_path
        en = rewrite_urls(translate_page(src, tr, missing))
        en = add_lang(en, sr_url, en_url, True)
        if write:
            out = os.path.join(ROOT, en_path.strip('/'), 'index.html')
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, 'w', encoding='utf-8', newline='').write(en)
            open(f, 'w', encoding='utf-8', newline='').write(add_lang(src, sr_url, en_url, False))
    # 404: samo zastava ka engleskoj početnoj
    f404 = os.path.join(ROOT, '404.html')
    if write and os.path.isfile(f404):
        s = strip_lang(open(f404, encoding='utf-8').read())
        s = re.sub(r'(<a class="ma-nav__cta"[^>]*>.*?</a>)', lambda m: m.group(1) + lang_link(BASE + '/en/', True), s, count=1, flags=re.S)
        s = re.sub(r'(<a class="ma-burger")', lambda m: lang_link(BASE + '/en/', True, True) + m.group(1), s, count=1)
        open(f404, 'w', encoding='utf-8', newline='').write(s)
    return missing


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'extract':
        extract()
    elif cmd == 'build':
        miss = build()
        print('Gotovo.', len(miss), 'tekstova bez prevoda (ostali na srpskom).')
    elif cmd == 'missing':
        miss = build(write=False)
        units = json.load(open(os.path.join(HERE, 'units.json'), encoding='utf-8'))
        for u in units:
            if u['sr'] in miss:
                print(u['page'], '|', u['sr'])
    else:
        print(__doc__)
