# 12 — Tela do HUD legível na luz do dia (VAMTECH)

> Data da pesquisa: dezembro de 2026. Preços e números conferidos por busca na web; confira o datasheet do painel exato antes de comprar.

## 1) Resumo em 5 linhas

1. A telinha OLED de 0,49" (SSD1306) brilha só ~100–180 cd/m² (branca) e ~60–80 cd/m² (azul-céu/ciano). O céu de dia tem 2.000–10.000 cd/m².
2. Com um espelho 50/50, no sol a imagem fica só 1% mais clara que o fundo (contraste 1,01). O mínimo aceito em HUD de avião é 1,2. Ou seja: **no sol, do jeito que está, não dá para ler.**
3. Nenhuma tela barata resolve sozinha. Mesmo óculos de US$ 600 (1.000–2.000 nits no olho) ficam perto de 1,1–1,2 no sol forte sem lente escura.
4. A solução barata que funciona: uma **"tampa de sol" preta e removível atrás do espelho** (pano/feltro preto), mais **controle automático de brilho** e um **"modo sol" com letras grandes e voz**. Custo: R$ 0–30.
5. Trocar o ciano por **OLED branco** dá +50 a +100% de brilho de graça. Nunca use acrílico liso como espelho (reflete só ~5%).

## 2) O que existe de verdade (com números)

### 2.1 Quanto brilha cada tipo de tela (cd/m² = "nits")

