# 09 — "Escanear" o ambiente estilo Stark, com sensores reais e baratos

> Pesquisa para o VAMTECH (óculos) e a VAMIA (assistente no celular). Feita em 23/12/2026.
> Preços vistos em buscas em dez/2026. Preço de marketplace muda toda semana: confira antes de comprar.
> Câmbio usado: US$ 1 ≈ R$ 5,75 (fechamento de 15/12/2026).

---

## 1) Resumo em 5 linhas

1. O celular já é um "scanner" grátis: microfone (barulho), bússola, movimento, GPS, câmera e, em muitos Android, profundidade 3D pela câmera (WebXR). O navegador **não** dá acesso ao barômetro, e luz ambiente e magnetômetro bruto só funcionam com opção experimental ligada.
2. O melhor sensor por real é o combo **AHT20 + BMP280** (R$ 15–27): temperatura, umidade e pressão. Com ele a VAMIA diz "ar abafado", "você subiu um andar", "pressão caindo".
3. Para o óculos, os mais úteis são o **sensor de distância a laser** (VL53L0X por R$ 20–36, ou VL53L1X por R$ 90–135) e o sensor de **UV + luz LTR390** (cerca de R$ 45–75). Juntos eles fazem "obstáculo à frente" e "UV muito alto".
4. O sensor de **CO2 de verdade** (SCD40/41, R$ 105–250) é ótimo para "abra a janela", mas **não pode ficar no óculos**, porque ele mediria o seu próprio bafo. Ele vai num módulo de bolso.
5. Visão térmica (MLX90640, R$ 300–530), espectrômetro e sensor de fumaça são legais, mas caros ou pouco úteis no dia a dia. Ver através de parede, analisar a química das coisas de longe e "escanear pessoas" é ficção, ou então é proibido por privacidade.

---

## 2) O que existe de verdade (com números)

### 2.1 O que o celular já tem, e o que o navegador (PWA) consegue ler

| Sensor do celular | O PWA lê? | Exemplo de frase da VAMIA | Precisão real |
|---|---|---|---|
| Acelerômetro e giroscópio | **Sim** (DeviceMotion / Generic Sensor, só em HTTPS) | "Parece que você caiu. Quer ligar para alguém?" | Boa para quedas e passos |
| Bússola (orientação absoluta) | **Sim**, pelo evento `deviceorientationabsolute` | "O norte fica à sua esquerda" | Erra uns 5–15° perto de metal (estimativa) |
| Magnetômetro bruto | Só com a opção experimental ligada (flag) no Chrome | — | — |
| Luz ambiente | Só com flag. Dá para estimar mais ou menos pela câmera | "Está escuro, liguei o brilho do HUD" | Pela câmera é só aproximado |
| Barômetro | **Não.** Nenhuma API da web lê o barômetro | — | — |
| Microfone | **Sim** (getUserMedia + Web Audio) | "Barulho de 90 dB, proteja o ouvido" | Sem calibrar erra vários dB; calibrado, fica perto de ±2 dB |
| Câmera | **Sim** (getUserMedia) | "Tem um QR code aqui", "a luz está amarelada" | Depende da IA própria |
| Profundidade 3D (WebXR depth) | **Sim**, no Chrome Android com ARCore, em celulares compatíveis | "Parede a 1,5 m" | Imagem pequena (o Chrome começou com 240×180). Funciona sem sensor ToF: calcula a profundidade pelo movimento |
| GPS | **Sim** | "Você está a 300 m de casa" | 3–10 m ao ar livre |

Observações importantes:
- O **ARCore Depth não precisa de sensor ToF**. Ele calcula a profundidade movendo a câmera. Se o celular tiver ToF, o resultado melhora. A cobertura típica vai de 20 a 30 m. Só os modelos da lista do Google funcionam.
- Celular com ToF ou LiDAR de verdade é raro e caro no Android. Comprar um celular só por isso **não vale a pena**.
- Os apps de decibelímetro no celular variam muito. No estudo da NIOSH (órgão de saúde do trabalho dos EUA), só 3 apps de iPhone ficaram dentro de ±2 dB(A). No Android, os apps eram fracos e o mesmo app dava valores diferentes em cada aparelho. Com microfone externo calibrado, a precisão melhora muito.

