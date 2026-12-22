"""Extrai acordes, tom e funções de um arquivo de cifra. Só biblioteca padrão.

O vocabulário de tipos é o de QUALITIES em app/index.html. O corpo guarda a letra: a saída é só local.
"""
import re

NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
_BASE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}

SUFFIX = {
    'maj': '', 'min': 'm', 'dim': 'dim', 'aug': 'aug', 'sus2': 'sus2', 'sus4': 'sus4', '6': '6', 'm6': 'm6',
    '7': '7', 'maj7': '7M', 'm7': 'm7', 'm7b5': 'm7(b5)', 'dim7': 'dim7', 'mMaj7': 'm(7M)', '7sus4': '7sus4',
    '7#5': '7(#5)', '7b5': '7(b5)', 'maj7#5': '7M(#5)', 'add9': 'add9', '9': '9', 'maj9': '7M(9)', 'm9': 'm9',
    '7b9': '7(b9)', '7#9': '7(#9)', '7#11': '7(#11)', '7b13': '7(b13)', '13': '13',
}


def pc_of(root, acc=''):
    return (_BASE[root] + {'#': 1, 'b': -1, '': 0}[acc]) % 12


# ---------- um acorde ----------

_CHORD = re.compile(r'^([A-G])([#b]?)(.*?)(?:/([A-G])([#b]?))?$')
_PART = re.compile(r'maj|add|sus|M|[#b+\-]?\d{1,2}(?:[+\-]|[#b](?!\d))?|\+|-')


def parse_chord(token, brazilian=True):
    """'F#m7/5-' -> {'pc': 6, 'q': 'm7b5', 'bass': None, 'approx': False}; None se não for acorde."""
    t = token.replace('♯', '#').replace('♭', 'b')
    m = _CHORD.match(t)
    if not m:
        return None
    root, acc, suf, broot, bacc = m.groups()
    if len(suf) > 14 or suf.count('(') != suf.count(')'):
        return None
    q = _quality(suf, brazilian)
    if q is None:
        return None
    bass = pc_of(broot, bacc) if broot else None
    pc = pc_of(root, acc)
    return {'pc': pc, 'q': q[0], 'bass': None if bass == pc else bass, 'approx': q[1]}


def _quality(suf, brazilian):
    s = suf.replace('°', 'o').replace('º', 'o').replace('ø', 'm7b5').replace('Δ', 'M7')
    s = re.sub(r'7\s*(\+|M)(?!\d)|[Mm]aj7|ma7|M7|7[Mm]aj', 'M7', s)
    s = re.sub(r'[()\[\],/ ]+', ' ', s).strip()
    minor = dim = aug = False
    m = re.match(r'(min|m(?!aj|a7)|-(?!\d))', s)
    if m:
        minor, s = True, s[m.end():]
    m = re.match(r'(dim|o)', s)
    if m:
        dim, s = True, s[m.end():]
    m = re.match(r'(aug|\+(?!\d))', s)
    if m:
        aug, s = True, s[m.end():]

    maj7 = 'M7' in s
    s = s.replace('M7', ' ')
    parts, pos = [], 0
    for p in _PART.finditer(s):
        if s[pos:p.start()].strip():
            return None
        parts.append(p.group())
        pos = p.end()
    if s[pos:].strip():
        return None

    ext, sus, add = set(), None, False
    for i, p in enumerate(parts):
        if p in ('maj', 'M'):
            maj7 = True
        elif p == 'add':
            add = True
        elif p == 'sus':
            sus = 'sus4'
        elif p == '+':
            ext.add('#5')
        elif p == '-':
            ext.add('b5')
        else:
            n = int(re.search(r'\d+', p).group())
            if n not in (2, 4, 5, 6, 7, 9, 11, 13):
                return None
            mod = '#' if ('#' in p or '+' in p) else 'b' if ('b' in p or '-' in p) else ''
            if i and parts[i - 1] == 'sus' and n in (2, 4):
                sus = 'sus%d' % n
            else:
                ext.add(mod + str(n))
    return _resolve(minor, dim, aug, maj7, sus, add, ext, brazilian)


