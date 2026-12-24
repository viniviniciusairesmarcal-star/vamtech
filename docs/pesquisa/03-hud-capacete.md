# 03 — HUD do capacete do Homem de Ferro x HUDs de verdade

Pesquisa feita em 23/12/2026. Dólar usado: US$ 1 ≈ R$ 5,75 (PTAX de 11/12/2026 foi R$ 5,74).
Preços de loja mudam rápido: trate como ordem de grandeza.

## 1) Resumo em 5 linhas

1. O HUD do Homem de Ferro (tela em volta da cabeça toda, colorida, nítida, a qualquer distância) não existe. O melhor que existe tem cerca de 70° e é protótipo de ~US$ 10 mil (Meta Orion).
2. A óptica do VAMTECH v0.4 (tela 0,49" + lente f 35–40 mm) dá uma janela de ~18° × 9°, com só 3,5–4 pixels por grau. O olho enxerga 60. Ou seja: dá para ler, mas os pixels aparecem e cabem só ~10 letras × 4 linhas.
3. O maior problema real não é o tamanho, é o **sol**: com espelho parcial, a tela some ao ar livre. A solução barata é uma "persiana" preta atrás do espelho (R$ 0–10).
4. O melhor salto barato é trocar para OLED 0,96" 128×64 com lente f 50 mm Ø15–18: 4 vezes mais pixels, ~24° × 12°, total ~R$ 50–80. Mas a armação precisa mudar (tela deitada em cima da barra + espelhinho a 45°).
5. Nitidez de verdade (30–60 pixels por grau) só com micro-OLED 0,39" (≥ R$ 1.100 com impostos) ou óculos prontos (Xreal etc.). Não cabe nos R$ 100 agora. Para "parecer Stark", o ganho maior e grátis está no software da VAMIA (animações, bússola presa ao mundo usando o IMU, ícones grandes).

## 2) O que existe de verdade (com números)

### Como qualquer HUD funciona (o básico)
O olho não consegue focar uma tela a 2 cm. Por isso todo HUD usa duas peças:
- **Lente ou espelho curvo**: faz a telinha parecer grande e longe (1 m, 2 m, ou "infinito").
- **Combinador**: uma peça transparente que mistura a imagem da tela com o mundo real.

Os números que importam:
- **Campo de visão (FOV)**: o tamanho da imagem em graus. Seu polegar com o braço esticado tem ~2°.
- **Pixels por grau (ppd)**: nitidez. O olho normal vê ~60 ppd (1 minuto de arco). Um estudo de 2025 (Cambridge/Meta) mediu até ~94 ppd.
- **Eyebox**: quanto o olho pode se mexer sem perder a imagem (em mm).
- **Brilho** (cd/m² = "nits") e **transparência** (quanto do mundo passa).

### Os tipos de óptica

| Tipo | Exemplo real | FOV | Brilho no olho | Transparência | Peso | Preço |
|---|---|---|---|---|---|---|
| Divisor de feixe simples + lente (igual VAMTECH) | Projetos DIY (OpenAR, uglass) | 10–35° | 10–80 nits com OLED barato | 50–90% | < 30 g | R$ 30–100 |
| Prisma (Google Glass 2013) | Glass Explorer, 640×360 | ~14,7° diagonal ("tela de 25" a 2,4 m") | ~ centenas | alta, fica acima da visão | ~40 g | US$ 1.500 na época |
| Birdbath (espelho curvo + divisor) | Xreal One | ~50° | 500–700 nits | ~25–40% (escurece o mundo) | 84–87 g | ~US$ 500 |
| Birdbath/freeform | Epson Moverio BT-40 | 34° | 1000 nits | 40% | ~ 95 g | ~US$ 500+ |
| Guia de onda reflexivo (espelhinhos dentro do vidro) | Meta Ray-Ban Display (LCOS, 600×600) | ~20° | até 5000 nits | alta | 69 g | US$ 799 |
| Guia de onda reflexivo (Lumus Z-30) | módulo para fábricas | 30° | 5.500–8.000 nits por watt (dado da empresa) | alta | 11 g o motor | só para empresas |
| Guia de onda difrativo (rede de difração) | Even Realities G1 (microLED verde) | 25° | 1000 nits | alta | ~ 40 g | US$ 599 |
| Guia de onda difrativo de carbeto de silício | Meta Orion (protótipo) | ~70° | — | alta | 98 g | ~US$ 10 mil (estimativa da imprensa) |
| Varredura na retina (laser + espelho MEMS) | North Focals, Bosch Light Drive | ~15° | — | alta | módulo < 10 g | US$ 600–999 (Focals) |
| Pin-mirror (LetinAR) | módulos para fábricas | 25–45° (varia por produto) | — | ~90% | lente 3,5 mm | só para empresas |
| Capacete de piloto de caça (referência de "HUD de capacete" real) | F-35 Gen III | 40° × 30°, nos dois olhos | — | alta | pesado | ~US$ 400 mil cada (imprensa) |

O que aprender com a tabela:
- **Eficiência de luz**: birdbath com divisor 50/50 entrega só ~23% da luz da tela (passa duas vezes pelo divisor: 0,48 × 0,48). Guias de onda difrativos são ainda piores: a luz se espalha e só uma fração mínima chega ao olho. Por isso usam telas de milhões de nits (microLED). Lumus diz que o reflexivo é até ~10× mais eficiente que o difrativo (50 vs 650 nits por lúmen, dados de empresa citados por Karl Guttag).
- **Sol**: ao ar livre a indústria fala em 3.000 nits ou mais chegando ao olho. Uma patente cita 5.000–8.000 nits para contraste 3:1 no sol forte. Por isso o Even G1 precisa de clip de óculos escuros no sol.
- **Eyebox pequena = sofrimento**: o North Focals exigia medir o rosto e ajustar em loja, porque a eyebox era minúscula. O VAMTECH tem o mesmo problema (ver Cálculos).
- **O Google Glass é o parente mais próximo do VAMTECH**: imagem pequena (~15°), um olho só, fora do centro da visão. E funcionou.

## 3) Cálculos

Dados da tela 0,49" 64×32 (família Winstar WEA/WEO006432A): área ativa 11,18 × 5,58 mm, passo de pixel 0,175 mm.

### 3.1 Tamanho da imagem (FOV)
Com a tela no foco da lente, o ângulo é: FOV = 2 × atan(lado ÷ 2 ÷ f).

- f = 35 mm: horizontal = 2 × atan(11,18 ÷ 70) = **18,1°**; vertical = 2 × atan(5,58 ÷ 70) = **9,1°**; diagonal **20,2°**.
- f = 40 mm: **15,9° × 8,0°**, diagonal 17,8°.

Comparação: igual ou um pouco maior que o Google Glass (14,7°). É como uma TV de 32" vista a ~2 m.

### 3.2 Nitidez (pixels por grau)
- f = 35: 64 ÷ 18,1 = **3,5 ppd** (cada pixel ocupa 17 minutos de arco).
- f = 40: 64 ÷ 15,9 = **4,0 ppd** (15 minutos de arco).
- O olho vê 1 minuto de arco. Então cada pixel do VAMTECH é ~15–17 vezes maior que o menor detalhe que o olho percebe. **Os pixels vão aparecer como quadradinhos.** Isso não é defeito de montagem: é limite da tela.

### 3.3 Distância da imagem virtual
Fórmula da lupa: 1/d = 1/f + 1/v (d = tela até a lente, v = distância da imagem).

| Imagem a | f = 35: tela a | f = 40: tela a |
|---|---|---|
| infinito | 35,00 mm | 40,00 mm |
| 2 m | 34,40 mm | 39,22 mm |
| 1 m | 33,82 mm | 38,46 mm |
| 0,5 m | 32,71 mm | 37,04 mm |

Conclusão: mover a tela só **0,6 a 1,2 mm** muda a imagem de "infinito" para 1–2 m. Recomendo imagem a **1,5–2 m** (descansa o olho e combina com o mundo). A peça impressa precisa de um **trilho de ajuste de ±2 mm** (ranhura + parafuso M2), porque a impressora erra ~0,2 mm e a lente barata pode ter foco real diferente do anunciado.

### 3.4 Texto que dá para ler
- Fonte 5×7 + 1 pixel de espaço: 64 ÷ 6 = **10 letras por linha**, 32 ÷ 8 = **4 linhas**.
- Altura de uma letra: 7 pixels × 17' = ~2°. Isso é como letras de 3,5 cm vistas a 1 m: **muito fácil de ler**.
- Fonte 3×5 (mínima legível): 16 letras × 5 linhas, ainda com ~1,4° de altura.
- Ou seja: o limite não é o tamanho da letra, é a **quantidade de pixels**. Letras de 0,3–0,5° já seriam legíveis, mas a tela não tem pixels para isso.

### 3.5 Eyebox (por que medir a distância entre pupilas é tão importante)
Para uma lupa simples: eyebox ≈ diâmetro da lente − 2 × (distância olho–lente) × tan(FOV ÷ 2).
Supondo caminho olho→lente de 15–25 mm (a medida exata depende do modelo 3D):

| Configuração | olho a 15 mm | 20 mm | 25 mm |
|---|---|---|---|
| 0,49", f 35, lente Ø12 | 7,2 mm | 5,6 mm | 4,0 mm |
| 0,49", f 40, lente Ø12 | 7,8 mm | 6,4 mm | 5,0 mm |
| 0,96", f 35, lente Ø12 | 2,7 mm | **não cabe** | **não cabe** |
| 0,96", f 50, lente Ø15 | 8,5 mm | 6,3 mm | 4,1 mm |
| 0,96", f 50, lente Ø18 | 11,5 mm | 9,3 mm | 7,1 mm |

Uma eyebox de ~5 mm é menor que a variação de pupila entre pessoas (±3–4 mm). Isso bate com a simulação anterior do projeto (47% da tela visível sem medir, 97% medindo e ajustando). **Regra prática: tela maior exige lente maior, senão não se vê a tela inteira.**

### 3.6 Brilho e contraste (o problema do sol)
Tela OLED pequena: ~100–180 nits (datasheets de telas parecidas; uso 120). Lente perde ~8%.
Brilho que chega ao olho = 120 × refletância do espelho × 0,92. Contraste = (tela + fundo) ÷ fundo.

| Espelho (reflete/passa) | Tela no olho | Sala (100 nits) | Escritório claro (500) | Rua ao sol (~5000) |
|---|---|---|---|---|
| vidro comum (8/92) | 9 nits | 1,10 (quase invisível) | 1,02 | 1,00 |
| 30/70 | 33 nits | 1,47 | 1,09 | 1,01 |
| 50/50 | 55 nits | 2,1 (bom) | 1,22 (fraco) | 1,02 (some) |
| 70/30 | 77 nits | 3,6 (ótimo) | 1,52 | 1,05 (some) |

Para ler bem é bom ter contraste ≥ 1,5–2. Então:
- Dentro de casa: espelho 50/50 ou 70/30 funciona.
- Na rua: **nenhum espelho parcial resolve** com OLED de 120 nits. A saída barata é tapar o fundo: uma "persiana" preta removível atrás do espelho. Aí o contraste fica enorme (tela contra preto). Funciona porque o HUD fica no alto, fora do centro da visão (igual Google Glass e Recon Jet).

### 3.7 Imagem dupla (fantasma)
Vidro grosso reflete nas duas faces e cria uma imagem dupla. Deslocamento = 2 × espessura × tan(ângulo dentro do vidro) × cos(45°):
- Vidro de 1 mm: 0,76 mm ≈ **4 pixels** de imagem dupla.
- Lamínula de microscópio de 0,15 mm: 0,11 mm, **menos de 1 pixel**.
Use lamínula (ou película espelhada colada numa lamínula), não um caco de vidro comum.

### 3.8 Velocidade da tela (animação estilo Stark)
Um quadro inteiro pelo I2C (9 bits por byte):
- 64×32 = 256 bytes: 5,8 ms a 400 kHz → até ~170 quadros/s.
- 128×64 = 1024 bytes: 23 ms a 400 kHz → ~43 quadros/s; a 1 MHz → ~100 quadros/s.
Conclusão: dá para animar a 30–60 quadros/s, desde que o **desenho seja feito no ESP32**. O celular manda só comandos curtos pelo Bluetooth (ex.: "seta esquerda 120 m"), não imagens.

### 3.9 As outras telas na mesma conta

| Tela | Lente | FOV (H × V) | ppd | Texto 5×7 |
|---|---|---|---|---|
| 0,49" 64×32 (atual) | f 35 | 18° × 9° | 3,5 | 10 × 4 |
| 0,42" 72×40 | f 35 | 15° × 8,5° | 4,8 | 12 × 5 |
| 0,96" 128×64 | f 50 | 24,5° × 12,4° | 5,2 | 21 × 8 |
| 0,96" 128×64 | f 40 | 30° × 15,5° | 4,2 | 21 × 8 |
| 1,3" 128×64 | f 50 | 33° × 17° | 3,9 | 21 × 8 |
| micro-OLED 0,39" 1024×768 | f 20 | 23° × 17° | 45 | ~170 × 96 |
| micro-OLED 0,39" 1920×1080 | f 15 | 32° × 18° | 60 | ~320 × 135 |

Repare: as telas OLED comuns (0,49", 0,96", 1,3") têm todas passo de pixel parecido (0,17–0,23 mm). Elas ficam **maiores**, mas **não mais nítidas**. Nitidez só vem de pixel menor (micro-OLED, pixel de ~8 µm).

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (≤ R$ 100 ou grátis)

1. **Persiana preta removível atrás do espelho** (R$ 0, impressa em PETG preto com ímã ou encaixe). Ganho: o HUD passa a ser legível no sol. É o maior ganho por real gasto.
2. **Trilho de foco de ±2 mm** na peça da tela, e imagem ajustada para 1,5–2 m (R$ 1 de parafuso). Ganho: imagem nítida e sem cansar o olho.
3. **Combinador certo**: lamínula de microscópio fina + película espelhada (tipo "insulfilm espelhado", sobra de loja) ou um espelho 50/50 a 70/30. Evite vidro grosso (imagem dupla de 4 pixels). Custo estimado R$ 5–20. Ganho: imagem 3–8 vezes mais forte que vidro comum, sem fantasma.
4. **Medir a distância entre pupilas** com régua e espelho, e ajustar o modelo. Grátis. Ganho: de ~47% para ~97% da tela visível (pela simulação anterior).
5. **Visual "Stark" no software da VAMIA (grátis)** — onde está o efeito "uau":
   - Animação de partida (anel que gira, varredura, "VAMTECH ONLINE").
   - **Bússola presa ao mundo** usando o IMU: uma faixa com N/L/S/O que se move quando você vira a cabeça. Isso dá sensação de realidade aumentada de verdade, mesmo com 64×32.
   - Ícones grandes de 16×16 (seta, bateria, mensagem, alerta) em vez de texto longo.
   - Texto que rola (letreiro) a ~5 letras por segundo para frases maiores que 10 letras.
   - Duas fontes: 5×7 (normal) e 3×5 (detalhes).
   - Um **simulador de HUD no app** (PWA) que mostra o desenho no tamanho real em graus, para testar antes de montar.
6. **"Modo capacete" de demonstração com Cardboard/VR Box** (R$ 40–130 se não tiver; grátis se tiver). O PWA desenha a câmera do celular lado a lado com o HUD da VAMIA por cima, colorido, ~90°. Parece muito o filme. **Só usar sentado**: ele tampa a visão real, tem atraso, e andar com ele é perigoso.

### DEPOIS (upgrade barato, v0.5)

7. **OLED 0,96" 128×64 + lente f 50 mm Ø15–18 mm.** Custo: tela R$ 23–40 (Mercado Livre) + lente R$ 15–60 (estimativa; importada até US$ 50 paga só ICMS desde maio de 2026). Ganho: 4× mais pixels, 21 letras × 8 linhas, imagem ~24° × 12°, um pouco mais nítida (5,2 ppd).
   O que muda na armação:
   - Tirar a placa azul do módulo e usar só o painel (26,7 × 19,3 × 1,45 mm).
   - **Deitar o painel em cima da barra** (virado para baixo) e pôr um espelhinho a 45° que manda a luz ao longo da barra. Assim o painel só aumenta a altura em ~2 mm.
   - Caminho óptico de 50 mm dobrado dentro da barra (cabe: a barra tem ~130 mm).
   - Lente e combinador maiores (15–18 mm). Isso é o que mais aperta o limite de +2 cm. Fazer um teste impresso antes.
   - Consumo da tela sobe (4× mais pixels). Usar fundo preto e poucos pixels acesos; conferir a bateria de 200 mAh.
8. **OLED colorida 0,95" 96×64 (SSD1331)** como alternativa. Ganho: ciano e vermelho de verdade (alertas), mais "Stark". Perda: menos pixels que a 0,96" mono e geralmente menos brilho. Custo estimado R$ 40–70. Opcional.
9. **Viseira estilo Mira Prism** (projeto separado, não é o óculos). O celular fica na testa com a tela para baixo e reflete numa viseira transparente curva. A Mira Prism real tinha ~60° e custava US$ 99. DIY com folha de PETG/acrílico transparente: R$ 20–40. É transparente de verdade e grande, mas é volumoso e a imagem fica perto (cansa o foco).

### NÃO VALE A PENA AGORA

10. **0,42" 72×40**: ganho pequeno (+12% de pixels na largura) e imagem menor. Só se custar igual.
11. **1,3" 128×64**: mesmos pixels da 0,96", mas maior e mais grossa. Precisa de lente Ø20 e não cabe bem em +2 cm.
12. **Micro-OLED 0,39" 1024×768 ou 1920×1080**: é o caminho para nitidez de verdade (45–60 ppd). Mas: kit com placa HDMI custa ~US$ 100–135 (Tindie) → ~R$ 1.100–1.600 com imposto de 60% + ICMS. Precisa de vídeo por cabo (HDMI ou USB-C com saída de vídeo, que muitos Android não têm), lente de várias peças e muito mais energia. O ESP32-C6 não consegue gerar esse vídeo.
13. **Óculos prontos (Xreal, Ray-Ban Display, Even G1)**: US$ 300–800 lá fora, muito mais aqui. Bons, mas fora do orçamento e não são "projeto próprio".

## 5) O que é ficção ou caro demais, e por quê

- **HUD em volta da cabeça toda (180°+), colorido e nítido**: não existe. Recorde real em óculos: ~70° (Meta Orion, protótipo, ~US$ 10 mil por unidade segundo a imprensa). Capacete de caça: 40° × 30°, ~US$ 400 mil. Para 70° a 30 ppd seriam ~2.100 pixels de largura num chip minúsculo, mais óptica de semicondutor.
- **Imagem desenhada na viseira a 2 cm do olho**: o olho não foca a 2 cm. Sem lente ou espelho curvo, você veria só um borrão. No filme isso é ignorado.
- **Hologramas flutuando no ar** (as telas que o Tony mexe com as mãos): a luz precisa bater em algo para ser vista. No ar vazio, não dá. As tentativas reais (laser de plasma, partículas presas por som) são minúsculas, caras e, no caso de laser forte, perigosas.
- **Tela brilhante no sol com bateria pequena**: precisa de milhares de nits. Com OLED de 120 nits e 200 mAh, a física não deixa. Por isso a persiana preta.
- **Varredura com laser direto na retina feita em casa**: **NÃO FAÇA.** Produtos como Bosch e North usam laser de potência controlada e certificada. Um laser caseiro apontado para o olho pode causar dano permanente. Fica fora do projeto.
- **"Ver através das paredes", reconhecer rostos de estranhos, gravar escondido**: fora do projeto. Além de não ser possível com essas peças, reconhecer ou rastrear pessoas sem consentimento fere a privacidade e a LGPD (Lei 13.709/2018). Alternativas seguras: lembretes, navegação, bússola, horário, mensagens, alertas de bateria e SOS do próprio usuário.

## 6) Fontes (URLs)

Óculos e ópticas reais
- Xreal One (Tom's Hardware): https://www.tomshardware.com/uk/peripherals/wearable-tech/xreal-one-review
- Xreal One (ficha oficial): https://tutorials.xreal.com/docs/glasses/one-series/spec
- Meta Ray-Ban Display (UploadVR): https://uploadvr.com/meta-ray-ban-display-review
- Meta Ray-Ban Display (Road to VR): https://roadtovr.com/meta-ray-ban-smart-glasses-display-price-release-date-specs/
- Meta Ray-Ban Display (Engadget): https://www.engadget.com/wearables/meta-ray-ban-display-review-chunky-frames-with-impressive-abilities-193127070
- Lumus produtos: https://lumus.com/products
- Lumus Z-30 (AWE 2025): https://www.auganix.org/?p=17189
- Lumus CES 2026 (Engadget): https://www.engadget.com/wearables/lumus-brought-a-massively-wider-fov-to-smartglasses-at-ces-2026-233245949.html
- Lumus 2D Z-Lens: https://prnewswire.com/news-releases/lumus-launches-next-generation-2d-z-lens-waveguide-architecture-removing-key-obstacles-to-consumer-augmented-reality-glasses-301713879.html
- Guttag sobre eficiência reflexivo x difrativo: https://lumus.com/karl-guttag-lumus-type-waveguides-with-microleds-maybe-10x-more-efficient-than-diffractive-waveguides
- Guttag, microLED com guias de onda: https://kguttag.com/2023/03/12/microleds-with-waveguides-ces-ar-vr-mr-2023-pt-7/
- Guttag, DigiLens: https://kguttag.com/2021/06/16/digilens-visit/
- Even Realities G1 (Guttag): https://kguttag.com/2024/08/18/even-realities-g1-minimalist-ar-glasses-with-integrated-prescription-lenses/
- Even Realities G1 (Tom's Guide): https://www.tomsguide.com/computing/smart-glasses/even-realities-g1-smart-glasses-review
- Even G2 (heise): https://heise.de/-11076939
- Epson Moverio BT-40: https://epson.com/p/V11H969020
- LetinAR (Road to VR): https://roadtovr.com/letinar-pinhole-effect-optics-larger-fov-mwc-2019/
- LetinAR (Display Daily): https://displaydaily.com/letinar-makes-big-progress-on-ar-optics/
- LetinAR (AWE 2025): https://skarredghost.com/2025/06/24/letinar-hands-on-impressions/
- Google Glass (Wikipedia): https://en.wikipedia.org/wiki/Google_Glass
- Google Glass, cálculo do FOV (Road to VR): https://www.roadtovr.com/?p=3399
- North Focals (Guttag): https://kguttag.com/2018/10/25/norths-focals-laser-beam-scanning-ar-glasses-color-intel-vaunt
- North Focals (TechCrunch): https://techcrunch.com/?p=1837584
- Bosch Light Drive (IEEE Spectrum): https://spectrum.ieee.org/bosch-ar-smartglasses-tiny-eyeball-lasers
- Meta Orion: https://www.meta.com/blog/orion-ar-glasses-augmented-reality/
- Orion, carbeto de silício: https://www.meta.com/blog/orion-silicon-carbide-waveguides-ar-glasses-large-field-of-view/
- Orion custo (IEEE Spectrum): https://spectrum.ieee.org/meta-ar-glasses-expense
- Capacete F-35 (Collins): https://rtx.com/collinsaerospace/what-we-do/industries/military-and-defense/displays-and-controls/airborne/helmet-mounted-displays/f-35-gen-iii-helmet-mounted-display-system
- Capacete F-35, custo (New Atlas): https://newatlas.com/aircraft/f-35-lightning-gen-3-hdms-helmet-cost
- Mira Prism (TechCrunch): https://techcrunch.com/2017/07/18/miras-prism-is-a-99-headset-vying-to-become-the-google-daydream-of-augmented-reality
- Revisão de guias de onda (Ding et al., eLight 2023): https://link.springer.com/10.1186/s43593-023-00057-z
- Birdbath (perda de luz): https://vrarwiki.com/wiki/Birdbath_optics
- Combinadores ópticos: https://vrarwiki.com/wiki/Optical_combiner
- Brilho necessário (Lumus): https://lumus.com/how-bright-is-bright-enough-for-ar-glasses-both-inside-and-outside

Olho humano
- Limite de resolução do olho (Cambridge/Meta 2025): https://arxiv.org/html/2410.06068v1
- Física do olho, ponto próximo (OpenStax): https://openstax.org/books/college-physics-2e/pages/26-1-physics-of-the-eye

Telas e peças
- OLED 0,49" 64×32 Winstar: https://unisystem.com/product/displays-oled/oled-graphic/wea006432aspp3n00000-winstar-oled-graphic-display-module
- REA006432A (passo 0,175 mm): https://www.endrich.com/Datenbl%C3%A4tter/Displays%20%26%20Embedded%20Systems/OLED/Monochrome%20grafische%20OLED/REA006432A-datasheet.pdf
- OLED 0,49" Waveshare (preço US$ 5,31–5,99): https://hubtronics.in/0.49inch-oled-module
- OLED 0,96" (área 21,744 × 10,864 mm): https://cdn.shopify.com/s/files/1/0264/7629/files/DM-OLED096-624panel_Datasheet.pdf
- OLED 0,96" brilho 180 nits típico: https://www.directindustry.com/prod/tailor-pixels-technology-co-ltd/product-245050-2530882.html
- OLED 1,3" SH1106 (29,42 × 14,7 mm): https://cdn.shopify.com/s/files/1/0264/7629/files/DM-OLED13-627_Datasheet.pdf
- OLED 0,42" 72×40: https://www.buydisplay.com/white-0-42-inch-oled-display-panel-72x40-iic-i2c-serial-spi-ssd1306
- Preços BR de OLED (Mercado Livre / Magalu): https://lista.mercadolivre.com.br/tela-arduino e https://magazineluiza.com.br/busca/display+0+96+i2c/
- Micro-OLED 0,39" com placa HDMI (Tindie): https://www.tindie.com/products/oled-modules/hdmi-controller-driver-board-for-the-microdisplays/
- Divisores de feixe (Edmund, referência de preço caro): https://www.edmundoptics.com/p/25-x-38mm-30r70t-plate-beamsplitter-1cbbb175/7041/
- Lente Ø12,5 f35 (Edmund, US$ 57): https://www.edmundoptics.com/p/38455/39343/
- Projetos DIY: https://sites.uef.fi/openar/openar10/ , https://hackaday.io/project/167854-uglass-an-ar-module-on-your-glasses , https://hackaday.com/2016/06/26/homemade-smart-glasses-shows-why-smart-glasses-are-hard
- VR Box/Cardboard no Brasil (preços): https://www.kabum.com.br/produto/562731/oculos-de-realidade-virtual-3d-controle-bluetooth-vr-box

Câmbio e impostos
- Fim da "taxa das blusinhas" até US$ 50 (MP 1.357/2026; ICMS continua; acima de US$ 50 segue 60%): https://www12.senado.leg.br/noticias/materias/2026/05/13/medida-provisoria-zera-taxa-das-blusinhas-para-importacoes-de-ate-us-50
- Situação em set/2026 (Forbes): https://forbes.com.br/forbes-money/2026/09/taxa-das-blusinhas-veja-como-ficam-as-compras-internacionais/
- Dólar dez/2026: https://brasil61.com/n/dolar-fica-praticamente-estavel-e-fecha-a-r-5-77-em-dia-de-cautela-no-exterior-bras2617637.amp

Observações honestas:
- Os preços de lente barata (AliExpress) e de película espelhada são **estimativas**: a busca não achou anúncios confiáveis com data.
- A MP que zerou o imposto até US$ 50 precisava ser votada pelo Congresso em 120 dias. Confira se ainda vale antes de comprar.
- Medidas da óptica (distância olho–lente) são suposições de 15–25 mm. Refaça a conta com a medida do modelo 3D.
