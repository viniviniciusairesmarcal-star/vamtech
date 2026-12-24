# 07 — Mesas holográficas do Stark e controle por gestos

> Pesquisa feita em 23/12/2026. Dólar usado nas contas: **R$ 5,75** (fechamento perto de R$ 5,74–5,77 em 11–15/12/2026). Preços mudam: confira antes de comprar.

## 1) Resumo em 5 linhas

1. A mesa holográfica do Tony Stark (luz parada no ar, que você toca e mexe com a mão) **não existe**. A luz só aparece onde bate em alguma coisa: vidro, fumaça, hélice, partícula.
2. O truque mais barato e bonito é o **"fantasma de Pepper"**: uma folha transparente a 45° refletindo a tela do celular. Custa de R$ 0 a R$ 30 e é o que museus e shows usam.
3. Para controlar com a mão, a câmera do celular basta. Uma rede própria pequena (5 a 6 gestos) pode ter **~90–97% de acerto** por quadro, e mais com "votação" entre quadros.
4. Nos óculos, o melhor gesto é o mais simples: **toque duplo na haste + "sim" com a cabeça (aceno) e "não" (balançar)**, usando o IMU que já está no projeto. Custo extra: R$ 0.
5. Anel com IMU funciona (90–99% em estudos), mas é "depois". Ventilador holográfico, Looking Glass, tela volumétrica e toque ultrassônico no ar são caros para o ganho.

## 2) O que existe de verdade (com números)

### 2.1 "Hologramas" de mesa

**a) Fantasma de Pepper (reflexo a 45°).** Um vidro ou plástico transparente inclinado reflete uma tela. O olho vê a imagem "flutuando" atrás do vidro. A Universidade do Arizona lembra que isso **não é holograma**: é reflexo (imagem virtual). Existem duas formas:
- **Pirâmide de 4 faces sobre o celular** (a famosa do TikTok). Molde popular: base menor 1 cm, base maior 6 cm, altura da face 3,5 cm. Cada face mostra uma cópia da imagem. Vantagem: vê de 4 lados. Desvantagem: imagem pequena (uns 2,5 cm) e fraca.
- **Folha única a 45° numa caixa preta** (tipo teleprompter). A imagem pode ser do tamanho da tela inteira (~7 × 15 cm num celular de 6,5"). Só se vê de frente, mas fica maior e mais clara.

**b) Ventilador holográfico (hélice de LED).** Uma hélice com fileira de LEDs gira rápido e acende cada LED na hora certa. Seu olho "junta" tudo numa imagem (persistência da visão). Modelos de 42 cm: anúncios entre **US$ 50 (atacado Alibaba) e US$ 80–190 (Newegg)**, 224 a 244 LEDs, cerca de **1200 rpm**, 12 V, 12–23 W. Modelo de 56 cm: **US$ 420–850**. Os números de "resolução" nos anúncios são confusos (1024×800, 2000×234...). O fundo fica transparente, o efeito é bem bonito em vídeo.

**c) Telas volumétricas (luz dentro de um volume de verdade).**
- **Voxon VX2**: cilindro de 25,6 × 25,6 cm, 8 milhões de pontos por volume, 30 volumes/s, **US$ 6.800** sem impostos. O VX1 antigo custava ~US$ 10.000.
- **Feitas em casa (POV)**: fita ou matriz de LEDs girando, com ESP32 no rotor e sensor Hall para saber a posição. Há projetos "abaixo de US$ 50". Esfera de LED da Universidade de Illinois girava a ~1500 rpm.
- **Armadilha óptica (Nature, 2018)**: um laser prende uma partícula de celulose e a move no ar desenhando com pontos de 10 micrômetros. É o mais próximo do "Stark", mas as imagens eram minúsculas e levavam segundos (fotos com longa exposição).
- **Plasma com laser de femtossegundo (2015)**: pontos de luz no ar que se podem tocar. Volume de ~1 cm³, até 200 mil pontos/s, lasers de laboratório caríssimos. **Perigoso fora de laboratório** (laser de alta potência pode cegar). Não é para casa.

**d) Tela de "campo de luz" (Looking Glass).** Não é holograma verdadeiro, mas mostra profundidade real sem óculos. **Looking Glass Go**: 6", 1440×2560, até 100 vistas, cone de 58°, **US$ 299** (promoções de US$ 225–229).