def _resolve(minor, dim, aug, maj7, sus, add, ext, brazilian):
    seventh = '7' in ext or maj7
    if '4' in ext:
        sus = 'sus4'
    if '2' in ext and not minor:
        sus = 'sus2'
    used = {'7', '4', '2', '5'}

    def out(q, *extra):
        rest = ext - used - set(extra)
        return q, bool(rest)

    if dim:
        return out('dim7') if '7' in ext else out('dim')
    if minor:
        if 'b5' in ext:
            return out('m7b5', 'b5') if seventh else out('dim', 'b5')
        if maj7:
            return out('mMaj7')
        if '7' in ext:
            return out('m9', '9') if '9' in ext else out('m7')
        if '6' in ext:
            return out('m6', '6')
        if '9' in ext:
            return ('m9', True) if not add else ('min', True)
        return ('min', bool(ext - {'5'}) or bool(sus))
    if maj7:
        if aug or '#5' in ext:
            return out('maj7#5', '#5')
        return out('maj9', '9') if '9' in ext else out('maj7')
    if sus and seventh:
        return out('7sus4') if sus == 'sus4' else ('7', True)
    if sus:
        return out(sus)
    if seventh:
        for alt, q in (('b9', '7b9'), ('#9', '7#9'), ('13', '13'), ('b13', '7b13'), ('#11', '7#11'),
                       ('#5', '7#5'), ('b5', '7b5'), ('9', '9')):
            if alt in ext:
                return out(q, alt, '9' if q == '13' else alt)
        return ('7#5', False) if aug else out('7')
    if aug or '#5' in ext:
        return out('aug', '#5')
    if 'b5' in ext:
        return ('maj', True)
    if '13' in ext:
        return out('13', '13', '9')
    if '6' in ext:
        return out('6', '6')
    if '9' in ext:
        # na cifra brasileira "C9" é add9; na internacional é a tétrade com nona
        return out('add9', '9') if (brazilian or add) else out('9', '9')
    if '11' in ext:
        return ('maj', True)
    return ('maj', '5' in ext)  # power chord vira maior aproximado


def chord_name(c):
    name = NOTES[c['pc']] + SUFFIX[c['q']]
    return name + '/' + NOTES[c['bass']] if c['bass'] is not None else name


# ---------- linhas ----------

_TAB = re.compile(r'^\s*[EADGBe]?[#b]?\s*[|:]?-{2,}|-{3,}.*-{3,}|\|-')
_DIAGRAM = re.compile(r'(?<![\w/])[xX0-9]{6}(?![\w/])|=\s*[xX0-9]')
_HEADER = re.compile(r'^\s*(from|to|subject|date|message-id|newsgroups|organization|artist|song|title|album)\s*:', re.I)
_LABEL = re.compile(r'^\s*[\[(]?\s*(intro(du[cç][aã]o)?|solo|refr[aã]o|chorus|verse|bridge|final|riff( [a-z0-9])?|'
                    r'parte \w+|primeira parte|segunda parte|pr[eé][- ]refr[aã]o|outro|interl[uú]dio|coda)'
                    r'\s*\d*\s*[\])]?\s*[:\-]?\s*', re.I)
_NOISE = re.compile(r'^([|:\-–—.\\/%*~>+=()\[\]]+|\(?\d+\s*[xX]\)?|\(?[xX]\s*\d+\)?|N\.?C\.?|bis|etc\.?)$', re.I)
_TOM = re.compile(r'^\s*(?:tom|tonalidade|key)\s*[:=]\s*\[?\s*([A-G])([#b]?)\s*(m(?!aj))?', re.I)