### 2.2 Sensores extras (para o óculos ou para um módulo de bolso)

| Sensor | O que mede | Preço no Brasil | Consumo | Tamanho | Precisão |
|---|---|---|---|---|---|
| **VL53L0X** | Distância a laser, até ~2 m | R$ 19–36 (Mercado Livre, Magalu) | ~20 mA medindo | placa ~25×13 mm | Boa dentro de casa; fraco no sol |
| **VL53L1X** | Distância a laser, 4 cm até 4 m | R$ 89,90 (Saravati, sem estoque), R$ 124,50 (PonoShop), R$ 131–135 (ML) | 16–18 mA medindo; 5 µA dormindo | chip 4,9×2,5×1,6 mm; placa ~13×18 mm | No escuro chega a 3,6 m no modo longo. **No sol forte, só 73 cm** no modo longo e 135 cm no modo curto |
| **VL53L5CX** | Distância em 8×8 pontos (um "mini mapa") | chip ~US$ 13,51 na DigiKey; módulo pronto custa mais | ~11 mW (8×8 a 15 Hz) | pequeno | Até ~3,5–4 m, campo de 45°×45° |
| **AHT20 + BMP280** | Temperatura, umidade, pressão | R$ 15,55 (Magalu); R$ 26–27 (ML) | menos de 1 mA (estimativa) | ~15×12 mm | Pressão relativa ±0,12 hPa (≈ ±1 m de altura) |
| **LTR390** | Índice UV + luz (lux) | ~US$ 9,99 lá fora → **~R$ 70** com ICMS (não achei loja BR) | chip: 100 µA (placa ~2,7 mA) | ~20×20 mm | Bom para "baixo/alto/extremo", não para laboratório |
| GUVA-S12SD | UV (analógico) | US$ 6,50 → ~R$ 45 | baixo | pequeno | Mais grosseiro que o LTR390 |
| **ENS160 + AHT21** | Gases voláteis (VOC), "eCO2" estimado, temp/umidade | R$ 47–54 (ML) | maior (tem aquecedor interno) | ~15×20 mm | O "eCO2" **não é CO2 de verdade**: é um valor calculado a partir dos VOCs |
| **SCD41 / SCD40** | **CO2 real** (fotoacústico), temp/umidade | SCD41 importado R$ 105–135 (ML); HiLetgo R$ 204,99 (Amazon BR); SCD40 nacional R$ 227–250 | 15 mA normal; **3,2 mA** em baixo consumo (1 leitura a cada 30 s) | sensor 10×10×6,5 mm | ±(50 ppm + 5%) entre 400 e 2000 ppm |
| **PMS5003** | Poeira e fumaça (PM2.5/PM10) | ~US$ 20,79 lá fora → ~R$ 150 (estimativa) | **100 mA** (tem ventoinha) | **50×38×21 mm** | Bom para tendência; não é aparelho oficial |
| **MLX90640** | Imagem térmica 32×24 pixels | Waveshare R$ 498–529 (ML); versões importadas mais baratas, de R$ 250 a 350 (estimativa) | menos de 23 mA | ~ moeda | ±1 a 2 °C; campo de 55°×35° ou 110°×75° |
| AMG8833 | Imagem térmica 8×8 pixels | não achei no Brasil; US$ 44,95 (Adafruit) | 4,5 mA | pequeno | ±2,5 °C; vê pessoas até ~7 m |
| **AS7341** | Cor da luz em 11 canais ("mini espectrômetro") | US$ 10–19 → ~R$ 70–135 | baixo | ~20×20 mm | Bom para cor e piscadas da luz; **não** identifica química |

