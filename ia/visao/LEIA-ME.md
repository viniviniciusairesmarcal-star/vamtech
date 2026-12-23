# O leitor da VAMIA

Transforma a foto de um texto impresso em letras, dentro do celular. A rede começou com números aleatórios: nenhum modelo pronto foi usado. O PyTorch entra só como biblioteca de contas no treino.

| Arquivo | O que faz |
|---|---|
| `linhas.py` | desenha linhas de texto falsas: fontes livres, tamanhos, borrão, ruído, JPEG, inclinação, fundo claro e escuro |
| `leitor.py` | a rede: 28 pontos de altura → 3 convoluções → 7 blocos → letras (CTC), 1,18 milhão de conexões |
| `treina_visao.py` | o treino (65 min em 1 núcleo, 120 mil linhas desenhadas) |
| `exporta_visao.py` | grava `app/vamia/visao-pesos.bin` (1 byte por conexão, 1,2 MB) |
| `nucleo.c` | as contas pesadas, em WebAssembly |

No app: `visao-olho.js` acha as linhas, endireita e lê; `visao-qr.js` lê QR code e código de barras; `visao-analise.js` mede cores, luz, gráfico, contagem e diferença; `visao-trabalho.js` roda tudo fora da tela.

## Erro de letras medido (nenhuma destas fontes esteve no treino)

| Prova | Erro |
|---|---|
| 1.200 linhas soltas, desenhadas de propósito com defeitos, 17 famílias de fonte | 6,0% |
| 6 páginas inteiras (aviso, cardápio, livro), print | 1,1% |
| As mesmas 6 páginas com foto simulada: giro, perspectiva, sombra, borrão, ruído, JPEG | 1,6% |
| Tela do próprio app, a página do projeto e 5 páginas de exemplo (usadas também para ajustar o separador de linhas) | 0,4% |

Ainda não foi medido com foto de câmera de verdade. Erra mais em: letra de mão (não lê), fontes decorativas, palavras soltas em maiúsculas (C/c, O/o, S/s), vírgula e ponto em letra miúda, aspas perto de vírgula, desenhos e ícones.

Textos de treino: [FLEURS](https://huggingface.co/datasets/google/fleurs) e [MLS](https://www.openslr.org/94/) em português (CC BY 4.0), mais números, datas, notas de compra e letras soltas gerados. Fontes: pacotes `@fontsource` (licenças livres, a maioria OFL) e as fontes livres do sistema. Nem as fontes nem os textos acompanham o repositório.
