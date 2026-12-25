# Órgão, cordas, flauta e pads

| Arquivo | Nome no app | Origem | Licença |
|---|---|---|---|
| `orgao-1.bin` | Órgão | VSCO 2 Community Edition, órgão gravado por Simon Dalzell (Ivy Audio) | CC0 1.0 |
| `cordas-1.bin` | Cordas | VSCO 2 Community Edition, naipes de violoncelos, violas e violinos | CC0 1.0 |
| `flauta-1.bin` | Flauta | VSCO 2 Community Edition, flauta com vibrato | CC0 1.0 |
| `coral-1.bin` | Coral | epic-choir, por thepok, derivado do VocalSet | **CC BY 4.0** |
| `sintetizador-1.bin` | Sintetizador | Síntese aditiva feita para o Fretta | do projeto |
| `sino-1.bin` | Sino | Síntese aditiva feita para o Fretta | do projeto |

- VSCO 2: Versilian Studios, https://github.com/sgossner/VSCO-2-CE. Licença conferida no arquivo LICENSE do repositório. O crédito aos autores é incentivado, não obrigatório.
- **Coral, crédito obrigatório:** Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513 — epic-choir by thepok, https://github.com/thepok/epic-choir. Licença: https://creativecommons.org/licenses/by/4.0/
- Mudanças feitas no coral: nove notas da vogal "ah" (dinâmica média, de baixo a soprano), volume nivelado, miolo com repetição sem emenda e conversão para MP3. Os autores do VocalSet e do epic-choir não endossam o Fretta.
- Órgão, cordas e flauta: MP3 mono, 64 kbps. Coral, sintetizador e sino: MP3 estéreo, de 64 a 96 kbps. O miolo se repete enquanto a nota durar.
- Formato: 4 bytes (tamanho do índice, little-endian), índice JSON `[nota MIDI, toque, desvio em cents, bytes, início e fim da repetição em segundos]` e os MP3 em sequência.
- Ao trocar as gravações, mude o número no nome do arquivo: o som fica guardado no aparelho de quem usa.