**Imposto de importação (dez/2026):** em compras de até US$ 50 em sites do programa Remessa Conforme, o imposto federal foi zerado (MP 1.357/2026 e Lei 15.502/2026). O ICMS continua, de 17% a 20%. Na prática, o preço sobe de 20% a 25%. Acima de US$ 50, o imposto é de 60%, com desconto de US$ 30. Em site fora do programa, paga 60% sempre.

**Segurança do laser:** os sensores VL53 da ST são laser **Classe 1** (seguro para os olhos), segundo a ST. Mesmo assim, nunca troque por um laser mais forte.

---

## 3) Cálculos

### 3.1 Bateria do óculos (401730, cerca de 200 mAh)
Não sei ainda o consumo real da v0.4. Vou **supor** 30 mA em média (ESP32-C6 com Bluetooth + OLED).
- Sem sensor extra: 200 ÷ 30 = **6,7 h**.
- VL53L1X ligado direto (+17 mA): 200 ÷ 47 = **4,3 h**. Perde mais de 2 horas.
- VL53L1X medindo 33 ms a cada 100 ms (ciclo de 33%): 17 × 0,33 ≈ +5,6 mA → 200 ÷ 35,6 = **5,6 h**.
- VL53L1X só quando você anda (o IMU percebe o passo) e 5 vezes por segundo: cerca de +3 mA → **6,1 h**.
- LTR390, uma leitura por minuto: quase zero → continua em **6,7 h**.
- **Conclusão:** no óculos, só entram sensores que dormem a maior parte do tempo.

### 3.2 Detectar degrau com laser apontado para baixo
- Altura dos olhos: h = 1,60 m. Laser inclinado θ = 45° para baixo.
- Distância até o chão: r = h ÷ sen θ = 1,60 ÷ 0,707 = **2,26 m**. O ponto no chão fica a h ÷ tan θ = **1,60 m** à frente.
- Um degrau para baixo de 17 cm (altura comum de degrau) aumenta a leitura em Δr = 0,17 ÷ 0,707 = **+24 cm**. Isso é fácil de ver.
- Problema 1, a cabeça mexe: se o IMU errar 2° de inclinação, a leitura esperada muda h·cos θ ÷ sen²θ × 0,035 rad = 1,6 × 0,707 ÷ 0,5 × 0,035 ≈ **8 cm**. Ainda fica abaixo dos 24 cm, então funciona **se** a VAMIA corrigir a leitura com o IMU.
- Problema 2, o sol: 2,26 m é mais do que o VL53L1X alcança no sol forte (73–135 cm). Na rua, ao meio-dia, **vai falhar**. Dentro de casa ou à noite, funciona.
- Problema 3, o "spot" é largo: com campo de 27°, o laser cobre um círculo de 2 × 2,26 × tan(13,5°) ≈ **1,08 m** no chão, e a borda do degrau fica "borrada". Reduzindo o campo para 15°, o círculo cai para **0,6 m**.
- Tempo de aviso: andando a 1,4 m/s, 1,6 m à frente dá **1,1 s**. Isso é perto do tempo de reação de uma pessoa. Serve como **ajuda**, não como garantia.

### 3.3 Quarto fechado: em quanto tempo o ar fica abafado?
- Uma pessoa parada solta cerca de 0,0052 L de CO2 por segundo (valor usado em normas de ventilação).
- Em 1 hora: 0,0052 × 3600 ≈ 18,7 L = 0,0187 m³.
- Quarto de 3 × 3 × 2,5 m = 22,5 m³. Subida por hora: 0,0187 ÷ 22,5 = 0,00083 = **~830 ppm por hora**.
- Começando em 450 ppm (ar de fora), passa de 1000 ppm em **~40 minutos** com a porta e a janela bem fechadas (sem contar frestas).
- Referência brasileira: a antiga RE 9/2003 da Anvisa dizia ≤ 1000 ppm. A norma ABNT NBR 17037:2023 usa "até 700 ppm acima do ar de fora".
- **Por que não no óculos:** o ar que você solta tem cerca de 40.000 ppm de CO2 (valor comum de fisiologia). Um sensor perto do nariz leria o seu bafo, e não o quarto.