def chord_line(line, brazilian=True):
    """(acordes, desconhecidos) se for linha de acordes; None se for letra, tablatura etc."""
    if _TAB.search(line) or _DIAGRAM.search(line) or _HEADER.match(line):
        return None
    original, pos = line, 0
    line = _LABEL.sub('', line, count=1)
    pos = len(original) - len(line)
    chords, unknown, words = [], [], 0
    # separa "C - G | Am" e "[Em]" sem quebrar "C7(9)" nem "G/B"
    for raw in re.split(r'\s+|\||\^|\s-\s|(?<=[A-G0-9m#b)])-(?=[A-G])', line):
        tok = re.sub(r'\)\(?(\d[xX]|[xX]\d)\)?$', '', raw.strip('.,;:*~'))
        if tok[:1] in '([' and (tok.count('(') > tok.count(')') or tok[:1] == '['):
            tok = tok[1:]
        if tok[-1:] in ')]' and (tok.count(')') > tok.count('(') or tok[-1:] == ']'):
            tok = tok[:-1]
        if tok.startswith('(') and tok.endswith(')'):
            tok = tok[1:-1]
        if not tok or _NOISE.match(tok):
            continue
        c = parse_chord(tok, brazilian)
        if c:
            c['col'] = original.find(tok, pos)
            pos = c['col'] + len(tok)
            chords.append(c)
        else:
            words += 1
            if tok[0] in _BASE and len(tok) <= 12 and re.search(r'[0-9#+°º/(]', tok):
                unknown.append(tok)
    total = len(chords) + words
    if not chords or len(chords) / total < 0.6:
        return None
    return chords, unknown


def inline_chords(line, brazilian=True):
    """Formato "[Am]letra [G]letra": só vale com 2 ou mais acordes entre colchetes na linha."""
    found, text, last = [], '', 0
    for m in re.finditer(r'\[([^\]\s]{1,12})\]', line):
        c = parse_chord(m[1], brazilian)
        if c:
            text += line[last:m.start()]
            last = m.end()
            found.append(dict(c, col=len(text)))  # coluna sobre a letra, já sem os colchetes
    return (found, [], text + line[last:]) if len(found) >= 2 else None


# ---------- tom ----------

# grau (semitons da tônica) -> tipos diatônicos ou muito comuns
_MAJ = {0: 'maj', 2: 'min', 4: 'min', 5: 'maj', 7: 'maj', 9: 'min', 11: 'dim'}
_MIN = {0: 'min', 2: 'dim', 3: 'maj', 5: 'min', 7: 'maj', 8: 'maj', 10: 'maj'}


def _family(q):
    if q in ('min', 'm6', 'm7', 'm9', 'mMaj7'):
        return 'min'
    if q in ('dim', 'dim7', 'm7b5'):
        return 'dim'
    return 'maj'


def guess_key(chords):
    """(pc, menor) que melhor explica os acordes."""
    if not chords:
        return None
    best = None
    for tonic in range(12):
        for minor, table in ((False, _MAJ), (True, _MIN)):
            score = 0.0
            for c in chords:
                deg, fam = (c['pc'] - tonic) % 12, _family(c['q'])
                if table.get(deg) == fam:
                    score += 1.5 if deg == 0 else 1.0
                elif minor and deg == 7 and fam == 'min':
                    score += 0.8
                elif deg not in table:
                    score -= 0.5
            tonic_fam = 'min' if minor else 'maj'
            n = len(chords)
            for c, weight in ((chords[0], 0.12), (chords[-1], 0.2)):
                if c['pc'] == tonic and _family(c['q']) == tonic_fam:
                    score += weight * n
            for a, b in zip(chords, chords[1:]):  # V7 -> I
                if a['q'] in ('7', '9', '13', '7b9', '7sus4') and b['pc'] == tonic and (a['pc'] - tonic) % 12 == 7:
                    score += 0.6
            if best is None or score > best[0]:
                best = (score, tonic, minor)
    return best[1], best[2]


_ROMAN = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII']


def function_of(c, tonic):
    """Grau romano: minúsculo para menor e diminuto, mais o sufixo do tipo."""
    r = _ROMAN[(c['pc'] - tonic) % 12]
    fam = _family(c['q'])
    if fam != 'maj':
        r = r.lower()
    sfx = SUFFIX[c['q']]
    if c['q'] == 'm7b5':
        return r + 'ø'
    if fam == 'min':
        sfx = sfx[1:]
    if fam == 'dim':
        sfx = '°7' if c['q'] == 'dim7' else '°'
    return r + sfx


