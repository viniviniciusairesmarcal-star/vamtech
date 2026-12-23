# VAMIA: cérebro e ouvido

O ouvido (voz para texto) está em [`voz/`](voz/LEIA-ME.md). Esta pasta é o cérebro (texto para comando).

## O cérebro

Rede neural escrita do zero, com numpy só para as multiplicações. As derivadas do treino foram feitas à mão e conferidas numericamente (`python rede.py`).

| Arquivo | O que faz |
|---|---|
| `rede.py` | a rede: pedaços de palavra, duas camadas de vizinhança, resumo da frase, 23 comandos e marcação de lugar, texto e nome |
| `dados.py` | monta frases de treino com os modelos de `../cofre/IA`, imitando erros de ditado |
| `treina.py` | treina: `PASSOS=6000 python treina.py 0` e `PASSOS=6000 python treina.py 1` (cerca de 2 min cada) |
| `exporta.py` | grava `app/cerebro-dados.js`, `app/cofre.json` e o boletim |
| `prova.tsv`, `prova2.tsv` | frases de prova; o treino descarta qualquer frase igual a elas |
| `prova_externa.py` | prova com o conjunto [MASSIVE](https://github.com/alexa/massive) da Amazon (CC BY 4.0), que não acompanha este repositório |

Para rodar: `pip install numpy`.