### 3.4 Pressão e andares (BMP280)
- Perto do nível do mar, 1 hPa ≈ 8,3 m de altura. Um andar de 3 m ≈ **0,36 hPa**.
- O BMP280 tem erro relativo de ±0,12 hPa ≈ ±1 m. Então dá para dizer "você subiu um andar", mas **não** "você está no 5º andar" (essa medida absoluta erra mais de um andar entre aparelhos).
- O ar-condicionado e o vento mexem na leitura, então é preciso tirar uma média de alguns segundos.

### 3.5 Visão térmica: tamanho do pixel
- MLX90640 de 55°: 55° ÷ 32 = 1,72° por pixel. A 1 m, cada pixel cobre ~3 cm. A 3 m, cobre ~9 cm.
- AMG8833: 60° ÷ 8 = 7,5° por pixel. A 1 m, cada pixel cobre **~13 cm**.
- Pixel misturado (conta aproximada, linear): uma panela a 100 °C ocupando metade de um pixel, com fundo a 25 °C, aparece como ~62 °C. O sensor de 8×8 **subestima** coisas pequenas.
- Dados pelo Bluetooth: 768 pixels × 2 bytes = 1.536 bytes por quadro. A 4 quadros/s, dá ~6 kB/s, o que o Bluetooth aguenta. Mesmo assim, é melhor o ESP32 mandar só um resumo ("ponto mais quente: 78 °C").

### 3.6 Barulho (lei brasileira NR-15)
- Limite: 85 dB(A) por 8 h. A cada +5 dB, o tempo cai pela metade: 90 dB → 4 h, 95 dB → 2 h, 100 dB → 1 h.
- Se o microfone do celular errar ±5 dB, um "90" pode ser 85 ou 95, e o tempo seguro muda 4 vezes. Por isso a VAMIA deve **calibrar** o microfone uma vez com um decibelímetro emprestado, ou falar só em faixas ("alto", "muito alto").

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis ou até R$ 100)

1. **"Sentidos do celular" na VAMIA, grátis.** Ganho: alto.
   - Medidor de barulho com aviso NR-15 ("barulho muito alto há 30 min").
   - Bússola falada ("norte à esquerda").
   - Detector de queda ligado ao SOS que já existe.
   - Profundidade WebXR, se o celular estiver na lista do ARCore: "parede/objeto a 1,2 m" com a câmera apontada.
   - Tudo roda no aparelho, sem servidor, como a regra da VAMIA pede.
2. **AHT20 + BMP280 (R$ 15–27).** Ganho: alto por real.
   - "Ar úmido e quente, sensação abafada."
   - "Pressão caiu 3 hPa em 3 horas, pode chover." É uma regra antiga e falha às vezes, então a VAMIA deve dizer "pode".
   - "Você subiu um andar."
   - Pode ficar na ponta da haste. O calor da cabeça atrapalha a temperatura (+2 a 5 °C, estimativa), mas não atrapalha a pressão. Para temperatura confiável, use o celular ou o módulo de bolso.
3. **Sensor de distância no centro da ponte do óculos (fica simétrico).** Ganho: médio/alto.
   - Para começar e testar: VL53L0X (R$ 20–36). Para valer: VL53L1X (R$ 90–135) no modo curto, que funciona até no sol a ~1,3 m.
   - Frases: "cuidado, obstáculo a 1 metro", "degrau à frente" (só dentro de casa ou à noite, com correção do IMU).
   - Ligar só quando o IMU perceber que você está andando.
   - **Não é** um aparelho de segurança. Não substitui olhar o chão.
4. **LTR390, UV + luz (~R$ 70 importado).** Ganho: médio. No Brasil o UV passa de 11 (extremo) no verão.
   - "UV 9, muito alto. Passe protetor e use boné."
   - "Está escuro, liguei o brilho do HUD." Isso também resolve a falta do sensor de luz no navegador.
   - Precisa de uma janelinha que deixe passar UV. Plástico comum e PETG bloqueiam parte do UV, então deixe um furo com tampa fina ou um pedaço de quartzo/PTFE (teste antes).

