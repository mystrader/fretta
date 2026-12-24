# Órgão, cordas e flauta gravados

| Arquivo | Nome no app | Origem |
|---|---|---|
| `orgao-1.bin` | Órgão | VSCO 2 Community Edition, órgão gravado por Simon Dalzell (Ivy Audio) |
| `cordas-1.bin` | Cordas | VSCO 2 Community Edition, naipes de violoncelos, violas e violinos |
| `flauta-1.bin` | Flauta | VSCO 2 Community Edition, flauta com vibrato |

- Origem: Versilian Studios, https://github.com/sgossner/VSCO-2-CE
- Licença: CC0 1.0 (domínio público), conferida no arquivo LICENSE do repositório. O crédito aos autores é incentivado, não obrigatório.
- MP3 mono (64 kbps). O volume do trecho sustentado foi estabilizado e o miolo se repete enquanto a nota durar.
- Formato: 4 bytes (tamanho do índice, little-endian), índice JSON `[nota MIDI, toque, desvio em cents, bytes, início e fim da repetição em segundos]` e os MP3 em sequência.
- Ao trocar as gravações, mude o número no nome do arquivo: o som fica guardado no aparelho de quem usa.
