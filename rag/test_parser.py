"""python3 -m unittest discover -s rag"""
import unittest

from cifra_parser import chord_line, chord_name, decode, parse_chord, parse_text


class Acordes(unittest.TestCase):
    def nome(self, t, br=True):
        c = parse_chord(t, br)
        return c and chord_name(c)

    def test_notacoes(self):
        casos = {
            'C': 'C', 'Am': 'Am', 'C7+': 'C7M', 'C7M': 'C7M', 'Cmaj7': 'C7M', 'Cma7': 'C7M',
            'Dm7(b5)': 'Dm7(b5)', 'Dm7b5': 'Dm7(b5)', 'Dm7/5-': 'Dm7(b5)', 'Dm5-/7': 'Dm7(b5)',
            'G7/9': 'G9', 'G7(9)': 'G9', 'G7(b9)': 'G7(b9)', 'G7/9-': 'G7(b9)', 'G7/5+': 'G7(#5)',
            'G7(13)': 'G13', 'G4': 'Gsus4', 'G7/4': 'G7sus4', 'G7(4)': 'G7sus4', 'Gsus2': 'Gsus2',
            'C°': 'Cdim', 'Co7': 'Cdim7', 'C5+': 'Caug', 'C6': 'C6', 'Cm6': 'Cm6', 'Am7M': 'Am(7M)',
            'C7M(9)': 'C7M(9)', 'Am7(9)': 'Am9', 'Cadd9': 'Cadd9', 'G/B': 'G/B', 'Am7/G': 'Am7/G',
            'Bb': 'Bb', 'A#m': 'Bbm', 'C#7': 'C#7',
        }
        for entrada, saida in casos.items():
            with self.subTest(entrada):
                self.assertEqual(self.nome(entrada), saida)

    def test_nona_depende_da_origem(self):
        self.assertEqual(self.nome('C9', br=True), 'Cadd9')
        self.assertEqual(self.nome('C9', br=False), 'C9')

    def test_palavras_nao_sao_acordes(self):
        for t in ('Amor', 'Deus', 'Ela', 'Bem', 'Fala', 'Coda', 'Gira', 'a', 'e', 'Dó'):
            with self.subTest(t):
                self.assertIsNone(parse_chord(t))


class Linhas(unittest.TestCase):
    def nomes(self, linha):
        r = chord_line(linha)
        return r and [chord_name(c) for c in r[0]]

    def test_linha_de_acordes(self):
        self.assertEqual(self.nomes('  Am7   D7(9)   G7+  C/E'), ['Am7', 'D9', 'G7M', 'C/E'])
        self.assertEqual(self.nomes('Intro: C - G | Am F (2x)'), ['C', 'G', 'Am', 'F'])
        self.assertEqual(self.nomes('[Em] ( D  C )'), ['Em', 'D', 'C'])
        self.assertEqual(self.nomes('C-G-Am'), ['C', 'G', 'Am'])

    def test_nao_e_linha_de_acordes(self):
        for linha in ('E eu não sei dizer', 'A vida passa devagar', 'E|---2---3---|', 'C = x32010', ''):
            with self.subTest(linha):
                self.assertIsNone(chord_line(linha))


class Arquivo(unittest.TestCase):
    def test_tom_estimado_e_funcoes(self):
        r = parse_text('C  Am  Dm  G7\nletra qualquer aqui\nC  F  G7  C\n')
        self.assertEqual((r['key'], r['key_source']), ('C', 'estimado'))
        self.assertEqual(r['funcoes'][:4], ['I', 'vi', 'ii', 'V7'])
        self.assertEqual(r['corpo'][1], {'n': 2, 'texto': 'letra qualquer aqui'})
        self.assertEqual(r['corpo'][0]['acordes'][:2], [[0, 'C'], [3, 'Am']])

    def test_tom_declarado_vence(self):
        r = parse_text('Tom: Am\nAm  Dm  E7  Am\n')
        self.assertEqual((r['key'], r['key_source']), ('Am', 'declarado'))

    def test_colchetes_na_letra(self):
        r = parse_text('[Am]uma frase [G]qualquer [F]aqui [G]fim\n')
        linha = r['corpo'][0]
        self.assertEqual(linha['texto'], 'uma frase qualquer aqui fim')
        self.assertEqual(linha['acordes'], [[0, 'Am'], [10, 'G'], [19, 'F'], [24, 'G']])

    def test_categorias(self):
        r = parse_text('Intro: Dm7  G7  C7M\n')
        self.assertEqual(r['corpo'][0]['acordes'][0], [7, 'Dm7'])
        self.assertEqual(r['corpo'][0]['secao'], 'Intro')
        self.assertEqual(r['progressoes'], ['ii-V-I'])
        self.assertEqual(parse_text('C G Am F\n')['progressoes'], ['I-V-vi-IV'])
        self.assertEqual(parse_text('C G Am F\n')['dificuldade'], 'fácil')

    def test_latin1(self):
        self.assertEqual(decode('refrão'.encode('cp1252')), ('refrão', 'latin-1'))


if __name__ == '__main__':
    unittest.main()
