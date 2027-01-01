#!/usr/bin/env python3
"""Sobe a versão do app em todos os lugares. Uso: python3 tools/versao.py 0.68.0"""
import re, sys, pathlib

nova = sys.argv[1]
assert re.fullmatch(r'\d+\.\d+\.\d+', nova), 'use o formato 0.68.0'
app = pathlib.Path(__file__).resolve().parent.parent / 'app'
html, sw = app / 'index.html', app / 'sw.js'
h, w = html.read_text(encoding='utf-8'), sw.read_text(encoding='utf-8')
atual = re.search(r'js/app\.js\?v=([\d.]+)', h).group(1)
for arq in [html, *(app / 'js').rglob('*.js')]:
    t = arq.read_text(encoding='utf-8')
    n = t.replace('?v=' + atual, '?v=' + nova).replace('v' + atual, 'v' + nova)
    if n != t:
        arq.write_text(n, encoding='utf-8')
w = w.replace('?v=' + atual, '?v=' + nova)
w = re.sub(r"fretta-v(\d+)'", lambda m: f"fretta-v{int(m.group(1)) + 1}'", w, count=1)
sw.write_text(w, encoding='utf-8')
print(f'{atual} -> {nova}. Falta escrever a entrada no CHANGELOG.md.')
