# VAMTECH

Óculos com uma telinha que só quem usa vê. O celular é o cérebro: ouve, calcula, acha o caminho e manda o resultado para o óculos por Bluetooth.

**Estado:** projeto no papel. Modelo, óptica, app e firmware foram simulados ou compilados. Nada foi montado ainda.

| Pasta | O que tem |
|---|---|
| `index.html` | Página do projeto: modelo 3D, ligação elétrica, compras, montagem |
| `app/` | A VAMIA, assistente para o celular (Chrome no Android) |
| `ia/` | O cérebro e o ouvido: redes próprias, treino e provas |
| `testes/` | Testes do app |
| `cofre/` | Cofre do Obsidian: frases que treinam o cérebro e, no seu aparelho, a sua memória |
| `firmware/vamtech/` | Programa do óculos, para Seeed XIAO ESP32-C6 |
| `3d/` | STLs do v0.5 já na posição de imprimir, `.blend` e o gerador em Python |
| `docs/protocolo.md` | Como o app e o óculos conversam |

## App

Diga "VAMIA" ou "VAMTECH" e o comando, ou toque em **Falar agora** e diga só o comando. Entende contas, hora, data, clima, rotas, notas, lugares guardados, avisos, bateria, ligações e emergências.

Quem escuta e entende é a **VAMIA**, inteligência própria treinada do zero: uma rede transforma a voz em texto (3,5 milhões de conexões) e outra entende o pedido (435 mil). As duas rodam no celular, sem internet e sem modelo de terceiros. Para ela se acostumar com você, toque em **Ensinar minha voz** e leia as 20 frases. Quando ela errar, toque em **Não era isso** e escolha o certo: ela aprende. Como funciona: [`ia/LEIA-ME.md`](ia/LEIA-ME.md). Notas nas provas: [`cofre/IA/Boletim.md`](cofre/IA/Boletim.md).

**Emergência:** "socorro", "meu pai desmaiou", "tem um ladrão aqui" ou o botão **SOS** abrem uma tela com os botões 192, 190, 193 ou 188, seu contato e o endereço. Você precisa tocar para ligar; nada é enviado sozinho. É um protótipo: se der, ligue direto.

**Memória:** fica no aparelho. Em **Memória e contatos** você conecta a pasta do cofre do Obsidian ou baixa o cofre em .zip. A pasta `cofre/Pessoal` nunca vai para este repositório.

A escuta compara pelo som, não pela escrita: "vão ter que" ou "van tech" seguidos de um comando contam como VAMTECH, mas "vão ter que sair cedo" não. Na dúvida ela pergunta.

Precisa de HTTPS para usar microfone, GPS e Bluetooth. O GitHub Pages já serve assim. A sua voz não sai do celular. Só se você ligar "Usar o ouvido do Chrome" nos Ajustes o áudio passa a ir para o Google. GPS e clima mandam a posição para o OpenStreetMap (Nominatim) e o Open-Meteo.

### VAMIA também conversa

Toque em **Conversar com a VAMIA**. Tudo roda no aparelho: sem servidor, sem conta, sem chave e sem custo.

| Você pede | Ela faz |
|---|---|
| "resolve x² - 5x + 6 = 0" | contas, equações, estatística, problemas com o passo a passo, dinheiro e gastos |
| "resume essa reunião: …" | resumo, revisão, tom, modelos de texto, crítica de argumentos, gírias |
| "desenha uma casa na praia à noite" | desenhos, gráficos, diagramas, logos, GIFs e vídeos curtos, tudo por código |
| "lê esse print" | texto impresso em fotos, QR code, código de barras |
| "soma a coluna valor" | lê e cria PDF, Word, Excel, PowerPoint, CSV e outros |
| "faz uma trilha calma de 30 segundos" | música, efeitos, gravação, edição e transcrição |
| "corrige esse código" | roda JavaScript e Python num espaço isolado, corrige erros e cria sites |
| "quem foi Santos Dumont" | busca em fontes abertas e mostra os links; pergunta antes de usar a internet |
| "cria uma rotina bom dia" | rotinas, listas, lembretes, webhooks, skills |
| "mostra um foguete em holograma" | 48 objetos em 3D, 113 desenhos e nomes na telinha, com prévia no celular |
| "traduz bom dia para inglês" | tradução simples, quiz, cartões de estudo, tabuada |

**O que ela não é.** Não é um modelo gigante de linguagem. As redes entendem o pedido, a voz e o texto das fotos; as respostas saem de regras, contas e fontes. Assunto muito aberto ela pode não entender, e diz que não sabe. A tradução é por dicionário e erra em frase longa. As imagens são ilustrações, não fotos. Rotinas e lembretes só funcionam com o app aberto.

**Privacidade.** Conversas, projetos e memória ficam cifrados no aparelho, com senha opcional. Sem senha, quem abrir o seu navegador lê. Se esquecer a senha, não há como recuperar. Arquivo e página da internet são tratados como dado, nunca como ordem.

**Bibliotecas que vão junto:** pdf.js (Apache 2.0), pdf-lib (MIT) e Pyodide (MPL 2.0), para PDF e Python. As licenças estão ao lado de cada uma, em `app/vamia/lib/`.

## O que ela sabe e como raciocina

