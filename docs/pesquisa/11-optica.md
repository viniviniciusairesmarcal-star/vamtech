# 11 — Óptica do HUD do VAMTECH, feita do jeito certo

> Data: 23/12/2026. Cálculos feitos por mim (lente fina + traçado de raios simples em Python).

## 1) Resumo em 5 linhas
1. A óptica da v0.4 (tela 0,49" → lente Ø12 f 35 → placa semi-espelhada) **funciona na teoria**: imagem de 18° × 9°, nítida no centro, pixels bem visíveis (17' cada).
2. O ponto fraco não é a lente: é **a posição**. O foco muda 0,8 "grau" por milímetro e o olho só pode errar ±1,9 mm para o lado. Por isso o suporte precisa de **ajuste de foco (parafuso) e ajuste lateral (±4 mm)**.
3. Lente acromática ou asférica **não vale a pena**: as falhas da lente simples ficam menores que 1 pixel. Basta montar o lado curvo virado para o olho.
4. O "fantasma" das duas faces da placa some se a placa tiver ≤1 mm e a imagem ficar a 1,5–2 m. Use placa **50/50** (dentro de casa fica ótimo); **ao sol nenhuma placa resolve** com essa tela — uma viseira escura nos dois olhos ajuda mais que trocar a placa.
5. Compras certas: lente K9 Ø12 (~R$ 10–20), placa 50/50 de 1 mm com antirreflexo **ou** acrílico espelhado de 1 mm, espelho de 1ª superfície tirado de scanner velho (grátis). Teste tudo antes com a câmera do celular (seção 4).

## 2) O que existe de verdade (com números)
- **A tela.** Família Winstar 0,49" 64×32 (WEO/WEA006432A): área ativa 11,18 × 5,58 mm, pixel 0,153 mm com passo ~0,175 mm, controlador SSD1306. A Winstar não publica o brilho deste modelo; telas parecidas da mesma marca dão ~100–180 cd/m² e o brilho sobe com a tensão de alimentação. Eu usei 120 cd/m² nas contas. **É uma tela fraca para usar ao sol.**
- **Google Glass (2013), a referência.** Tela de 640×360 vista por um prisma, anunciada como "uma tela de 25 polegadas a 2,4 m". Ou seja: imagem virtual a ~2,4 m, no canto de cima à direita. O VAMTECH segue a mesma ideia, com 10× menos pixels e muito mais barato.
- **Campo ideal para texto em óculos de um olho só:** ~15° na horizontal (estudo de 2025, arXiv). A v0.4 tem 18° — bom.
- **Distância entre pupilas (DP):** média adulta ~63 mm, desvio de 3,5–3,8 mm (Dodgson 2004; exército dos EUA 2012). A DP é o número que mais muda se a imagem aparece inteira.
- **Contraste mínimo em HUD:** patente de HUD usa 1,2:1 como o mínimo para enxergar; fórum técnico da Analog Devices fala em 1,15–1,54. HUD de carro usa placa com >70% de transmissão.
- **Lente simples x acromática:** plano-convexa K9 Ø12 custa US$ 1–3 no AliExpress (anúncios com vários tamanhos — confira o foco no anúncio). Uma de catálogo (Edmund, Ø12,5 f 35, N-BK7) custa US$ 60. Acromáticas de catálogo custam ainda mais.
- **Semi-espelhos que existem prontos:** placa de vidro 25×25×1 mm, 50T/50R ou 70T/30R, com antirreflexo (anúncio NEEMOO no AliExpress); cubos divisores 10–25 mm (anúncios de ~US$ 18 a 74); acrílico espelhado "two-way" (normalmente 3 mm — grosso demais).
- **Espelho de 1ª superfície** (a camada de prata fica por fora, sem imagem dupla): vem de graça em scanners de mesa e impressoras laser velhas (Public Lab, Hackaday).
- **Óculos de sol:** norma ISO 12312-1. Categoria 2 = 18–43% de luz passando, categoria 3 = 8–18%.
- **Efeito Pulfrich:** se só um olho fica mais escuro, o cérebro erra a profundidade de coisas em movimento (carro, bola). É real e documentado (AAO EyeWiki).
- **Imposto (dez/2026):** desde maio/2026 o imposto federal de importação para compras de até US$ 50 em lojas do Remessa Conforme está zerado; o ICMS (17–20%, conforme o estado) continua. Há notícias de que o imposto federal pode voltar em 2027 — confira antes de comprar. Nas contas uso US$ 1 ≈ R$ 6 (suposição; confira o câmbio do dia) + 20% de ICMS.

## 3) Cálculos

Desenho de partida (v0.4): tela OLED 0,49" 64×32 (área ativa 11,18 × 5,58 mm, pixel 0,175 mm) → espelho de dobra → lente Ø12 plano-convexa (f 35 mm) → placa semi-espelhada (combinador) inclinada → olho direito. Distância lente → pupila pelo caminho da luz: 5,1 + 17,5 ≈ **22,6 mm** ("alívio do olho", L).

### 3.1 Distância da imagem virtual × distância tela–lente
Fórmula (lente fina): imagem = 1 / (1/s − 1/f), onde s = distância tela–lente e f = foco.
Se s for menor que f, a imagem fica "lá longe", virtual, como uma placa flutuando.

| s (f = 35 mm) | imagem aparece a | "grau" (dioptria) |
|---|---|---|
| 32,0 mm | 0,37 m | −2,7 D |
| 33,0 mm | 0,58 m | −1,7 D |
| 33,8 mm | 1,0 m | −1,0 D |
| 34,2 mm | 1,5 m | −0,67 D |
| 34,4 mm | 2,0 m | −0,5 D |
| 34,6 mm | 3,0 m | −0,33 D |
| 35,0 mm | infinito | 0 D |

- **Regra de ouro:** cada 1 mm a mais ou a menos na distância tela–lente muda o foco em ~0,8 D (f 35) ou ~0,6 D (f 40). O olho tolera uns ±0,3 D sem ficar borrado. Então a posição da tela precisa de precisão de **±0,3 mm** — a impressora 3D sozinha não garante isso.
- A lente barata tem foco com erro típico de ±2% a ±5% (≈ ±0,7 a ±1,8 mm em 35 mm). Isso muda o foco mais que o erro de impressão. **Conclusão: o suporte da tela PRECISA ter ajuste de foco** (trilho com parafuso), não dá para "acertar no cálculo".
- Com f = 40 mm os números mudam: para 1,5 m, s = 39,0 mm (não 34,2). Projetar o suporte para a lente que você realmente comprou.
- Nunca passar de s = f: a imagem some/borra.

**Alvo recomendado: imagem a ~1,5–2 m** (o Google Glass anunciava "tela de 25 polegadas a 2,4 m"). Longe o bastante para olhar a rua e voltar sem esforço; perto o bastante para o "fantasma" da placa não aparecer (ver 3.7).

### 3.2 Distância real medida na peça (lente grossa + vidro da tela)
A lente tem ~2,5 mm de espessura, e o "centro óptico" não fica no meio dela:
- **Lado curvo virado para o olho, lado plano para a tela** (recomendado, ver 3.6): medir a partir da face plana. Distância até os pixels = 34,2 − 2,5/1,517 ≈ **32,5 mm** (o traçado de raios deu 32,54 mm) para imagem a 1,5 m.
- Os pixels ficam atrás de um vidro de ~0,5 mm na própria tela, que "vale" só 0,5/1,5 ≈ 0,33 mm de ar. Então: 32,54 − 0,33 ≈ **32,2 mm da face plana da lente até a face de vidro da tela, medidos ao longo do caminho dobrado (incluindo o espelho)**, com ajuste de −2,4 / +1,8 mm (ver tabela da seção 4).

### 3.3 Ampliação e tamanho na vista
- Campo de visão: 2·atan(5,59/35) = **18,1° × 9,1°** (f 35). Com f 40: 15,9° × 8,0°.
- Equivale a uma tela de ~48 × 24 cm vista a 1,5 m.
- Cada pixel: 0,175/35 rad = **17 minutos de arco** (o olho enxerga detalhe de 1'). Os pixels ficam visíveis como "quadradinhos". Uma letra de 7 pixels de altura tem 2° — muito legível. Cabem ~10 letras de 6 px por linha, 4 linhas.

### 3.4 Caixa do olho (eyebox) e vinheta
Eyebox = área onde a pupila pode estar e ainda ver a tela inteira.
Fórmula: largura ≈ D_útil − 2·L·tan(meio campo). D_útil ≈ 11 mm (Ø12 menos a borda do encaixe).
- Horizontal: 11 − 2 × 22,6 × tan(9,05°) = **3,8 mm** (pupila "pontual"). Com pupila de 3 mm, ainda chega alguma luz das bordas até ~6,8 mm, mas elas escurecem.
- Vertical: 11 − 2 × 22,6 × tan(4,55°) = **7,4 mm**.
- Ou seja: na horizontal você só pode errar a posição do olho em **±1,9 mm** para ver tudo nítido e com brilho igual.
- Quando o olho gira para ler a borda, a pupila anda ~10,5 × sen 9° ≈ 1,7 mm. Isso come quase toda a folga: a borda extrema perde ~metade da luz (o traçado confirma: raio chega a 6,9 mm do centro numa lente de raio útil 5,5).
- Queda natural de brilho nas bordas (cos⁴): só 5%.
- Como aumentar o eyebox: (a) aproximar lente e placa do olho (cada 3 mm a menos em L dá +1 mm de eyebox); (b) lente maior (Ø15 dá +3 mm, mas engrossa a armação); (c) usar f 40 (eyebox 4,7 mm, campo um pouco menor).

### 3.5 Erro na distância entre pupilas (DP)
- DP de adultos: média ~63 mm, desvio-padrão ~3,5–3,8 mm (Dodgson 2004; exército dos EUA 2012: homens 64,0 ± 3,4; mulheres 61,7 ± 3,6). Só importa o olho direito: meia-DP, com desvio ~1,8–2,2 mm (somando a assimetria do rosto).
- Se a peça for feita com 32 mm (média) e ninguém medir: só **56–66%** das pessoas ficam dentro de ±1,7 mm (a folga de ±1,9 mm menos uma margem; tela inteira nítida). Dentro de ±3,4 mm (vê tudo, bordas escuras): 88–94%.
- A simulação 3D anterior do projeto (que já contava o olho girando) deu 47% sem medir e 97% medindo e ajustando — bate com esta conta.
- **Solução barata:** medir a DP monocular (ótica faz de graça com pupilômetro, ou régua + espelho) e pôr um **trilho horizontal de ±4 mm** no módulo do HUD.

### 3.6 Aberrações de uma lente plano-convexa só
Ponto chave: numa lupa assim, quem limita o feixe é a **pupila do olho (3 mm)**, não a lente. Cada pixel usa só um "fio" de 3 mm da lente (f/12). Por isso a aberração esférica quase some, e os problemas são das bordas.

Traçado de raios real (vidro K9/BK7, f 35, L 22,6 mm, pupila 3 mm, foco ajustado para o centro, imagem a 1,5 m). "Borrão" em minutos de arco — comparar com o pixel de 17':

| situação | curvo p/ olho | plano p/ olho |
|---|---|---|
| centro, olho centrado | 0,13' | 0,54' |
| borda (9°) | 7,8' | 4,6' |
| canto | 9,9' | 5,6' |
| centro, olho 2 mm fora | 0,9' | 3,9' |
| borda, olho 2 mm fora | 13,4' | 15,4' |
| foco ideal da borda vs centro | −1,8 D | −1,1 D |
| distorção na borda (almofada) | 5,2% | 2,5% |

- Tudo fica **abaixo do tamanho de 1 pixel (17')**. A borda fica um pouco "mole" (meio pixel), mas legível.
- **Plano para o olho** fica um pouco melhor nas bordas; **curvo para o olho** fica melhor no centro e tolera mais o olho fora do lugar. Eu prefiro **curvo para o olho** (regra geral: curva virada para a luz "paralela"). Teste as duas (seção 4) — custa zero.
- Cor nas bordas (cor lateral): 5,8' no K9, 6,5' no acrílico — 1/3 de pixel. Com tela monocromática (uma cor só), quase não se vê.
- Distorção de 2,5–5% na borda = ~1 a 1,6 pixel. Não vale corrigir.
- **Acromática (dupla) vale a pena?** Não. Ela corrigiria a cor (que já é 1/3 de pixel) e custa ~US$ 60–100 (Edmund/Thorlabs) contra ~US$ 1–3 a simples. **Asférica?** Também não: o que sobra é curvatura de campo e astigmatismo das bordas, que uma asférica só melhora um pouco. O limite real é o pixel de 17'. Vale trocar a lente só se trocar a tela por uma de pixel menor (micro-OLED).

### 3.7 Fantasma das duas faces do combinador
A placa reflete na face da frente (com filme espelhado) e um pouco na face de trás (vidro/acrílico puro ~6% a 51°). As duas imagens saem paralelas, separadas por:
d = t · sen(2θ) / √(n² − sen²θ)

| placa | separação | vista a 1,5 m | vista a 0,25 m |
|---|---|---|---|
| acrílico 1 mm | 0,77 mm | 1,8' | 10,6' |
| acrílico 2 mm | 1,5 mm | 3,5' | 21' (pixel dobrado!) |
| lamínula 0,17 mm | 0,13 mm | 0,3' | 1,8' |

- Com imagem a 1,5–2 m e placa ≤ 1 mm, o fantasma fica 10× menor que um pixel: **não aparece**. Ele só incomoda se a imagem estiver perto (≤ 0,5 m) e a placa for grossa.
- Intensidade do fantasma com filme 50/50 na frente: 0,5 × 0,5 × 6% / 50% ≈ **3%** da imagem. Com placa sem filme as duas faces refletem igual (fantasma = 100%) — mais um motivo para usar placa fina.

### 3.8 Relação do semi-espelho: 50/50 × 70/30 × visão do mundo
O brilho percebido da imagem = brilho da tela × R (reflexão da placa) × 0,92 (lente sem antirreflexo) × 0,92 (espelho de dobra de 1ª superfície). O mundo atrás chega com T (transmissão).
Contraste = 1 + imagem / (fundo × T). Ver com conforto: ≥ 1,5. Mínimo para "dar para ver": 1,2.
Brilho da tela: a Winstar não publica o valor deste modelo; telas parecidas dão 100–180 cd/m². Usei **120 cd/m²**.

| placa (T/R) | imagem | sala (100 cd/m²) | nublado (1000) | sol (5000) | sol + viseira 15% |
|---|---|---|---|---|---|
| vidro sem filme (91/9) | 9 cd/m² | 1,10 | 1,01 | 1,00 | 1,01 |
| 70/30 | 31 | 1,44 | 1,04 | 1,01 | 1,06 |
| 50/50 | 51 | **2,02** | 1,10 | 1,02 | 1,14 |
| 30/70 | 71 | 3,37 | 1,24 | 1,05 | 1,32 |

Leitura honesta:
- **Dentro de casa: 50/50 é ótimo; 70/30 serve.**
- **Ao ar livre de dia, nenhuma opção funciona bem** com uma tela de ~120 cd/m².
- Viseira escura (lente de óculos de sol) na frente ajuda muito mais do que mudar de 70/30 para 50/50: categoria 2 reduz o fundo 2–5×, categoria 3 reduz 6–12×, e não escurece a imagem (a imagem não passa pela viseira).
- 30/70 deixa só 30% do mundo naquele pedaço do olho direito. Escurecer só um olho causa o **efeito Pulfrich** (erro de profundidade em coisas que se movem) — por isso não recomendo 30/70 nem usar o HUD dirigindo/pedalando.


## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (≤ R$ 100 ou grátis)
1. **Trilho de foco com parafuso M2 (grátis, ganho enorme).** A tela anda num carrinho; um parafuso M2 empurra contra uma mola ou espuma. Passo do M2 = 0,4 mm → **cada volta = 0,33 "grau"**. Resolve o erro de foco da lente barata e ainda corrige miopia leve.
2. **Ajuste lateral de ±4 mm no módulo do HUD + medir a DP monocular (grátis).** Sobe de ~50–65% para ~95% a chance de ver a tela inteira.
3. **Lente com o lado curvo para o olho e interior preto fosco (grátis).** A metade da luz da tela que atravessa a placa vai para baixo: ali precisa de uma "armadilha" preta fosca, senão vira névoa.
4. **Placa 50/50 de 1 mm.** (a) Vidro 50/50 com antirreflexo atrás: melhor imagem, fantasma quase zero; estimo US$ 5–12 → R$ 35–85 com ICMS. (b) Acrílico espelhado de 1 mm, sobra de loja de acrílico: R$ 5–20, mais seguro perto do olho, imagem um pouco pior. Para caber nos R$ 100, comece pela (b).
5. **Espelho de dobra de 1ª superfície de scanner velho (grátis).** Corte com cortador de vidro. Teste: encoste a ponta de um lápis; se aparecer uma imagem só (sem a "sombra" dupla), é de 1ª superfície.
6. **Lente K9 Ø12 f 35 (R$ 10–20).** Compre 2 ou 3 (são baratas) e escolha a melhor no teste.
7. **Na VAMIA (grátis):** fonte de 7 px de altura, ~10 letras × 4 linhas, o mais importante no meio da tela (as bordas ficam mais moles), contraste do SSD1306 no máximo, modo "só ícone" ao ar livre e uma **tela de teste** no app (moldura, grade, xadrez, pontos nos cantos).

### Números para imprimir o suporte (lente Ø12, f 35, espessura ~2,5 mm)
| item | valor |
|---|---|
| furo da lente | Ø12,25 mm (imprima teste com 12,1 / 12,2 / 12,3 / 12,4) |
| encaixe | profundidade = espessura da lente + 0,3 mm; aba de apoio de 0,5 mm (abertura livre Ø11) |
| lado curvo | virado para a placa/olho |
| face plana da lente → vidro da tela (caminho dobrado) | **32,2 mm** nominal (imagem a 1,5 m) |
| curso do carrinho da tela | 29,8 a 34,0 mm (de 0,5 m até infinito, + erro de ±3% da lente) |
| se a lente for f 40 | nominal 37,1 mm; curso 34,5 a 39,0 mm |
| espelho de dobra | 45°, mínimo 9 × 13 mm, prata para fora |
| placa combinadora | 51° de incidência (geometria da v0.4), mínimo 12,5 × 11,5 mm, espessura ≤ 1 mm, lado espelhado virado para a lente |
| lente → centro da placa | 5,1 mm |
| centro da placa → pupila | 17,5 mm (≥ 12 mm até a córnea, por causa dos cílios) |
| ajustes | lateral ±4 mm; vertical ±2 mm (pelas plaquetas do nariz) |
| interior | preto fosco; aba preta embaixo da placa |
| atenção | 1° de erro na placa move a imagem 2° — encaixe firme |

### Teste com a câmera do celular (antes de imprimir a armação)
Imprima um "banco óptico": uma régua de 80 mm com encaixes para tela, espelho, lente e placa. Use a câmera principal (1×, não a grande-angular), modo Pro/manual, foco travado. A abertura da câmera (~2 mm) imita bem a pupila.
1. **Foco (paralaxe):** fita métrica a 1,5 m; trave o foco da câmera nela; lente do celular onde ficaria o olho (~14 mm atrás da placa). Gire o parafuso até o HUD ficar nítido junto com a fita. Mova o celular 3–4 mm para o lado: se o HUD **não escorrega** em relação à fita, a imagem está mesmo a 1,5 m.
2. **Eyebox:** mostre a moldura e mova o celular de 1 em 1 mm (régua impressa). Anote onde corta ou escurece. Esperado: ~±2 mm na horizontal, ~±3,5 mm na vertical.
3. **Nitidez e distorção:** foto da grade. Borda "almofadada" de ~1 pixel é normal. Repita com a lente invertida e fique com a melhor.
4. **Fantasma:** linha de 1 pixel, zoom na foto. Linha dupla = placa grossa ou imagem perto demais.
5. **Brilho:** exposição travada; fotografe contra parede, janela e céu, com e sem viseira; compare 50/50 e 70/30.
6. **Luz sobrando:** em sala escura, procure névoa e reflexos; pinte de preto onde brilhar.

### DEPOIS (upgrade barato)
- **Viseira escura nos dois olhos** (categoria 2 ou 3, policarbonato UV400, ~R$ 20–40 de um óculos clip-on; tirar dentro de casa): contraste ao sol sobe bastante, mantém o visual simétrico e evita o efeito Pulfrich. Evite acrílico fumê sem marca de proteção UV: escurece, a pupila abre, e ele pode deixar passar UVA.
- **Lente Ø15 ou f 40:** +1 a 3 mm de eyebox, se couber nos +2 cm.
- **Placa de vidro com antirreflexo** (se começou pelo acrílico), sempre presa por inteiro na moldura e atrás da viseira.

### NÃO VALE A PENA
- Lente acromática (US$ 60–100) ou asférica: ganho menor que 1 pixel.
- Placa 30/70: escurece demais o olho direito (Pulfrich, risco na rua).
- Vidro sem filme ou lamínula de microscópio pura: reflete só ~9% → contraste 1,10 até dentro de casa. Lamínula também quebra fácil perto do olho.
- Cubo divisor 10 mm "tipo Google Glass": US$ 18–74, 2,5 g de vidro na frente do olho, aparece de fora, empurra a tela 3,4 mm para longe (10 × (1 − 1/1,52)) e limita a abertura a 10 mm. O prisma do Glass verdadeiro tem um espelho curvo dentro — não é um cubo comum.

## 5) O que é ficção ou caro demais, e por quê
- **HUD legível no sol forte com esta tela:** não dá. Ao sol (~5000 cd/m²) o contraste fica em 1,02. Seria preciso uma tela de milhares de cd/m² (micro-OLED/microLED de óculos comerciais), que custa centenas de reais e não roda num ESP32.
- **Imagem colorida, campo enorme, "holograma" nos dois olhos (estilo Homem de Ferro):** exige guias de onda (waveguides) ou óptica "birdbath" com micro-telas de alta resolução, feitas em fábrica. Existe em produtos de milhares de reais, não em impressora 3D.
- **Laser direto na retina feito em casa:** existe em laboratório e em produto certificado; em casa é **perigoso para o olho**. Fora do projeto.
- **"Óptica perfeita":** com 64×32 pixels o limite é a tela. Lente melhor só faz sentido junto com uma tela de pixel bem menor.
- **Privacidade:** o HUD só mostra coisas e não precisa de câmera. Se um dia tiver câmera: nada de reconhecer rosto de estranhos nem gravar escondido (LGPD).

## 6) Fontes (URLs)
- Tela Winstar 0,49" 64×32: https://unisystem.com/product/displays-oled/oled-graphic/weo006432awpp3n00f00-winstar-oled-graphic-display-module ; https://www.endrich.com/Datenbl%C3%A4tter/Displays%20%26%20Embedded%20Systems/OLED/Monochrome%20grafische%20OLED/REA006432A-datasheet.pdf ; https://www.rapidonline.com/winstar-wea006432alpp3n00000-oled-cog-64x32-yellow-0-49-on-pcb-61-6347 ; https://wwwlegacy.vishay.com/docs/37971/oled064o032alpp3n00000.pdf
- Google Glass: https://support.google.com/glass/answer/3064128?hl=en ; https://www.anandtech.com/show/6901 ; https://en.wikipedia.org/wiki/Google_Glass
- Campo para texto em óculos de um olho: https://arxiv.org/html/2505.09047v1
- Orientação da plano-convexa: https://www.comsol.com/model/plano-convex-lens-orientation-131441 ; https://np.s2.mks.com/g/spherical-lens-selection-guide
- DP: https://en.wikipedia.org/wiki/Pupillary_distance ; https://typeset.io/pdf/variation-and-extrema-of-human-interpupillary-distance-4e58a40j0y.pdf
- Contraste de HUD: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9429757 ; https://ez.analog.com/interface-isolation/w/documents/28811/what-is-the-recommended-contrast-ratio-for-a-hud ; https://api.creol.ucf.edu/Publications/15360.pdf ; https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10755673
- Lentes: https://www.aliexpress.us/item/3256804146314524.html ; https://www.aliexpress.us/item/3256802083062287.html ; https://www.edmundoptics.com/p/38455ink/39305/
- Placas e cubos divisores: https://www.aliexpress.us/item/3256804511449993.html ; https://www.aliexpress.us/item/3256802181580654.html ; https://www.edmundoptics.com/p/10mm-50r50t-standard-cube-beamsplitter/2441/
- Espelho de 1ª superfície de scanner: https://publiclab.org/n/299 ; https://hackaday.com/2022/05/15/upcycling-a-flat-bed-scanner
- Lamínulas: https://www.magazineluiza.com.br/marcas/olen ; https://www.indigoinstruments.com/specials/microscope-glass-cover-slips-22mm-22511.html
- Óculos de sol: https://www.iso.org/standard/77321.html ; https://www.zeiss.com/sunlens/en/blog-zeiss-sunlens/decoding-filter-categories-and-visible-light-transmission-the-essentials-behind-sunglass-lenses-performance.html
- Efeito Pulfrich: https://eyewiki.aao.org/Pulfrich_Phenomenon ; https://en.wikipedia.org/wiki/Pulfrich_effect
- Impostos 2026: https://www.cnnbrasil.com.br/economia/macroeconomia/remessa-conforme-entenda-o-que-muda-nas-suas-compras-internacionais/ ; https://www.contabeis.com.br/noticias/76822/fim-da-taxa-das-blusinhas-compras-ate-us-50-sao-isentas-de-imposto/ ; https://tecnoblog.net/noticias/compras-de-ate-us-50-devem-voltar-a-pagar-imposto-federal-em-2027/
- Cálculos próprios: lente fina; fórmulas de eyebox e placa paralela; traçado de raios real (K9 n = 1,5168, pupila 3 mm, L = 22,6 mm). Brilho da tela e preços do AliExpress são estimativas: confira no anúncio/datasheet. (Os sites micros.com.pl e infomoney.com.br não abriram nesta sessão; usei só os resumos de busca.)