Os itens 2 + 3 (com L0X) + 4 somam cerca de R$ 105–135. Isso passa um pouco do orçamento. Se o dinheiro for só para o óculos, escolha **2 + 3 (L0X)** agora, por cerca de R$ 40–60.

### DEPOIS (upgrade barato)

5. **Módulo de bolso / chaveiro** (ESP32-C3 pequeno + bateria + sensores, falando Bluetooth com o PWA; o Web Bluetooth aceita mais de um aparelho). O custo da placa e da bateria eu **não verifiquei**; fica perto de R$ 40–70 (estimativa). Ele recebe:
   - **SCD41 (R$ 105–135 importado):** "CO2 em 1200 ppm, abra a janela." É o "ar abafado" de verdade, com erro de ±(50 ppm + 5%).
   - **ENS160 (R$ 47–54):** "cheiro forte de solvente ou fumaça na cozinha". Não confie no "eCO2" dele.
6. **VL53L5CX (8×8 pontos)** no lugar do L1X. O "mini mapa" vê a borda do degrau muito melhor do que um ponto só. Ganho alto para degraus, mas o preço do módulo no Brasil ainda precisa ser conferido.
7. **MLX90640 (R$ 250–530)**, como acessório que encaixa no óculos ou no módulo de bolso. É o item mais "Stark":
   - "Panela ainda quente, 80 °C."
   - "Tomada aquecendo, 55 °C, desligue o aparelho."
   - "Vazamento de ar frio na janela."
   - Use só para **objetos**.
8. **PMS5003 (~R$ 150, 100 mA, 5 cm)**, só no bolso ou em casa. É útil em época de queimadas: "fumaça no ar, PM2.5 alto". A OMS recomenda até 15 µg/m³ na média de 24 h.

### Privacidade (obrigatório em todos)
- A câmera, o laser e o sensor térmico também "veem" pessoas. A regra da VAMIA: processar no aparelho, **não guardar** imagens, **não identificar** ninguém e **não medir a temperatura de outras pessoas** ("scanner de febre" de estranhos é dado de saúde, e a LGPD, Lei 13.709/2018, trata isso como dado sensível).
- Nada de gravar escondido. Se a câmera estiver ligada, mostre um LED visível.
- Sensor de presença por radar (como o LD2410) só no seu próprio quarto, para você mesmo.

---

## 5) O que é ficção ou caro demais, e por quê

- **"Escanear o prédio inteiro em 3D na hora" (Jarvis):** um LiDAR de verdade, como o do iPhone Pro, está num celular de milhares de reais. O que é barato é o ARCore pela câmera (grátis, só alguns metros, celular compatível) ou o VL53L5CX (8×8 pontos). Um mapa da casa dá para montar devagar; um mapa instantâneo do prédio, não.
- **Ver através de parede:** precisa de radar ou de pesquisas com sinais de Wi-Fi. Além de difícil, isso serve para ver **pessoas**, o que é vigilância. Fora do projeto.
- **Visão térmica através de parede ou vidro:** é impossível. O infravermelho térmico não passa pelo vidro comum, e o sensor vê só a superfície.
- **Saber a química das coisas de longe ("isso é veneno", "a comida estragou"):** o AS7341 só mede a cor da luz em 11 faixas. Análise química de verdade (Raman, NIR) exige laser forte, laboratório e muito dinheiro. Um laser forte perto do rosto é perigoso. **Não vale.**
- **Identificar pessoas pelo rosto, rastrear alguém, "scan" de estranhos:** é proibido aqui pela ética e pela LGPD. Não faz parte do VAMTECH.
- **Detector de metal ou de fios na parede pelo magnetômetro do celular:** só sente metal grande e de ferro a poucos centímetros, e o navegador nem lê o magnetômetro bruto sem flag. É brinquedo, não ferramenta.
- **Sensor de CO2 no óculos:** é fisicamente errado, porque mede o seu bafo (cálculo 3.3).
- **Sensor de poeira no óculos:** 5 cm, ventoinha e 100 mA. Acabaria com a bateria de 200 mAh em menos de 2 horas.
- **AMG8833:** custa quase o mesmo que um MLX90640 importado e tem 12 vezes menos pixels. Não compensa.
- **Comprar celular com ToF:** o ganho é pequeno, porque o ARCore já estima profundidade sem ToF.

