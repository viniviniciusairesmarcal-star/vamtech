# O ouvido da VAMIA

Transforma voz em texto, dentro do celular. A rede começou com números aleatórios: nenhum modelo pronto foi usado. O PyTorch entra só como biblioteca de contas no treino. No celular, as contas são de `nucleo.c` e `../../app/ouvido.js`.

| Arquivo | O que faz |
|---|---|
| `prepara.py`, `prepara_mls.py` | juntam as gravações num arquivo só, com o texto em letras simples |
| `sons.py` | monta os sons de treino: ruído, eco, microfone ruim, palavras emendadas |
| `ouvido.py` | a rede: som → letras |
| `treina_voz.py` | o treino |
| `alinha.py` | descobre onde cada palavra começa e termina, para montar comandos com vozes reais |
| `sintetiza.py` | palavras raras (VAMTECH, VAMIA) com o espeak-ng, uma voz feita de regras |
| `lingua.py` | dicionário e palavras que andam juntas |
| `exporta_voz.py` | grava `app/ouvido-dados.bin` (1 byte por conexão) |
| `nucleo.c` | as contas pesadas, em WebAssembly |
| `prova_voz.js`, `prova_comandos.js`, `prova_adapta.js`, `ajusta.js` | as provas |

## De onde veio a fala

| Conjunto | Licença | Uso |
|---|---|---|
| [FLEURS](https://huggingface.co/datasets/google/fleurs) pt-BR | CC BY 4.0 | treino e prova |
| [MSWC](https://mlcommons.org/datasets/multilingual-spoken-words/) português (palavras do Common Voice) | CC BY 4.0 | treino; 40 pessoas inteiras ficaram só para a prova |
| [MLS](https://www.openslr.org/94/) português (audiolivros LibriVox) | CC BY 4.0 | treino |
| LapsBM | uso só para medir | 700 frases de 35 pessoas, nunca no treino |

As gravações não acompanham este repositório.