**e) Holografia de verdade.** Registra a onda de luz com laser. Holograma impresso (estático) é real e antigo. Holograma **animado em tempo real** precisa de moduladores de luz muito caros e só funciona em tamanho pequeno e ângulo pequeno. Fora do alcance de hobby.

**f) Toque no ar (háptica ultrassônica).** Uma grade de alto-falantes de 40 kHz foca o som num ponto e você sente um "formigamento" na mão. O kit da Ultraleap usava 256 transdutores, alcance até ~70 cm. **STRATOS Explore: US$ 2.500–2.750** (já descontinuado). Existe versão aberta (Ultraino, da Universidade de Bristol) com 64 transdutores. A força é muito fraca: só "move levemente a pele".

### 2.2 Controle por gestos

**a) Mão pela câmera do celular.** O padrão do mercado é o MediaPipe (Google): primeiro acha a palma, depois marca **21 pontos** da mão. Números oficiais: treinado com ~30 mil fotos reais + mãos sintéticas; modelo "full" leva **~17 ms na CPU e ~12 ms na GPU** de um Pixel 6. A Qualcomm lista **~2,0 milhões de parâmetros** no marcador de pontos e **~1,8 milhão** no detector de palma. O sistema de gestos do Google roda a 30 quadros/s em celulares comuns, com erro médio de 1,5 cm nos pontos 3D.

> Regra do VAMIA: não pode usar o MediaPipe pronto. Então o caminho é **treinar uma rede própria**, menor. Ver cálculos na seção 3.

**Bancos de dados (datasets) para treinar:**

| Dataset | Tamanho | Licença | Serve para o VAMIA? |
|---|---|---|---|
| **HaGRID v2** | 1.086.158 fotos, 33 gestos + "sem gesto", 65.977 pessoas; versão leve 512 px = 119 GB | variante da **CC BY-SA 4.0** (ler o PDF da licença) | **Sim, o melhor.** Tem caixas da mão e pontos da mão (gerados automaticamente pelo MediaPipe) |
| HaGRID v1 | ~553 mil fotos, 18 gestos | variante CC BY-SA 4.0 | Sim |
| FreiHAND | 3D da mão | **só pesquisa, proibido uso comercial** | Só para estudo pessoal |
| InterHand2.6M | 2,6 milhões de quadros, 512×334 | **CC BY-NC 4.0** (não comercial) | Só se nunca vender |
| Jester (Qualcomm) | 148.092 vídeos, 27 gestos | licença de pesquisa | Só estudo |

Atenção honesta: os pontos da mão do HaGRID v2 foram **feitos pelo MediaPipe**. Treinar com eles é "aprender com o professor" (destilação). A rede continua sendo sua e treinada do zero, mas parte do "saber" veio de um modelo pronto. Se você quiser ser 100% puro, use só as **caixas e nomes dos gestos** (feitos por pessoas) e treine um classificador direto da imagem.

Resultados de referência no HaGRID v2 (33 gestos, imagem inteira): MobileNetV3 pequena **F1 86,7%**, ResNet18 **98,3%**. Uma CNN minúscula de **~42 mil parâmetros** chegou a 99,6% num dataset fácil (ASL) e 92% num mais difícil (OUHANDS). Um estudo mostrou que entrada de **32×32 quase empata com 64×64**, mas 16×16 piora muito.

**b) Gestos de cabeça com IMU nos óculos.** Estudo de 2024 (Li & Hu) com IMU na haste dos óculos e comparação por "dobra no tempo" (DTW, sem rede neural): **100% de acerto em 6 movimentos de cabeça** (teste de laboratório, poucas pessoas). Patente da Meta para óculos: IMU a **26 Hz já basta** e o modelo cabe em **≤ 1 MB**. A ST mostra aceno/balanço/outro com árvore de decisão simples, também 100% num conjunto pequeno. **Toque duplo:** dois toques separados por ~200–500 ms; vários acelerômetros da ST (LIS2DH12, LIS2DW12) têm detecção de toque dentro do chip, que avisa o processador por interrupção.

**c) Anel com IMU.** Estudos: DualRing (2 anéis, polegar e indicador) mede a pose relativa dos dedos; FinGTrAC (anel + relógio) acertou 94,2% de 100 gestos de libras americanas; Mudra (relógio) 93% entre 4 microgestos sem treinar por pessoa; Ring-a-Pose (som, não IMU) **90,6% sem treinar por pessoa e 99,3% treinando com a própria pessoa**. Lição: **treinar com a sua mão dá muito mais acerto**.