### Tabela final: utilidade por real

| Posição | Item | Custo | Ganho | Onde fica |
|---|---|---|---|---|
| 1 | Sensores do celular no PWA | R$ 0 | Alto | Celular |
| 2 | AHT20 + BMP280 | R$ 15–27 | Alto | Haste ou bolso |
| 3 | VL53L0X → VL53L1X | R$ 20–135 | Médio/alto | Ponte do óculos |
| 4 | LTR390 (UV + luz) | ~R$ 70 | Médio | Frente do óculos |
| 5 | SCD41 (CO2 real) | R$ 105–135 + módulo | Médio/alto | Bolso |
| 6 | ENS160 (VOC) | R$ 47–54 | Baixo/médio | Bolso |
| 7 | VL53L5CX | a conferir | Alto para degrau | Óculos |
| 8 | MLX90640 | R$ 250–530 | Médio ("uau") | Acessório |
| 9 | PMS5003 | ~R$ 150 | Baixo/médio (queimadas) | Casa ou bolso |
| ✗ | AMG8833, AS7341, celular com ToF | — | Baixo | — |

---

## 6) Fontes (URLs)

**Navegador e celular**
- Generic Sensor API (Chrome): https://developer.chrome.com/docs/capabilities/web-apis/generic-sensor
- Mudança de orientação / `deviceorientationabsolute`: https://developer.chrome.com/blog/device-orientation-changes
- WebXR Depth Sensing (W3C): https://www.w3.org/TR/webxr-depth-sensing-1/
- Revisão W3C TAG (Chrome, 240×180): https://tag-github-bot.w3.org/review/550
- ARCore e WebXR: https://developers.google.com/ar/develop/webxr/arcore-comparison
- ARCore Depth (funciona sem ToF): https://developers.google.com/ar/develop/java/depth/developer-guide
- ARCore, alcance da profundidade: https://developers.google.com/ar/develop/depth/changes
- Lista de aparelhos ARCore: https://developers.google.com/ar/devices
- Precisão de apps de som (NIOSH): https://www.cdc.gov/niosh/bulletin/2014/sound-app.html e https://pmc.ncbi.nlm.nih.gov/articles/PMC4545478
- Barômetro e andares: https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/hotmobile14b.pdf e https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4431287/

**Datasheets e sensores**
- VL53L1X (ST): https://www.st.com/en/imaging-and-photonics-solutions/vl53l1x.html
- VL53L1X, alcances no sol e no escuro: https://wolles-elektronikkiste.de/en?p=9399
- VL53L1X, consumo (Pololu/Core): https://core-electronics.com.au/vl53l1x-time-of-flight-distance-sensor-carrier-with-voltage-regulator-400cm-max.html
- VL53L5CX (ST): https://www.st.com/en/imaging-and-photonics-solutions/vl53l5cx.html e https://www.st.com/resource/ja/flyer/vl53l5cx_flyer.pdf
- SCD4x (Sensirion): https://sensirion.com/resource/datasheet/scd40/scd41 e https://cdn.sparkfun.com/assets/9/7/5/7/0/Sensirion_SCD4x_Datasheet.pdf
- MLX90640 (Melexis): https://www.melexis.com/mlx90640 e https://media.melexis.com/-/media/files/documents/datasheets/MLX90640-datasheet-melexis.pdf
- AMG8833: https://learn.adafruit.com/adafruit-amg8833-8x8-thermal-camera-sensor e https://www.sparkfun.com/products/14607
- AS7341: https://ams-osram.com/products/sensor-solutions/ambient-light-color-spectral-proximity-sensors/ams-as7341-11-channel-spectral-color-sensor
- LTR390: https://www.mouser.com/datasheet/2/239/LTR-390UV_Final_%20DS_V1%201-1145336.pdf e https://wiki.dfrobot.com/SKU_SEN0540_Gravity_LTR390_UV_Sensor
- PMS5003: https://www.digikey.jp/htmldatasheets/production/2903006/0/0/1/pms5003-series-manual.html
- ENS160: https://www.sparkfun.com/sparkfun-indoor-air-quality-sensor-ens160-qwiic.html
- Óculos com VL53L1X (pesquisa): https://zalozba.upr.si/ISBN/978-961-7055-83-2/files/basic-html/page32.html ; GuideTouch: https://arxiv.org/html/2601.13813