# ---------- categorias ----------

# padrões como (intervalo até o próximo acorde, famílias): não dependem do tom estimado
_M, _m = ('maj',), ('min',)
PATTERNS = {
    'ii-V-I': ((5, 5), (('min', 'dim'), _M, _M)),
    'I-V-vi-IV': ((7, 2, 8), (_M, _M, _m, _M)),
    'vi-IV-I-V': ((8, 7, 7), (_m, _M, _M, _M)),
    'I-IV-V': ((5, 2), (_M, _M, _M)),
    'I-vi-IV-V': ((9, 8, 2), (_M, _m, _M, _M)),
}
_SIMPLE = ('maj', 'min', '7', 'm7')


def progressions(chords):
    seq = []
    for c in chords:  # junta repetições seguidas
        item = (c['pc'], _family(c['q']))
        if not seq or seq[-1] != item:
            seq.append(item)
    found = []
    for name, (steps, families) in PATTERNS.items():
        for i in range(len(seq) - len(steps)):
            part = seq[i:i + len(families)]
            if all(f in ok for (_, f), ok in zip(part, families)) and \
                    all((b[0] - a[0]) % 12 == s for a, b, s in zip(part, part[1:], steps)):
                found.append(name)
                break
    return found


def difficulty(chords):
    """Pelo vocabulário da música; não considera pestana nem andamento."""
    distinct = {(c['pc'], c['q'], c['bass']) for c in chords}
    if not distinct:
        return None
    hard = sum(q not in _SIMPLE or bass is not None for _, q, bass in distinct) / len(distinct)
    if len(distinct) <= 6 and hard <= 0.2:
        return 'fácil'
    return 'difícil' if len(distinct) > 12 or hard > 0.5 else 'médio'


# ---------- arquivo ----------

def decode(data):
    try:
        return data.decode('utf-8-sig'), 'utf-8'
    except UnicodeDecodeError:
        return data.decode('cp1252', 'replace'), 'latin-1'


def parse_text(text, brazilian=True):
    """'corpo' tem cada linha do arquivo, numerada: acordes [coluna, nome] e/ou texto."""
    chords, unknown, body, declared = [], [], [], None
    for n, line in enumerate(text.expandtabs(8).splitlines(), 1):
        if _HEADER.match(line):
            continue  # cabeçalho de e-mail dos internacionais
        if declared is None:
            m = _TOM.match(line)
            if m:
                declared = (pc_of(m[1].upper(), m[2]), bool(m[3]))
                continue
        found = chord_line(line, brazilian) or inline_chords(line, brazilian)
        if not found:
            body.append({'n': n, 'texto': line.rstrip()})
            continue
        row = {'n': n, 'acordes': [[c['col'], chord_name(c)] for c in found[0]]}
        label = _LABEL.match(line)
        if label:
            row['secao'] = label[1]
        if len(found) > 2:
            row['texto'] = found[2].rstrip()
        body.append(row)
        chords += found[0]
        unknown += found[1]
    guessed = guess_key(chords)
    key = declared or guessed
    return {
        'key': key and NOTES[key[0]] + ('m' if key[1] else ''),
        'key_source': 'declarado' if declared else 'estimado' if guessed else None,
        'key_guess': guessed and NOTES[guessed[0]] + ('m' if guessed[1] else ''),
        'modo': key and ('menor' if key[1] else 'maior'),
        'dificuldade': difficulty(chords),
        'progressoes': progressions(chords),
        'acordes_distintos': sorted({chord_name(c) for c in chords}),
        'funcoes': [function_of(c, key[0]) for c in chords] if key else [],
        'corpo': body,
        'n_chords': len(chords),
        'n_approx': sum(c['approx'] for c in chords),
        'unknown': unknown,
    }