**d) Radar (Soli do Google).** Foi para o Pixel 4 em 2019 e saiu no Pixel 5 por custo; críticos chamaram de "truque sem uso real". Bom exemplo de gesto no ar que não pegou.

**e) Anel "de TikTok" comprado pronto.** Custa de US$ 11 a € 23. Ele se apresenta como teclado/mouse Bluetooth. **Problema:** o Web Bluetooth **bloqueia** o serviço HID (teclado/mouse, 0x1812) por segurança. A PWA não consegue falar com ele direto; no máximo recebe as "teclas" que o Android repassa. Não é confiável para o VAMIA.

## 3) Cálculos

### 3.1 Pirâmide de Pepper: o ângulo certo
- Molde 1 cm / 6 cm / 3,5 cm. A face "anda" (6 − 1) ÷ 2 = **2,5 cm** na horizontal.
- Inclinação da face: cos θ = 2,5 ÷ 3,5 = 0,714 → **θ ≈ 44,4°**. Quase os 45° ideais. ✔
- O canto do trapézio (no papel) fica em atan(3,5 ÷ 2,5) ≈ **54,5°**, não 45°. Muita gente erra aqui: se cortar o trapézio com cantos de 45°, a face fica inclinada errado.

### 3.2 Quanto brilho o reflexo devolve (Fresnel, 45°)
Para acrílico (índice n = 1,49), calculei a reflexão em uma superfície:
- Luz polarizada "s": **9,0%**. Luz polarizada "p": **0,8%**. Luz comum (média): **4,9%**.
- PETG (n ≈ 1,57): s = 10,9%, p = 1,2%.