| Tela | Brilho do painel | Preço / acesso | Ligação | Fonte |
|---|---|---|---|---|
| OLED 0,49" 64x32 SSD1306 (a do projeto) | ~100 cd/m² típico (BuyDisplay); 160–180 cd/m² (Vishay, xadrez 50%) | ~R$ 15–40 | I2C, fácil | [BuyDisplay], [Vishay] |
| OLED 0,96" 128x64 branco | 100–150 cd/m² típico (alguns 60, alguns 180) | ~R$ 24–26 (bicolor amarelo/azul) | I2C/SPI | datasheets [DM-OLED096], [Densitron] |
| OLED azul-céu (ciano) | 60–80 cd/m² | igual | igual | datasheet Winstar/TME |
| OLED amarelo / verde-limão (Pictiva) | ~100 / ~120 cd/m² | raro no Brasil | — | [Pictiva] |
| TFT IPS 0,96" 80x160 (ST7735) | 250–500 cd/m² | US$ 3–4 + frete no exterior (eBay); estimo R$ 20–40 no Brasil | SPI, fácil | [DM-TFT096], [Farnell], [DFRobot] |
| Micro-OLED 0,39" 1024x768 (Sony ECX334 e parecidos) | 300–1.000 cd/m² | ~US$ 270 com placa HDMI | HDMI/vídeo | [Framos], [Tindie], [Walmart.ca] |
| Micro-OLED Sony ECX343 (0,68") | até 5.000 cd/m² (pico) | industrial | MIPI | [Framos ECX343] |
| Micro-OLED Sony ECX350F (0,44") | até 10.000 cd/m² (pico) | industrial | MIPI | [Sony 2024] |
| MicroLED JBD 0,13" verde | 2 a 5 milhões cd/m² no painel | não vendido a hobbistas | — | [JBD/PRNewswire], [LEDinside] |
| Óculos prontos com microLED verde: Even G1 / Vuzix Z100 | 1.000 / 2.000 nits **no olho** | ~US$ 600 | produto fechado | [Even], [Vuzix] |

Observações honestas:
- Os números do OLED pequeno variam conforme o teste (tela cheia, xadrez, tensão). Use ~120 cd/m² como "branco típico".
- Os 5.000 e 10.000 nits da Sony são **pico**. A própria Sony diz que outro painel de 5.000 nits entrega ~1.000 cd/m² no uso real (20% do tempo aceso).
- O microLED tem milhões de nits no painel, mas o guia de onda (a "lente mágica") perde quase tudo: chega ~1.000 nits no olho.
- LCoS (tipo Google Glass, Lumus): o LCoS frontal da Himax é anunciado com 400 mil nits no painel e um protótipo entrega >1.000 nits no olho com 300 mW de LED. A Lumus diz que dentro de casa bastam "algumas centenas a mil nits no olho"; um texto da indústria fala em ~10.000 nits no olho para dia de sol. Precisa de LED, ótica de iluminação e sinal de vídeo. Não é coisa para ESP32.

### 2.2 Quanto brilha o fundo (o que você vê através do espelho)

| Cena | Brilho | Fonte |
|---|---|---|
| Sala iluminada (parede, mesa) | ~100 cd/m² | valor de referência do pedido |
| Céu nublado médio | ~2.000 cd/m² | [Wikipedia, ordens de grandeza] |
| Céu limpo médio | ~7.000–8.000 cd/m² | [Wikipedia] |
| Céu limpo ao meio-dia | ~10.000 cd/m² | [Wikipedia] |
| Nuvem branca iluminada pelo sol (pior caso da aviação) | 10.000 fL ≈ 34.000 cd/m² | [Kaiser/DTIC], conversão FAA (1 fL = 3,426 cd/m²) |

### 2.3 Quanto contraste precisa para ler

Contraste de HUD = (brilho da imagem + brilho do fundo) ÷ brilho do fundo.
- **1,2** — "geralmente aceito como adequado" para símbolos de HUD de avião ([Avionics Handbook, CRC]); o manual militar MIL-HDBK-87213 usa 1,2:1 e símbolos de 1.600 fL (~5.500 cd/m²) para ver no sol.
- **1,3** — valor citado contra nuvem de 10.000 fL ([Avionics Handbook]).
- **3:1 mínimo, 7:1 preferido** — para telas de carro comuns (não HUD) ([FHWA]); abaixo de 2:1 idosos não leram bem.
- Regra prática deste relatório (minha, baseada nessas fontes): **1,2 = dá para ver um ícone grande; 1,5 = dá para ler texto curto com esforço; 3 = leitura confortável.**

### 2.4 A cor e o olho

- De dia o olho é mais sensível ao verde-amarelo (555 nm = 100%). Verde 530 nm ≈ 86%, verde 520 nm ≈ 71%, **ciano 500 nm ≈ 32%, ciano 490 nm ≈ 21%**, azul 470 nm ≈ 9% (curva fotópica da CIE).
- Por isso o OLED azul-céu mede só 60–80 cd/m², contra 100–150 do branco. HUDs de avião usam verde por esse motivo.
- À noite o olho muda de pico para ~507 nm (ciano-verde). Então o ciano é bom à noite, mas fraco de dia.
- O número em cd/m² já leva a sensibilidade do olho em conta. Compare sempre cd/m² do datasheet.

### 2.5 Lentes escuras e fotocromáticas

- Norma ISO 12312-1: categoria 1 = 43–80% da luz passa; cat. 2 = 18–43%; **cat. 3 = 8–18%**; cat. 4 = 3–8% (**proibida para dirigir**). Abaixo de 75% não serve para dirigir à noite ([College of Optometrists], [Zeiss]).
- Fotocromática escurece em ~1 minuto ao ar livre, clareia em ~1 a vários minutos, escurece pouco atrás do para-brisa (o vidro corta UV) e escurece menos no calor ([Zeiss], [Warby Parker], [All About Vision]).

### 2.6 Sensores de luz

- **VEML7700** (I2C): 0 a ~120.000 lux, não satura no sol direto ([Vishay app note], [Adafruit]).
- **BH1750** (I2C): 0 a ~65.000 lux ([DFRobot]). Preço no Brasil: ~R$ 26 (Mercado Livre, loja ArduShop) a R$ 46 (Magalu).
- **LDR GL5528** ou fototransistor: centavos a poucos reais; resposta "logarítmica", ótima para brilho automático, ligado ao ADC do XIAO.

## 3) Cálculos

### 3.1 A fórmula

Luz da tela que chega ao olho = painel × lente (0,92) × reflexão do espelho (R).
Luz do mundo que chega ao olho = fundo × transmissão do espelho (T) × viseira (Tv).

**Contraste = 1 + (0,92 × R × L_tela) ÷ (T × Tv × L_fundo)**

Detalhe importante: a lupa (lente plano-convexa) **não deixa a imagem mais clara nem mais escura**. Em ótica sem perdas, o brilho se conserva; ela só aumenta o tamanho. Só se perde ~4% por superfície.

### 3.2 Exemplo passo a passo (OLED branco 120 cd/m², espelho 50/50)

- Tela no olho: 120 × 0,92 × 0,5 = **55 cd/m²**.
- Sala (100): fundo no olho = 100 × 0,5 = 50 → contraste = 1 + 55/50 = **2,1** ✔ lê bem.
- Nublado (2.000): fundo = 1.000 → 1 + 55/1.000 = **1,06** ✘.
- Sol (10.000): fundo = 5.000 → 1 + 55/5.000 = **1,01** ✘ invisível.

### 3.3 Tabela de contraste (sem viseira)

| Tela \ fundo (espelho 50/50) | Sala 100 | Nublado 2.000 | Céu 8.000 | Sol 10.000 | Nuvem 34.000 |
|---|---|---|---|---|---|
| OLED ciano 70 | 1,64 | 1,03 | 1,01 | 1,01 | 1,00 |
| OLED branco 120 | 2,10 | 1,06 | 1,01 | 1,01 | 1,00 |
| OLED branco 180 (melhor caso) | 2,66 | 1,08 | 1,02 | 1,02 | 1,00 |
| TFT IPS 400 | 4,68 | 1,18 | 1,05 | 1,04 | 1,01 |
| Micro-OLED 1.000 | 10,2 | 1,46 | 1,11 | 1,09 | 1,03 |
| Micro-OLED 5.000 | 47 | 3,30 | 1,57 | 1,46 | 1,14 |

Outros espelhos, com OLED branco 120:
- **T70/R30** (mundo mais claro): sala 1,47; nublado 1,02. Pior para a tela.
- **R70/T30** ("invertido", a área do HUD fica escura como óculos de sol): sala 3,58; nublado 1,13; sol 1,03.
- **Película espelhada prata de janela** (ex.: 3M Silver 15 ≈ 17% passa / 57% reflete; Solar Gard Silver 20 ≈ 16% / 57%): OLED branco na sala **4,7**; nublado **1,19**; sol 1,04. Funciona como um espelho "R57/T17" que já escurece o cantinho do HUD.
- **Acrílico liso a 45°**: reflete só ~5% (luz comum). Calculei por Fresnel: n = 1,49 → 9,0% para uma polarização (s) e 0,8% para a outra (p). Contraste na sala: **1,11**. Quase invisível até dentro de casa!

### 3.4 Com viseira escura (espelho 50/50, sol 10.000)

| Tela | Cat. 2 (25%) | Cat. 3 (12%) | Nublado + cat. 2 |
|---|---|---|---|
| OLED ciano 70 | 1,03 | 1,05 | 1,13 |
| OLED branco 120 | 1,04 | 1,09 | 1,22 |
| TFT IPS 400 | 1,15 | 1,31 | 1,74 |
| Micro-OLED 1.000 | 1,37 | 1,77 | 2,84 |

Conclusão: a viseira ajuda no nublado, mas **no sol o OLED pequeno continua abaixo de 1,2** mesmo com lente cat. 3.

### 3.5 Quanto brilho a tela precisaria ter (espelho 50/50)

| Objetivo | Sol 10.000, sem viseira | Sol, cat. 2 | Sol, cat. 3 | Nublado, cat. 2 |
|---|---|---|---|---|
| Contraste 1,2 | 2.174 cd/m² | 543 | 261 | 109 |
| Contraste 1,5 | 5.435 | 1.359 | 652 | 272 |
| Contraste 3,0 | 21.739 | 5.435 | 2.609 | 1.087 |

Ou seja: para ler texto no sol sem esconder o fundo, precisa de tela de **milhares de nits** + lente escura. Isso é a faixa dos micro-OLED de 5.000+ nits e do microLED — caro e difícil.

### 3.6 A "tampa de sol" preta (fundo preto atrás do espelho)

Se um pedaço preto fica atrás do espelho, o mundo some só naquele cantinho. O que sobra de "fundo" é a luz que bate no próprio pano preto, vinda do lado do rosto.

- Brilho do pano = refletância × iluminação ÷ π.
- Do lado do rosto, no sol, estimei ~5.000 lux (a cabeça faz sombra parcial).
- Plástico/tinta preta fosca (reflete ~4%): 0,04 × 5.000 ÷ 3,14 = 64 cd/m²; passando pelo espelho (×0,5) = 32 cd/m².
  - OLED branco: 1 + 55/32 = **2,7** ✔ (era 1,01!).
  - OLED ciano: 1 + 32/32 = **2,0** ✔.
- Feltro/papel camurça/flocado preto (reflete ~1%): fundo = 8 cd/m².
  - OLED branco: 1 + 55/8 = **7,9** ✔✔. OLED ciano: **5,0**.

Tamanho do pedaço preto: a tela de 0,49" (11,18 × 5,58 mm) com lente f = 37 mm ocupa ~17° × 9° do campo de visão. Somando ~3 mm da pupila:
- a 15 mm do olho: ~7,5 × 5,3 mm;
- a 18 mm: ~8,4 × 5,7 mm;
- a 22 mm: ~9,6 × 6,3 mm.

Ressalva: o texto fica nítido, mas com brilho absoluto baixo (55 cd/m²) num mundo de 5.000. É como ler o celular no brilho mínimo, numa sombra. Dá, mas não é "uau".

### 3.7 Energia

- Medição de terceiros: OLED 0,96" 128x64 com todos os pixels acesos no máximo ≈ 25 mA. A 0,49" tem 4× menos pixels → ~6 mA cheia; com texto (≈15% dos pixels) ≈ 1–2 mA.
- O brilho do OLED depende de quantos pixels estão acesos. Texto pequeno gasta pouco.
- Bateria de 200 mAh: o OLED no máximo com texto custa ~1% da bateria por hora. Brilho alto no sol não é problema de bateria.
- TFT 0,96": a luz de fundo fica sempre acesa (~20–30 mA, estimativa) → ~10× mais que o OLED com texto.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (≤ R$ 100 ou grátis)

**1. Espelho certo (grátis a ~R$ 30). Ganho: até 10× de brilho.**
Use espelho parcial **revestido** (50/50, ou melhor R70/T30). Nunca acrílico liso (5%). Teste barato: um retalho de película espelhada prata de janela (insulfilm "espelho", tipo 3M Silver 15: ~57% reflete, ~17% passa) colada lisinha num acrílico fino. Retalho costuma sair de graça ou quase em loja de insulfilm. Cuidado: a película "one-way" barata pode refletir só ~8% — prefira a prata metalizada e teste. A face de dentro pode refletir diferente da de fora. Bônus: o OLED com polarizador solta luz polarizada. Teste girando um óculos de sol polarizado na frente da tela: se escurecer num ângulo, gire a tela até o reflexo ficar mais forte.

**2. "Tampa de sol" preta removível (R$ 0–5). Ganho: de 1,01 para 2–8 no sol.**
Um pedacinho de ~10 × 7 mm, de PETG preto forrado com feltro ou papel camurça preto. Encaixe de deslizar ou ímã pequeno atrás do espelho. É o único jeito barato de ler no sol forte.
⚠ Segurança: tampa ~17° × 9° da visão do olho direito. **Não use andando na rua, pedalando ou dirigindo.** Use parado ou em lugar seguro. Melhor ainda: deslizante, fácil de tirar.

**3. Painel branco no lugar do ciano (~R$ 15–40). Ganho: +50 a +100% de brilho.**
Mantenha o ciano no design da armação. Na tela, branco (ou amarelo/verde, se achar). O azul também envelhece mais rápido em OLED. Branco numa lente simples mostra um pouco de borda colorida, mas os pixels são grandes (~0,17 mm); é aceitável.

**4. Brilho automático (R$ 1–46). Ganho: legível de dia e sem ofuscar à noite.**
- Barato: LDR GL5528 + resistor de 10 kΩ no ADC (A0) do XIAO. Melhor: VEML7700 (I2C, até 120 mil lux).
- **Aponte o sensor para frente, dentro de um tubinho**, para medir o fundo que você vê, e não a luz geral.
- Lógica: ler 2–5 vezes por segundo, suavizar (média móvel), escala logarítmica, histerese. Mapear para o comando 0x81 (contraste 0–255) do SSD1306. No máximo, também usar pré-carga (0xD9) e VCOMH (0xDB) mais altos. À noite, o mínimo possível.
- Obs.: o Chrome do Android não libera o sensor de luz do celular por padrão. Por isso o sensor fica no óculos.

**5. "Modo sol" no software (grátis). Ganho: grande, sem peças.**
Quando o sensor passar de ~10–20 mil lux e o brilho já estiver no máximo:
- fonte de 16 px, grossa, só 4–5 caracteres e ícones grandes (letra maior precisa de menos contraste);
- só o essencial (hora, seta, alerta);
- a VAMIA **fala** pelo celular/fone o que não dá para ler;
- uma vibração/bip avisa "olhe o HUD". Nunca inverta as cores (fundo aceso estraga o efeito HUD).

**6. Viseira escura no lado do mundo (R$ 0–30). Ganho: bom no nublado, fraco no sol.**
Lente cat. 2 ou 3 na frente do espelho (**do lado de fora**, nunca entre o espelho e o olho). Pode ser um clip de óculos de sol velho. Com OLED branco + cat. 2 no nublado: contraste 1,22. A fotocromática é bonita mas lenta, e quase não funciona dentro do carro. Cat. 4 é proibida para dirigir.

### DEPOIS (upgrade barato)

**7. TFT IPS 0,96" 80x160 (SPI).** 250–500 cd/m² = ~3× o OLED branco. Com cat. 3 no sol: 1,31; com a tampa preta: 3–7. Contras: o preto do LCD brilha um pouco (um retângulo cinza à noite), gasta ~10× mais e o módulo é maior, talvez estoure o limite de +2 cm. Bônus: a luz do LCD é polarizada, o que combina com um espelho polarizador.

**8. Espelho polarizador.** Reflete ~85% da tela polarizada e deixa passar ~42% do mundo. Na sala, o contraste do OLED branco vai de 2,1 para ~3,2. Pode-se tentar um filme polarizador refletivo (tipo DBEF, de telas de LCD velhas) colado em acrílico. É experimental: não achei projeto DIY documentado.

### NÃO VALE A PENA (agora)

- **Micro-OLED 0,39" (300–1.000 nits, ~US$ 270 + placa HDMI):** o ESP32-C6 não gera vídeo HDMI. Precisaria de outro computador e bateria grande. Acima de US$ 50 paga 60% de imposto de importação (com dedução) + ICMS ~17–20%. Fica em ~R$ 2.500+. Mesmo assim: 1,09 no sol sem viseira.
- **Micro-OLED de 5.000–10.000 nits, LCoS, microLED JBD:** industriais, sem venda para hobby, interface MIPI. O caminho real para essa tecnologia é comprar um produto pronto (~US$ 600).

## 5) O que é ficção ou caro demais, e por quê

- **HUD colorido, enorme, que se lê em pleno sol com lente transparente (estilo Tony Stark):** ficção hoje. Pela conta, contraste 3 no sol de 10.000 sem lente escura pede ~22.000 cd/m² **no olho**. Os melhores óculos à venda entregam 1.000–2.000 (Even G1, Vuzix Z100). Até eles ficam perto de 1,1–1,2 no sol forte e dependem de lente escura.
- **Holograma flutuando no ar:** não existe projeção "no ar" visível de dia. Tudo que existe é luz entrando no olho por um espelho ou guia de onda.
- **Painéis de milhões de nits:** são reais (JBD), mas o guia de onda joga fora >99% da luz. E não se compra um painel avulso.
- **"Mais brilho = só aumentar a corrente":** o SSD1306 tem limite de corrente. Forçar encurta a vida do OLED (o azul envelhece primeiro) e não chega nem perto dos milhares de nits necessários.
- **Lente que escurece instantânea e eletrônica (LCD shutter/eletrocrômica) por ≤ R$ 100:** existe em máscara de solda e óculos 3D. Mas deixa passar pouca luz mesmo "clara" e precisa de cuidado. Fica como ideia futura, não agora.

## 6) Fontes (URLs)

- [BuyDisplay] ER-OLEDM0.49-1W (0,49" 64x32 SSD1306, 100 cd/m²): https://www.buydisplay.com/i2c-white-0-49-inch-oled-display-module-64x32-arduino-raspberry-pi
- [Vishay] OLED-064O032A (64x32, 160–180 cd/m²): https://wwwlegacy.vishay.com/docs/37971/oled064o032alpp3n00000.pdf
- Winstar WEA006432A (0,49", SSD1306, área 11,18×5,58 mm): https://unisystem.com/product/displays-oled/oled-graphic/wea006432aspp3n00000-winstar-oled-graphic-display-module
- [DM-OLED096] 0,96" 100–120 cd/m²: https://cdn.shopify.com/s/files/1/0264/7629/files/DM-OLED096-624_Datasheet.pdf
- [Densitron] 0,96" 90–120 cd/m²: https://www.densitron.com/files/library/files/products/0.96%20Monochrome%20OLED%20Display/Product%20Spec_DD-12864BY-1A_v0.2.pdf
- Sky blue 60–80 cd/m² (Winstar via TME): https://www.tme.eu/Document/e0e27381901243891767a39ac5c19e22/REX012864AEWAP3N00000.pdf
- [Pictiva] amarelo ~100, verde-limão ~120 cd/m²: https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/1/Pictiva_1.1in_128x48.pdf
- [DM-TFT096] TFT 0,96" 300 cd/m²: https://cdn.shopify.com/s/files/1/0264/7629/files/DM-TFT096-396_Datasheet.pdf
- [Farnell] TFT 0,96" 300–400 cd/m²: https://www.farnell.com/datasheets/3212080.pdf
- [DFRobot] ST7735 0,96" 250 cd/m²: https://wiki.dfrobot.com/dfr0847/
- [Framos] Sony ECX334C (até 1.000 cd/m²): https://framos.com/products/microdisplays/ecx334c-22710/
- [Framos ECX343] 5.000 cd/m²: https://framos.com/products/microdisplays/sony-ecx343e-26859/
- [Sony 2023] 5.000 cd/m² → 1.000 cd/m² com 20% de duty: https://sony.mediaroom.com/2023-08-23-Sony-Semiconductor-Solutions-to-Release-Large-Size,-High-Definition-1-3-type-4K-OLED-Microdisplay-That-Reproduces-Realistic-Spaces-Enhancing-the-Experiential-Value-of-VR-and-AR-Head-Mounted-Displays
- [Sony 2024] ECX350F 10.000 cd/m²: https://sony.mediaroom.com/2024-09-24-Sony-Semiconductor-Solutions-to-Release-0-44-Type-Full-HD-OLED-Microdisplay-with-Industrys-Smallest-Pixels-and-Highest-Brightness
- [Tindie] micro-OLED 0,39" com placa HDMI: https://www.tindie.com/products/oled-modules/hdmi-controller-driver-board-for-the-microdisplays/
- [Walmart.ca] 0,39" 1024x768 1.000 nits, US$ 272,50: https://www.walmart.ca/en/ip/Microoled-0-39-inch-1024-768-OLED-Microdisplay-1000nits-for-AR-VR-Scope-EVF/7FMJ7QZZLW79
- [JBD/PRNewswire] 5 milhões de nits verde: https://prnewswire.com/news-releases/jbd-launches-hummingbird-polychrome-microled-projector-an-industry-supremacy-for-consumer-ar-market-equipped-with-sid-2023-display-of-the-year-award-winning-0-13-microled-panels-in-mass-production-now-301833241.html
- [LEDinside] JBD 0,13" (2 milhões verde): https://www.ledinside.com/news/2026/08/jbd_microled
- Lumus, quanto brilho AR precisa: https://lumus.com/blog/how-bright-is-bright-enough-for-ar-glasses-both-inside-and-outside
- "Why AR needs high brightness" (10.000 nits no sol; Himax LCoS): https://medium.com/@office_64508/why-ar-needs-high-brightness-459228e85f2f
- SID Digest 2025 (LCoS Himax + guia de onda, >1.000 nits a 300 mW): https://sid.org/Portals/sid/Files/SID-Digest/docs/3-2.pdf
- 3M Silver 15 (película espelhada, 17% T / 57% R): https://multimedia.3m.com/mws/media/1704942O/silver-15-exterior.pdf
- Solar Gard Silver 20 (16% T / 57% R): https://www.solargard.com/?p=530
- TFT 0,96" ST7735 no eBay (US$ 3,28): https://www.ebay.com/itm/1PCS-0-96-IPS-Display-0-96-Inch-TFT-LCD-Display-Screen-Module-80-160-ST7735-/194283958993
- [Tom's Hardware] ~1.000 nits no olho após guia de onda: https://www.tomshardware.com/news/display-maker-boasts-of-record-breaking-one-million-nits-red-microleds
- [Even] Even G1 1.000 nits, verde, brilho automático: https://www.evenrealities.com/en/g1
- [Vuzix] Z100 2.000 nits: https://vuzix.com/pages/compare-smart-glasses
- [Avionics Handbook, CRC] HUD contraste 1,2 adequado; 1,3 contra 10.000 fL: http://helitavia.com/avionics/TheAvionicsHandbook_Cap_4.pdf
- MIL-HDBK-87213 (HUD, 1,2:1, 1.600 fL): https://www.cevians.com/app/uploads/2021/01/MIL-HDBK-87213.pdf
- [Kaiser/DTIC] fundo de 10.000 fL: https://apps.dtic.mil/sti/pdfs/AD0626657.pdf
- [FHWA] contraste 3:1 mín., 7:1 preferido: https://www.fhwa.dot.gov/publications/research/safety/03065/03.cfm
- FAA AC 25-11B (displays de voo/HUD): https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_25-11B.pdf
- ISO/TS 21957:2023 (medição de HUD automotivo): https://standards.iteh.ai/catalog/standards/iso/34fa2f04-fee3-48bc-a30b-2afd4b52b6e6/iso-ts-21957-2023
- [Wikipedia] brilho do céu: https://en.wikipedia.org/wiki/Orders_of_magnitude_(illuminance)
- Curva de sensibilidade do olho (CIE): https://cie.co.at/datatable/cie-spectral-luminous-efficiency-photopic-vision
- [College of Optometrists] categorias de lentes e direção: https://www.college-optometrists.org/clinical-guidance/guidance/knowledge,-skills-and-performance/examining-patients-who-drive/tints-and-driving
- [Zeiss] categorias / fotocromáticas: https://www.zeiss.com/sunlens/en/blog-zeiss-sunlens/decoding-filter-categories-and-visible-light-transmission-the-essentials-behind-sunglass-lenses-performance.html
- [Warby Parker] limitações das fotocromáticas: https://www.warbyparker.com/learn/photochromic-limitations-outdoors-lens-guide
- [All About Vision] fotocromáticas: https://www.allaboutvision.com/eyewear/eyeglasses/lenses/photochromic
- [Vishay app note] VEML7700 até 120 klx: https://cdn.sparkfun.com/assets/8/7/4/4/1/VEML7700_Application_Note.pdf
- [Adafruit] VEML7700: https://learn.adafruit.com/adafruit-veml7700
- [DFRobot] BH1750 0–65 klx (comparação): https://core-electronics.com.au/gravity-i2c-veml7700-ambient-light-sensor-0-120klx.html.plain.md
- BH1750 no Brasil (R$ 25,95): https://www.mercadolivre.com.br/loja/ardushop
- OLED 0,96" bicolor no Brasil (R$ 23,90): https://m.magazineluiza.com.br/busca/display+oled+0+96+i2c/
- Consumo SSD1306 (~25 mA tudo aceso): https://preamp.org/static/ssd1306-oled-current-consumption/index.html
- SSD1306 datasheet (comandos 0x81/0xD9/0xDB): https://academy.cba.mit.edu/classes/output_devices/OLED/SSD1306.pdf
- 3M DBEF (polarizador refletivo): https://www.3m.com/3M/en_US/p/d/b5005047085/
- Perdas de HUD com divisor polarizador (patente): https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11841503
- Imposto de importação 2026 (Senado; Correios): https://www12.senado.leg.br/noticias/materias/2026/05/13/medida-provisoria-zera-taxa-das-blusinhas-para-importacoes-de-ate-us-50 ; https://www.correios.com.br/central-de-informacoes/boletim-aos-clientes/comunicado-13-05-26-2013-atualizacao-das-regras-de-tributacao-simplificada-das-remessas-internacionais

Nota: a maioria das fontes foi lida por resumo de busca (a rede bloqueou baixar PDFs). Os números de datasheet devem ser conferidos no PDF do painel exato antes de comprar.
