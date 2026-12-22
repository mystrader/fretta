"""Roda o parser numa amostra e imprime só números e caminhos (nunca letra nem cifra).

A saída em rag/saida/ tem a letra: é para uso local, não versionar nem publicar.

python3 rag/run.py            # 400 arquivos
python3 rag/run.py -n 0       # tudo
Saída detalhada em rag/saida/ (fora do git).
"""
import argparse
import collections
import json
import pathlib
import random

from cifra_parser import NOTES, decode, parse_text

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ACERVO = RAIZ / 'assets' / 'MATERIAL' / 'CIFRAS'


def motivo_falha(r):
    """None se o arquivo passou."""
    if r['n_chords'] == 0:
        return 'nenhuma linha de acordes'
    if r['n_chords'] < 4:
        return 'menos de 4 acordes'
    if len(r['unknown']) > 0.1 * r['n_chords']:
        return 'mais de 10% de acordes não reconhecidos'
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('-n', type=int, default=400, help='tamanho da amostra; 0 = tudo')
    ap.add_argument('--seed', type=int, default=1)
    args = ap.parse_args()

    todos = sorted(p for p in ACERVO.rglob('*') if p.suffix.lower() == '.txt')
    amostra = random.Random(args.seed).sample(todos, min(args.n, len(todos))) if args.n else todos

    saida = RAIZ / 'rag' / 'saida'
    saida.mkdir(exist_ok=True)
    enc, falhas, desconhecidos = collections.Counter(), [], collections.Counter()
    acordes = aprox = com_tom = tom_igual = tom_tonica = 0

    with open(saida / 'progressoes.jsonl', 'w', encoding='utf-8') as out:
        for p in amostra:
            partes = p.relative_to(ACERVO).parts
            br = 'Nacionais' in partes[0]
            texto, e = decode(p.read_bytes())
            enc[e] += 1
            r = parse_text(texto, br)
            acordes += r['n_chords']
            aprox += r['n_approx']
            desconhecidos.update(r['unknown'])
            falha = motivo_falha(r)
            if r['key_source'] == 'declarado' and r['key_guess']:
                com_tom += 1
                tom_igual += r['key'] == r['key_guess']
                tom_tonica += _relativa(r['key']) == _relativa(r['key_guess'])
            if falha:
                falhas.append((falha, str(p.relative_to(ACERVO))))
                continue
            del r['unknown'], r['key_guess']
            out.write(json.dumps({'origem': 'br' if br else 'int', 'artista': p.parent.name,
                                  'musica': p.stem,
                                  'arquivo': str(p.relative_to(ACERVO)), **r}, ensure_ascii=False) + '\n')

    total = len(amostra)
    with open(saida / 'falhas.txt', 'w', encoding='utf-8') as f:
        f.writelines(f'{m}\t{c}\n' for m, c in falhas)

    print(f'Arquivos .txt: {len(todos)} | processados: {total}')
    print(f'Passaram: {total - len(falhas)} ({(total - len(falhas)) / total:.1%}) | falharam: {len(falhas)}')
    print('Encoding:', dict(enc))
    print(f'Acordes: {acordes} | aproximados: {aprox / max(acordes, 1):.1%} | '
          f'não reconhecidos: {sum(desconhecidos.values())}')
    if com_tom:
        print(f'Tom estimado x declarado ({com_tom} arquivos): igual {tom_igual / com_tom:.0%}, '
              f'igual ou relativo {tom_tonica / com_tom:.0%}')
    print('Motivos:', dict(collections.Counter(m for m, _ in falhas)))
    print('Tokens não reconhecidos mais comuns:', desconhecidos.most_common(15))
    print('10 falhas de exemplo:')
    for m, c in falhas[:10]:
        print(f'  [{m}] {c}')


def _relativa(tom):
    """Leva o tom menor para o relativo maior."""
    return NOTES[(NOTES.index(tom[:-1]) + 3) % 12] if tom.endswith('m') else tom


if __name__ == '__main__':
    main()