A tela do celular solta luz **polarizada** (LCD e OLED). Então **girar o celular 90° pode deixar a imagem ~10 vezes mais forte ou mais fraca**. Dica prática: teste nas duas posições.
- Celular a 500 nits × 9% ≈ **45 nits** de imagem refletida (bom num quarto escuro). Na posição ruim: 500 × 0,8% ≈ **4 nits** (quase invisível).
- Fundo preto na tela (#000) é essencial: o preto não reflete nada, e a figura "flutua".

### 3.3 Ventilador holográfico
- 1200 rpm = 20 voltas/s. Com 2 pás, a imagem se renova **40 vezes/s**. Abaixo dos ~50–60 Hz de muitos olhos/câmeras → pode **piscar**.
- Ponta da pá de 42 cm (raio 0,21 m): velocidade = 2π × 0,21 × 20 = **26,4 m/s ≈ 95 km/h**. **Precisa de grade de proteção.** Pode cortar dedo e machucar olho.

### 3.4 Preço importado (Remessa Conforme, acima de US$ 50)
Regra usada: imposto de importação 60% − US$ 20; ICMS de 17–20% "por dentro".
- **Looking Glass Go** (US$ 229 + ~US$ 30 frete = US$ 259): II = 0,6 × 259 − 20 = US$ 135,4. Com ICMS 20%: (259 + 135,4) ÷ 0,8 = US$ 493 → **≈ R$ 2.830**. Com 17%: **≈ R$ 2.730**.
- **Ventilador 42 cm** (US$ 60 + US$ 10 frete): II = US$ 22. Com ICMS: US$ 111–115 → **≈ R$ 640–660**.
- **Voxon VX2**: US$ 6.800 ≈ R$ 39 mil **antes** dos impostos; com eles, passa fácil de **R$ 70 mil**.
- Há fontes divergentes sobre o desconto (US$ 20 ou 30) e uma que fala em isenção recente até US$ 50. Confira na Receita/Correios.

### 3.5 Rede de mão própria: tamanho e velocidade
**Opção A — classificador direto da imagem (mais simples, 100% seu):**
- Entrada 64×64 em tons de cinza (recorte da região da mão ou da imagem inteira reduzida).
- CNN com convoluções "separáveis" de ~50 a 150 mil parâmetros → arquivo de **200–600 kB** (float32) ou **50–150 kB** (8 bits).
- Custo: ~10–20 milhões de contas por quadro. JavaScript puro faz ~0,5–1 bilhão de contas/s num celular médio → **10–40 ms por quadro → 25 a 60 quadros/s**. Cabe.
- Dados: 6 gestos × 5.000 fotos do HaGRID, recortadas em 64×64 cinza = 30.000 × 4.096 bytes ≈ **123 MB**. Mais **6 × 200 fotos da sua mão** (≈ 20 min gravando).

**Opção B — pontos da mão próprios + classificador minúsculo:**
- Marcador de 21 pontos mini (~0,3–0,5 milhão de parâmetros, entrada 96–128 px). O do Google tem ~2 milhões; o seu teria erro maior, talvez o dobro, mas ainda serve para "pinça" e "apontar".
- Em cima dos pontos, uma rede de 42 → 64 → 32 → 6: 42×64+64 + 64×32+32 + 32×6+6 = **5.030 parâmetros** (~20 kB). É minúscula.
- Vantagem: funciona com qualquer fundo e permite gestos novos só gravando pontos (sem fotos).

**Acerto esperado (estimativa minha, a partir dos estudos acima):**
- Por quadro, 5–6 gestos bem diferentes, sua mão, luz boa: **90–97%**. Contra a luz ou no escuro: bem pior.
- Votação "3 de 5 quadros": se o erro por quadro fosse 10% e independente, o erro cai para 10×0,1³×0,9² + 5×0,1⁴×0,9 + 0,1⁵ ≈ **0,86%**. Com 5% por quadro: **0,12%**. Na vida real os erros vêm em grupo, então espere **~2–4%** de erro final, com atraso de ~0,15 s (5 quadros a 30 qps).

**Sem rede nenhuma:** um "arrastar para o lado" dá para detectar só comparando um quadro com o anterior (diferença de pixels + centro do movimento). Zero treino, zero download.

### 3.6 Gestos de cabeça nos óculos
- IMU a 50 Hz; um aceno dura ~0,5–1 s = 25–50 amostras × 3 eixos.
- DTW contra 6 modelos gravados por você: ~50 × 50 × 3 × 6 ≈ **45 mil contas por gesto**. Roda até no próprio ESP32-C6 em poucos milissegundos.
- Energia (datasheet do MPU-6050): giroscópio + acelerômetro ≈ **3,9 mA**; só acelerômetro em baixo consumo a 20 Hz ≈ **0,06 mA**. Na bateria de 200 mAh: giroscópio ligado o tempo todo gastaria sozinho a bateria em ~51 h (uns 5–10% do consumo total dos óculos). Com acelerômetro sempre ligado e **giroscópio só depois do toque duplo**, o gasto vira desprezível.
- O problema real não é acertar o gesto, é o **falso alarme** (andar, olhar para o lado). Solução: o aceno/balanço só vale **logo depois** que a VAMIA fez uma pergunta, ou após o toque duplo. Assim o falso alarme cai perto de zero.

### 3.7 Anel feito em casa
- ESP32-C3 SuperMini (~R$ 35) + MPU-6050 (R$ 22–48) + bateria pequena (~R$ 15) ≈ **R$ 75**. Mas fica grande: "anel gordo" ou presilha de dedo.
- Com ~15 mA de média e bateria de 100 mAh: **~6–7 horas**.
- Mais elegante depois: placa com IMU embutido e tamanho de unha (ex.: XIAO nRF52840 Sense, IMU e microfone na placa; ~US$ 16 + frete + impostos ≈ R$ 150).
- Acerto esperado treinando com sua mão, 4–6 gestos (girar, deslizar, "peteleco", toque): **90–98%**.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

1. **AGORA (R$ 0) — Gestos de cabeça + toque duplo nos óculos.** Toque duplo na haste = "acordar VAMIA" ou "abrir HUD". Aceno = sim. Balanço = não. Inclinar a cabeça = próxima tela. Usa o IMU que já está no projeto, com DTW (sem rede neural, 100% seu). *Ganho:* responder a VAMIA sem falar e sem tirar a mão do bolso; funciona em barulho, onde o reconhecimento de voz (18% de erro) falha. É o **gesto mais útil para os óculos**.
2. **AGORA (R$ 0–30) — Caixa "holo" de mesa com folha única a 45°.** Caixa impressa em PETG preto com detalhes ciano e "VAMTECH" gravado; folha de acrílico/PET (capa de CD, porta-retrato ou sobra) a 45°; celular deitado embaixo com fundo preto mostrando o **corpo 3D da VAMIA**. Teste o celular nas duas posições (polarização, item 3.2). *Ganho:* o "efeito Stark" na mesa, bonito em vídeo, por quase nada. A pirâmide de 4 faces (molde 1/6/3,5 cm) é a versão rápida de 10 minutos.
3. **AGORA (R$ 0) — Controlar o holograma com a mão pela câmera da frente.** O celular deitado olha para cima: passe a mão acima da caixa. Comece com "arrastar" sem rede (diferença de quadros) para girar o corpo da VAMIA. Depois treine o **classificador próprio da Opção A** com 5 gestos: mão aberta (parar), punho (pegar), apontar, "joinha" (confirmar), pinça (zoom). *Ganho:* a mesa do Stark em miniatura; e a rede de gestos vira mais um "sentido" da VAMIA. Privacidade: processar só no celular, não gravar nada, não apontar para outras pessoas (LGPD).
4. **DEPOIS (R$ 0, mais esforço) — Opção B: pontos da mão próprios.** Treinar o marcador de 21 pontos com HaGRID v2 (sabendo da questão da destilação). Permite pinça precisa e criar gestos novos só gravando. *Ganho:* gestos mais finos e mais robustos a fundo bagunçado.
5. **DEPOIS (≈ R$ 75–150) — Anel IMU.** Para quando as mãos estiverem ocupadas ou longe da câmera: deslizar = mudar tela do HUD, girar = volume, peteleco = voltar. Conecta pelo Web Bluetooth como o óculos (o Chrome do Android aceita mais de um aparelho BLE). *Ganho:* controle discreto e rápido; mas é mais uma coisa para carregar e recarregar.
6. **DEPOIS (≈ R$ 640) — Ventilador holográfico 42 cm**, só se quiser vitrine/vídeos. Sempre com grade de proteção.

## 5) O que é ficção ou caro demais, e por quê

- **Holograma do Stark no ar puro, que se toca:** ficção. A luz não se espalha no ar vazio; precisa de algo para bater. As versões de laboratório (laser de plasma, armadilha óptica) desenham pontos minúsculos, devagar, com equipamento caríssimo. Laser de alta potência é **perigoso para os olhos**: não tente.
- **Holografia animada de verdade:** existe em laboratório, pequena e com pouco ângulo. Fora do orçamento.
- **Looking Glass Go (~R$ 2.800 importado):** é bonito e real, mas custa 28× o orçamento dos óculos e não faz nada que a caixa de Pepper + corpo 3D não mostre bem num vídeo.
- **Voxon VX2 (> R$ 70 mil com impostos):** produto profissional.
- **Toque ultrassônico no ar:** kit de US$ 2.500+, descontinuado. Versão caseira com 64 transdutores sai algumas centenas de reais e dá uma sensação muito fraca. O som de 40 kHz é forte no foco: **mantenha longe dos ouvidos, e cães e gatos ouvem essa faixa**. Não vale.
- **Radar de gestos:** nem o Google manteve no celular.
- **Câmera nos óculos para ver as mãos:** gasta bateria, esquenta, aumenta o óculos além de +2 cm e levanta questão de privacidade (gravar pessoas sem saber, LGPD). Fica para muito depois, se ficar.
- **Anel "de TikTok" pronto:** barato, mas o Web Bluetooth bloqueia teclado/mouse Bluetooth; não dá para integrar direito.
- **Tela volumétrica caseira grande (POV girando):** possível, mas peça girando rápido com eletrônica em cima exige balanceamento e proteção. Projeto de fim de semana divertido, não prioridade.

## 6) Fontes (URLs)

- MediaPipe Hand Landmarker (guia oficial, latência, dados de treino): https://ai.google.dev/mediapipe/solutions/vision/hand_landmarker
- MediaPipe Hands, artigo 2020: https://arxiv.org/abs/2006.10214
- Qualcomm AI Hub — MediaPipe Hand (parâmetros): https://aihub.qualcomm.com/mobile/models/mediapipe_hand
- Google, On-device Real-time Hand Gesture Recognition (2021): https://arxiv.org/abs/2111.00038
- Google, Custom Hand Gesture Recognition (2023): https://arxiv.org/abs/2309.10858
- HaGRID (repositório, licença, números v2): https://github.com/hukenovs/hagrid
- HaGRID, artigo: https://arxiv.org/abs/2206.08219
- FreiHAND (licença só pesquisa): https://github.com/lmb-freiburg/freihand
- InterHand2.6M: https://arxiv.org/abs/2008.09309
- Jester (Qualcomm): https://www.qualcomm.com/developer/software/jester-dataset
- Exemplo MLP sobre pontos da mão (Apache 2.0): https://github.com/Kazuhito00/hand-gesture-recognition-using-mediapipe
- CNN de ~42 mil parâmetros para gestos em microcontrolador: https://eudl.eu/pdf/10.4108/eetinis.v11i3.5616
- Entrada 64×64 vs 32×32 vs 16×16: https://arxiv.org/abs/1608.04080
- Li & Hu 2024, gestos de cabeça com IMU nos óculos: https://doi.org/10.3390/jimaging10050123
- ST, gestos de cabeça com sensores de baixo consumo: https://st.com/content/st_com/en/st-edge-ai-suite/case-studies/recognize-head-gestures-in-wearable-devices-with-ultra-low-power-sensors.html
- ST DT0101, toque simples/duplo em acelerômetros: https://www.st.com/resource/en/design_tip/dt0101-setting-up-singletap-and-doubletap-recognition-with-sts-mems-accelerometers-stmicroelectronics.pdf
- Patente Meta, gestos de cabeça por IMU: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11983329
- DualRing: https://pi.cs.tsinghua.edu.cn/wp-content/uploads/2021/10/DualRing.pdf
- Ring-a-Pose: https://arxiv.org/html/2404.12980v1
- Google Soli no Pixel 4: https://research.google/blog/soli-radar-based-perception-and-interaction-in-pixel-4/
- Pixel 5 sem Soli: https://www.tomsguide.com/news/google-pixel-5-drops-soli-chip-and-motion-sense-but-the-tech-will-return
- Web Bluetooth bloqueia HID: https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2017Jan/0056.html
- Fantasma de Pepper (U. Arizona): https://wp.optics.arizona.edu/oscoutreach/peppers-ghost/
- Molde Ontario Science Centre: https://www.ontariosciencecentre.ca/media/1900/peppersghostillusion.pdf
- Pirâmide DIY: https://www.instructables.com/DIY-Hologram-Pyramid-and-Peppers-Ghost
- Ventiladores holográficos (anúncios): https://www.newegg.com/p/0FC-065A-002Z1 e https://www.alibaba.com/product-introduction/Cheap-Price-42cm-LED-Display-3D_62455272011.html
- Telas POV com ESP32: https://www.digikey.com/en/maker/projects/pov-display-using-esp32/636f3bc930424c768583cdb242eb96c5 e https://www.hackster.io/news/build-your-own-3d-volumetric-display-for-under-50-9709a9b0a892
- Voxon VX2: https://voxon.co/product-page/voxon-vx2
- Smalley et al., Nature 2018 (armadilha óptica): https://www.doi.org/10.1038/NATURE25176
- Fairy Lights in Femtoseconds: https://arxiv.org/abs/1506.06668 e https://spectrum.ieee.org/femtosecond-lasers-create-3d-midair-plasma-displays-you-can-touch
- Looking Glass Go (preço e specs): https://looking-glass.helpscoutdocs.com/article/308-how-much-does-a-looking-glass-go-cost e https://lookingglassfactory.com/lkg-go
- Ultraleap STRATOS Explore (preço): https://www.robotshop.com/products/ultrahaptics-stratos-explore-development-kit
- Háptica no ar em aviação (40 kHz, alcance): https://arxiv.org/pdf/2001.01445
- Ultraino (arranjo aberto): https://research-information.bris.ac.uk/en/publications/ultraino-an-open-phased-array-system-for-narrowband-airborne-ultr/
- Remessa Conforme (Correios): https://www.correios.com.br/central-de-informacoes/boletim-aos-clientes/novas-regras-declaracoes-de-importacoes-de-remessas
- Dólar dez/2026: https://brasil61.com/n/dolar-fica-praticamente-estavel-e-fecha-a-r-5-77-em-dia-de-cautela-no-exterior-bras2617637.amp
- Preços MPU-6050 / ESP32-C3 (Mercado Livre): https://lista.mercadolivre.com.br/mpu
- Acrílico 2 mm (Magalu): https://m.magazineluiza.com.br/busca/placa+de+acrilico
- Anéis Bluetooth "TikTok" (preços): https://www.walmart.com/ip/1956523733 e https://www.fruugo.pt/anel-remoto-sem-fio-bluetooth-para-selfies-e-tiktok/p-342764081

**Notas de método:** vários sites (arxiv, mdpi, Google Developers, Hugging Face) estavam bloqueados para leitura direta nesta máquina; os números deles vieram de buscas e resumos. Os valores de consumo do MPU-6050 são do datasheet como lembrado, não relidos agora. As estimativas de acerto da rede própria são minhas, baseadas nos estudos citados; só medindo com a sua mão dá para ter o número real.
