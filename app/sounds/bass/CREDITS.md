# Baixos gravados

Notas de baixo cortadas, afinadas e convertidas para MP3 mono (64 kbps), reunidas em um arquivo por timbre.

| Arquivo | Nome no app | Origem |
|---|---|---|
| `redondo-1.bin` | Redondo | Black And Blue Basses (darkblack), Karoryfer Samples: https://github.com/sfzinstruments/karoryfer.black-and-blue-basses |
| `firme-1.bin` | Firme | Black And Blue Basses (babyblue), Karoryfer Samples: https://github.com/sfzinstruments/karoryfer.black-and-blue-basses |
| `rasgado-1.bin` | Rasgado | Growlybass, Karoryfer Samples: https://github.com/sfzinstruments/karoryfer.growlybass |
| `acustico-1.bin` | Acústico | Meatbass (pizzicato), Karoryfer Samples: https://github.com/sfzinstruments/karoryfer.meatbass |

- Licença: CC0 1.0 (domínio público), conferida no arquivo de licença de cada repositório. Uso livre, inclusive comercial, sem exigência de crédito.
- Dois toques (leve e forte) e duas gravações por nota, a cada terça menor. As demais notas mudam a altura da mais próxima.
- Formato: 4 bytes (tamanho do índice, little-endian), índice JSON `[nota MIDI, toque, desvio em cents, bytes]` e os MP3 em sequência.
- Ao trocar as gravações, mude o número no nome do arquivo: o som fica guardado no aparelho de quem usa.