- **Conhecimento:** trechos de 45 mil artigos da Wikipédia em português ficam no aparelho (16 MB, baixados na primeira pergunta). A VAMIA acha os artigos, e quatro redes pequenas votam na frase que responde. Ela mostra a fonte e avisa quando não tem certeza.
- **Problemas em palavras:** uma rede lê a frase e escolhe a conta. Quem calcula é o programa.
- **Raciocínio do dia a dia:** horas, dias da semana, comparações, velocidade, silogismos.
- **Pedido dito de outro jeito:** se nenhuma habilidade reconhece a frase, ela testa outras formas de dizer o mesmo.

**Notas, sem internet:**

| Prova | Antes | Agora |
|---|---|---|
| `prova2.tsv`: 80 perguntas do dia a dia, sem olhar os erros para corrigir | 31% | 65% |
| MKQA: 2.031 perguntas reais, quase todas sobre cultura dos Estados Unidos | não medido | respondeu 165, acertou 51 |

A primeira prova foi escrita por quem programou, então pode ser mais fácil que a vida real. Na segunda ela vai mal: TV, esporte e música americanos quase não estão na base. **Confira o que importa.**

Tudo foi treinado do zero em `ia/saber/`, `ia/contas/` e `ia/conversa/`. Licenças dos textos: [LICENCA.txt](app/vamia/saber/LICENCA.txt). Testes: `node testes/inteligencia.js` e `node testes/vamia/saber.js`.

## Plano Stark

[docs/plano-stark.md](docs/plano-stark.md) resume 30 relatórios sobre o que dá para ter da tecnologia do Tony Stark, o que é ficção e o que mudar no óculos antes de imprimir.

## O corpo da VAMIA

![VAMIA em 3D acenando](app/vamia/corpo.jpg)

A figura foi feita por código no Blender (`3d/vamia_corpo.py` gera `3d/VAMIA.blend` e o arquivo leve `app/vamia/corpo.glb`). Ela usa os óculos v0.4; o modelo de imprimir já é o v0.5.

- **Boca:** segue os sons da fala, calculados pelo mesmo motor da voz própria. Com a voz do aparelho, ela se corrige a cada palavra que o Android avisa. No teste com a voz própria, som e boca ficaram juntos (atraso medido: 0 ms, em passos de 20 ms).
- **Reações:** 18 rostos e 19 gestos, escolhidos pelo que você disse e pelo que ela respondeu. Os olhos seguem o dedo, ela pisca, respira e boceja se ficar muito tempo parada.
- **Leve:** para de desenhar quando sai da tela. Sem 3D no aparelho, aparece uma foto e o app funciona igual.

Teste: `node testes/vamia/corpo.js`. Desenho em 3D no navegador: three.js (licença MIT, em `app/vamia/lib/`).

## Firmware

1. Arduino IDE, pacote de placas **esp32** (Espressif) 3.x, placa **XIAO_ESP32C6** (a C3 carrega a bateria rápido demais para 200 mAh).
2. Biblioteca **U8g2**.
3. Abra `firmware/vamtech/vamtech.ino` e grave. Deixe o óculos parado por 1 segundo ao ligar, para o sensor se calibrar.

**Botões:** o esquerdo faz a VAMIA responder a próxima coisa que você falar. O direito liga o holograma: ela pergunta o que mostrar e a figura aparece girando na telinha. Direito de novo durante a pergunta apaga. Direito segurado por 2,5 s chama o socorro.

**Versão 1.2:** hologramas em 3D. Também percebe queda, entende sim e não com a cabeça, chama o SOS ao segurar o botão direito, e mostra hora e lembretes sem o celular. Passou em 54 testes no óculos simulado (`testes/oculos/`) e em 50 com o app junto (`testes/cosim.js`). Os movimentos dos testes são inventados, então quedas e gestos de gente de verdade vão falhar mais.

A versão 1.0 compilou inteira com arduino-esp32 3.3.13 (810 KB). A 1.2 compilou no Wokwi sem a parte do Bluetooth; essa parte só rodou no simulador. A pasta `wokwi/` tem o mesmo programa pronto para o simulador [Wokwi](https://wokwi.com).

## Imprimir

PETG, camada de 0,2 mm, 3 paredes, 20% de preenchimento, suporte ligado só na frente. O `fundo_preto` sai melhor em preto fosco. As capinhas `botao_*` vão em ciano. Cerca de 6 h 40 e 58 g no total.

Imprima **primeiro** a frente e o pod, e teste a óptica antes do resto.

## Mudar as medidas

`IPD` é a distância entre as pupilas, em mm. Testado de 60 a 68. Exemplo para 62:

```
pip install numpy scipy shapely scikit-image manifold3d trimesh embreex rtree
cd 3d/gerador
IPD=62 python forma.py . && python checa_luz.py && python checa_montagem.py && python exporta.py
pip install bpy && python cena.py . blend     # opcional: gera o .blend
```

`checa_luz.py` traça a luz de cada ponto da tela até a pupila. `checa_montagem.py` simula a entrada de cada peça. `foco.py` calcula a distância certa entre a lente e a tela.

O encaixe da tela segue a placa WEA006432A (14,85 × 16,6 mm) e a bateria é a 401730 (4 × 17 × 30 mm). Para outra lente, use `FOCO=36` ou `FOCO=40` (testados); com 30 a tela não entra.