**Preços no Brasil (dez/2026)**
- VL53L1X: https://ponoshop.com.br/product/sensor-de-distancia-laser-vl53l1x-lidar-tof-i2c-4m-400cm/ ; https://www.saravati.com.br/modulo-de-sensor-de-distancia-laser-4m-vl53lxx-vl53l1x.html ; https://produto.mercadolivre.com.br/MLB-1940486293-modulo-de-sensor-de-distncia-laser-4m-vl53lxx-vl53l1x-_JM ; https://www.usinainfo.com.br/sensores-de-proximidade-e-distancia/sensor-de-distancia-a-laser-vl53l1x-de-alta-precisao-4-a-400cm-8677.html
- VL53L0X: https://www.magazineluiza.com.br/busca/vl53l0x
- AHT20+BMP280: https://lista.mercadolivre.com.br/aht20 ; https://www.magazineluiza.com.br/busca/bmp280/
- ENS160+AHT21: https://lista.mercadolivre.com.br/aht21
- SCD40/41: https://lista.mercadolivre.com.br/sensor-co2 ; https://www.amazon.com.br/HiLetgo-temperatura-comunica%C3%A7%C3%A3o-monitoramento-qualidade/dp/B0CDWXWCS5 ; https://www.usinainfo.com.br/sensor-de-gas/sensor-de-co2-scd41-i2c-400-a-5000ppm-com-temperatura-e-umidade-9239.html
- MLX90640: https://produto.mercadolivre.com.br/MLB-3844365587-cmera-de-imagem-termica-waveshare-mlx90640-ir-array-32x24-p-_JM ; https://lista.mercadolivre.com.br/mlx90640
- Preços fora do Brasil (para converter): LTR390 https://www.waveshare.com/product/uv-sensor-c.htm ; GUVA https://www.adafruit.com/products/1918 ; AS7341 https://www.adafruit.com/product/4698 ; AMG8833 https://www.adafruit.com/product/3538 ; PMS5003 https://www.walmart.com/ip/17500656285

**Normas, saúde, impostos e câmbio**
- CO2: Anvisa RE 9/2003 https://www.normasbrasil.com.br/norma/resolucao-9-2003_99493.html ; NBR 17037 (COVISA-SP) https://cvs.saude.sp.gov.br/up/Andre%20Castilho%20COVISA-SP.pdf
- PM2.5, OMS 2021: https://www.who.int/teams/environment-climate-change-and-health/air-quality-and-health/health-impacts/types-of-pollutants
- Índice UV, OMS: https://www.who.int/publications/i/item/9241590076
- Imposto (Remessa Conforme 2026): https://www.infomoney.com.br/minhas-financas/fim-da-taxa-das-blusinhas-veja-o-que-muda-nas-compras-internacionais/ ; https://forbes.com.br/forbes-money/2026/09/taxa-das-blusinhas-veja-como-ficam-as-compras-internacionais/
- Dólar em dez/2026: https://brasil61.com/n/dolar-fica-praticamente-estavel-e-fecha-a-r-5-77-em-dia-de-cautela-no-exterior-bras2617637.amp

> Limites desta pesquisa: as páginas das lojas e os sites developer.chrome.com e developer.mozilla.org não abriram direto daqui. Os preços e o estado das APIs vieram de resultados de busca, então confira no navegador antes de comprar ou programar. Os números marcados como "estimativa" não foram verificados numa fonte.
