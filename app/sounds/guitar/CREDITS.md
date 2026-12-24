# Guitarras gravadas

Notas de guitarra cortadas, afinadas e convertidas para MP3 mono (72 kbps), reunidas em um arquivo por guitarra.

| Arquivo | Nome no app | Origem |
|---|---|---|
| `epiphone-1.bin` | Encorpada | Emilyguitar, da Karoryfer Samples (Epiphone tocada por D. Smolken): https://github.com/sfzinstruments/karoryfer.emilyguitar |
| `gretsch-1.bin` | Cristalina | Black And Green Guitars, da Karoryfer Samples (Gretsch Anniversary gravada por Brian Wood): https://github.com/sfzinstruments/karoryfer.black-and-green-guitars |

- Licença das duas: CC0 1.0 (domínio público), conferida no arquivo LICENSE de cada repositório. Uso livre, inclusive comercial, sem exigência de crédito.
- Dois toques (leve e forte) e duas gravações por nota, a cada terça menor. As demais notas mudam a altura da mais próxima.
- Formato: 4 bytes (tamanho do índice, little-endian), índice JSON `[nota MIDI, toque, desvio em cents, bytes]` e os MP3 em sequência.
- Ao trocar as gravações, mude o número no nome do arquivo: o som fica guardado no aparelho de quem usa.
