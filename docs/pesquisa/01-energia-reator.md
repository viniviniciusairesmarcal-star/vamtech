# 01 — Energia: o "reator arc" do Tony Stark e a bateria real do VAMTECH

Pesquisa feita em 23/12/2026. Preços em R$ são estimativas de lojas online; confira antes de comprar.

---

## 1) Resumo em 5 linhas

1. O reator arc do filme gera 3 gigawatts. Isso é mais que duas usinas Angra 2 dentro do peito. Não existe, e a física diz que, se existisse, o calor cozinharia a pessoa.
2. "Pilhas atômicas" de verdade existem, mas dão só micro-watts (100 vezes menos do que o óculos precisa), custam milhares de dólares e, no Brasil, material radioativo só com licença da CNEN. Não é caminho para nós.
3. O óculos VAMTECH gasta entre 4 e 30 mA. A diferença é quase toda de programação. Com o código "dormindo" bem, a bateria de 200 mAh passa de cerca de 6 h para cerca de 30–40 h. Custo: R$ 0.
4. O melhor upgrade barato: uma segunda bateria igual na outra haste (fica simétrico e dobra o tempo) e, depois, um estojo-carregador com power bank.
5. Para "nunca morrer" de verdade: trocar a placa por uma de chip Nordic (nRF52840 ou nRF54L15) e pôr células solares nas hastes. Aí 1 a 3 horas de luz do dia ao ar livre cobrem o dia todo. Dentro de casa, o solar quase não ajuda.

---

## 2) O que existe de verdade (com números)

### 2.1 O reator arc (ficção)
- No filme Homem de Ferro (2008), Tony diz que o reator gera "3 gigajoules por segundo", ou seja, **3 GW** (fontes: transcrição em wiki de fãs; Yanko Design).
- Um texto do laboratório de Los Alamos (LANL) lembra que essa potência, no mundo real, precisaria de um reator do tamanho de um prédio.

### 2.2 Baterias de lítio (o que usamos)
- Bateria de celular/vestível: cerca de **150–270 Wh/kg** (fontes comerciais citam 100–180 Wh/kg nas células comuns e até ~250 nas melhores).
- A nossa 401730 (4 × 17 × 30 mm): 200 mAh × 3,7 V = **0,74 Wh**. Dá cerca de **360 Wh por litro** (cálculo na seção 3).
- Comparação real: os óculos Ray-Ban Meta usam uma bateria de **160 mAh (1ª geração) e 210 mAh (2ª geração)**, e o modelo com tela usa 248 mAh (blog de engenharia da Meta, 2026). Ou seja, até a Meta vive com baterias do mesmo tamanho que a nossa. Eles usam estojo-carregador para durar o dia.

### 2.3 Supercapacitores
- Guardam só **3–10 Wh/kg**, umas **25 a 50 vezes menos** que o lítio.
- Vantagem: carregam em segundos e aguentam milhões de ciclos. Servem como "pulmão" pequeno, não como bateria principal.

### 2.4 Pilha a combustível (metanol)
- O metanol tem muita energia (~6.000 Wh/kg teóricos), mas a pilha só aproveita **20–30%** e precisa de bomba, tanque e ar.
- A Toshiba lançou a "Dynario" em 2009: só 3.000 unidades no Japão, tanque de 14 ml. Não pegou.
- Perto do rosto é má ideia: solta calor, vapor e CO₂, e metanol é tóxico e inflamável.

### 2.5 Pilhas "nucleares" betavoltaicas (as "atômicas" de verdade)
- **Betavolt BV100** (China): 15 × 15 × 5 mm, **100 micro-watts** a 3 V, promete 50 anos. Estava em fase piloto; sem preço público.
- **City Labs P100** (EUA): **50–350 nano-ampères** (menos de 1 micro-watt). Preço na casa dos **milhares de dólares**. O modelo maior (P200) ainda está em desenvolvimento.
- Limite da física: a radiação "beta" carrega pouquíssima energia por segundo. A potência por área é **pelo menos 1.000 vezes menor que uma célula solar** sob o sol (artigo de 2023, Micromachines; Physics Today 2012).
- Servem para coisas que gastam quase nada por décadas: marca-passo antigo, sensor em lugar sem acesso, relógio interno.

### 2.6 RTG (gerador de "pilha atômica" das sondas espaciais)
- O MMRTG da NASA (rover Curiosity e Perseverance): cerca de **2.000 W de calor → 110 W de eletricidade**, eficiência ~6%, massa **~45 kg**.
- Usa plutônio-238, material controlado por governos, extremamente perigoso se inalado. Só agências espaciais usam.

### 2.7 Fusão nuclear (o que o reator arc "fingiria" ser)
- O NIF (EUA) conseguiu em dezembro de 2022 **3,15 MJ de fusão com 2,05 MJ de laser**. Mas o laser puxou **~300 MJ da tomada**. Saldo real: a fusão devolveu **~1%** do que a máquina gastou. Em 2025–2026 o NIF repetiu com até ~8,6 MJ, ainda muito longe de "dar lucro".
- O prédio do NIF tem o tamanho de vários campos de futebol. O ITER (França) só deve operar com combustível de fusão por volta de 2039, segundo o plano revisado de 2024 (data citada de memória, não conferida hoje).
- Não existe fusão compacta funcionando em lugar nenhum do mundo.

### 2.8 Colher energia do ambiente (números honestos)
| Fonte | Quanto dá (dado publicado) |
|---|---|
| Sol direto, célula de silício | ~15–20 mW por cm² (com o painel virado para o sol) |
| Luz de casa/escritório (500 lux, LED) | **~10 µW/cm²** (célula amorfa) — 1.000 a 2.000 vezes menos que o sol |
| Calor do corpo (termoelétrico) | **5–30 µW/cm²**, melhor na testa e andando; parado, ~5 |
| Movimento (cinético) no corpo | ~**1,1 joule por dia** num estudo de vestível (Magno et al., 2016) |
| Óculos que colhem energia de piscar (Northwestern, 2026) | alimentam sensores de **4,1 µW** — não uma tela |

### 2.9 O consumo das peças do VAMTECH
| Peça | Número | Fonte |
|---|---|---|
| ESP32-C6, rádio BLE transmitindo (0 dBm) | **130 mA** de pico | datasheet Espressif |
| ESP32-C6, rádio recebendo | **71–73 mA** de pico | datasheet Espressif |
| Placa XIAO C6 em "modem sleep" (CPU ligada) | ~30 mA | Qoitech / Seeed |
| XIAO C6 em light sleep | 3,1 mA (Seeed); 0,22 mA medido (Qoitech) | Qoitech |
| ESP32-C6 em light sleep com cristal de 32 kHz | ~34 µA (chip) | Espressif |
| XIAO C6 em deep sleep | **~15 µA** | Qoitech, fórum Arduino |
| Tela OLED 0,49" (64×32) | ~3–6 mA com metade dos pontos acesos; desligada ~10 µA | datasheet Winstar; testes com SSD1306 |
| IMU (ex.: LSM6DSO) | 0,55 mA modo completo; bem menos em modo econômico | ST |
| Placas com chip Nordic (BLE conectado, média) | **~0,1 mA** (nRF52840: 97 µA; nRF54L15: 120 µA) | medições no fórum Seeed |

O ponto mais importante: **o ESP32 é ótimo para Wi-Fi, mas gasta muito com Bluetooth**. Chips Nordic gastam de 20 a 40 vezes menos para manter o BLE conectado.

---

## 3) Cálculos

### 3.1 O reator arc em números
- 3 GW durante um dia: 3×10⁹ W × 86.400 s = 2,6×10¹⁴ J = **72 GWh por dia**.
- Comparação: Angra 2 gera ~1.350 MW. O reator do Tony = **~2,2 Angras 2**.
- Quanta bateria 401730 dá **1 segundo** do reator? Cada uma guarda 0,74 Wh × 3.600 = 2.664 J. Então 3×10⁹ ÷ 2.664 = **1,1 milhão de baterias por segundo**.
- Em peso: com lítio a 250 Wh/kg (900 kJ/kg), 1 segundo do reator = **3.300 kg de bateria**.
- Potência por volume (reator ~0,1 litro): 3×10¹⁰ W/L. Nossa bateria, descarregando rápido (2C ≈ 1,5 W em 2 cm³), dá ~725 W/L. **O reator seria 40 milhões de vezes mais "denso".**
- Mesmo com E = mc²: 3×10⁹ ÷ (3×10⁸)² = 33 micro-gramas de massa virando energia por segundo, **2,9 g por dia**, 100% convertidos. Isso não existe fora de antimatéria. Fusão real (deutério-trítio) converte só ~0,38% da massa, então seriam **~0,77 kg de combustível por dia**, sem perder nada.
- **O calor mata a ideia**: se o reator perdesse só 1% como calor, seriam 30 MW no peito. Isso é o calor de **4.000 chuveiros elétricos** (7,5 kW) ligados juntos. O corpo humano solta ~100 W.
- E o óculos precisa de ~15 mW. O reator teria **200 bilhões de vezes** mais do que precisamos.

### 3.2 Por que "pilha atômica" não serve no óculos
- Precisamos de ~15 mW (com código otimizado). Uma BV100 dá 0,1 mW. Seriam **150 pilhas**, ocupando ~170 cm³ (o volume de uma lata pequena de refrigerante). E não estão à venda.
- Um RTG para 15 mW elétricos, a 6% de eficiência, precisaria gerar 0,25 W de calor contínuo, com material que só governos têm. Fora de questão.

### 3.3 A bateria do VAMTECH
- 401730: 0,4 × 1,7 × 3,0 cm = **2,04 cm³**. 0,74 Wh ÷ 0,00204 L = **~363 Wh/L**.
- Uso real: a placa precisa de 3,3 V, e a bateria velha perde capacidade. Contamos **~170 mAh úteis** de 200.

### 3.4 Quanto tempo dura (170 mAh úteis)
| Cenário | Corrente média | Duração |
|---|---|---|
| A) "Ingênuo": ESP32 sempre acordado, tela sempre acesa, IMU sempre ligada | ~29,5 mA | **~5,8 h** |
| B) Uso pesado: rastreio da cabeça contínuo + tela forte | ~19,5 mA | ~8,7 h |
| C) ESP32 otimizado (light sleep automático), tela sempre acesa | ~5,6 mA | **~30 h** |
| D) ESP32 otimizado, tela acesa só 20% do tempo | ~4,1 mA | **~41 h** |
| E) Placa Nordic, tela sempre acesa | ~2,2 mA | ~76 h (3 dias) |
| F) Placa Nordic, tela 20% do tempo | ~0,74 mA | **~230 h (9,5 dias)** |
| Guardado (tudo em sono profundo) | ~0,03 mA | ~236 dias (na prática a bateria se descarrega sozinha antes) |

Contas do cenário D: ESP32 dormindo entre conversas BLE ≈ 3,5 mA + tela 2,5 mA × 20% = 0,5 mA + IMU econômica 0,1 mA + proteções 0,02 mA ≈ 4,1 mA. 170 ÷ 4,1 ≈ 41 h.

Atenção: os 3,5 mA do ESP32 são uma estimativa (light sleep com cristal principal ligado). Se a placa tiver cristal de 32 kHz e o BLE aceitar dormir com ele, pode cair para ~0,3 mA. Sem isso, pode ficar em 4 mA ou mais. **Só medindo com um medidor USB (R$ 20–40) se sabe o valor real.**

### 3.5 Energia por dia (16 h acordado)
- Cenário A: 29,5 mA × 3,7 V × 16 h = **~1.750 mWh/dia** (2,4 baterias por dia!).
- Cenário D: **~244 mWh/dia** (cabe em uma bateria).
- Cenário F: **~44 mWh/dia**.

### 3.6 Colheita de energia no óculos
Área útil: haste com ~10 mm de altura e ~50 mm livres de cada lado → **~10 cm²** no total.

- **Sol (ao ar livre)**: a haste fica de lado, então pega ~40 mW/cm² em média sob sol direto. Com célula de 15%: 40 × 0,15 × 10 = 60 mW; tirando perdas do circuito (80%) → **~48 mW**. Na sombra/nublado: **~12 mW**.
  - Cenário D (244 mWh/dia) precisaria de **~5 h de sol direto** por dia.
  - Cenário F (44 mWh/dia) precisaria de **~1 h de sol direto** ou **~3,7 h de sombra clara**. Aqui o "nunca morre" fica real.
- **Luz de dentro de casa** (300 lux na lateral): ~6 µW/cm² × 10 = **0,06 mW**. Em 16 h: ~1 mWh. Cobre **0,4%** do cenário D. Quase nada.
- **Calor do corpo**: a haste encosta na pele em ~2 cm², com pouca diferença de temperatura → **~0,01 mW**. Cobre ~0,05%. Não vale.
- **Movimento**: 1,1 J por dia = **0,3 mWh/dia**, medido no pulso (que mexe mais que a cabeça). Cobre ~0,1%. Não vale.

### 3.7 Carregamento
- A XIAO C6 carrega a ~100–120 mA. 200 mAh → **~2 h** para encher. Com duas baterias (400 mAh) → ~4 h.
- "Carga ultrarrápida" (15 min) exigiria ~4C (800 mA numa bateria de 200 mAh). Baterias pequenas comuns aguentam até ~1C. **Não forçar**: risco de esquentar e estufar perto da cabeça.
- Estojo com power bank de 1.000 mAh: 1.000 × ~80% de eficiência ÷ 200 = **~4 recargas completas**.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

Ganho medido em horas a mais por real gasto (cenário de partida: A, ~6 h).

### AGORA (≤ R$ 100 ou grátis)

**1. Programar o sono inteligente — R$ 0 — ganho: de ~6 h para ~30–40 h (×5 a ×7)**
- Ligar o gerenciamento de energia do ESP32 (frequência automática + light sleep automático). CPU a 80 MHz basta.
- Bluetooth: intervalo de conexão maior (100–500 ms) com "latência de escravo" (o óculos pode pular conversas quando não tem nada novo). Potência de transmissão baixa: o celular fica a menos de 1 m.
- O celular manda **texto curto**, não imagem. A placa desenha.
- Rádio acorda só quando chega mensagem ou quando aperta botão.

**2. Disciplina da tela — R$ 0 — ganho: +30% a +50% de tempo**
- A OLED gasta conforme o número de pontos acesos. Fundo preto, letras finas, poucos ícones.
- Apagar a tela 5–10 s depois de mostrar algo. Reacender por botão direito ou gesto de cabeça (IMU).
- Contraste mais baixo dentro de casa. No espelho parcial talvez precise de mais brilho: testar o mínimo que dá para ler.

**3. IMU esperta — R$ 0 (se a IMU for boa) — ganho: +5% a +15%, e protege a bateria guardada**
- Usar modo econômico com "acordar por movimento".
- Se a IMU ficar parada 2 minutos (óculos na mesa), ir para sono profundo (~0,03 mA). Mexeu, acorda.
- Preferir LSM6DSO/LSM6DS3 a MPU6050 (a MPU gasta vários mA).

**4. Segunda bateria 401730 na outra haste — ~R$ 25–45 — ganho: ×2 (≈ +30–40 h no cenário otimizado) → ~1 h por real**
- Combina com o pedido de visual simétrico e equilibra o peso nas orelhas.
- Ligar as duas **em paralelo só se forem iguais** (mesmo modelo, mesma carga na hora de ligar), cada uma com sua proteção. Se tiver dúvida, use uma bateria por lado com chave seletora.

**5. Medidor USB de corrente — ~R$ 20–40 — ganho: indireto, mas essencial**
- Sem medir, os números da seção 3.4 são chute educado. Medir mostra onde está o desperdício.

**6. Cabo USB-C magnético — ~R$ 10–20 — ganho: conforto e durabilidade**
- Evita forçar o conector da placa dentro da haste impressa em 3D.

**7. VAMIA cuidando da bateria — R$ 0**
- A placa manda o nível da bateria. A VAMIA avisa: "bateria em 20%, quer modo econômico?".
- "Modo econômico" automático: tela só por botão, rastreio de cabeça desligado.

### DEPOIS (upgrade barato)

**8. Estojo-carregador impresso em 3D com power bank — ~R$ 40–70 — ganho: ~4 recargas (dias de uso) → ~3 h por real**
- Igual ao que a Meta faz. Power bank pequeno de 1.000 mAh + pinos de contato (pogo) no estojo. Guardou, carregou.

**9. Trocar a placa por chip Nordic (XIAO nRF52840 ou XIAO nRF54L15) — ~US$ 10 lá fora; ~R$ 70–100 com frete e impostos — ganho: de ~41 h para ~230 h (×5,5) → ~1,5–2 h por real**
- É a troca que mais muda a vida da bateria. O Web Bluetooth do app funciona igual.
- Custo escondido: reescrever o código da placa (Arduino aceita as duas).
- Perde Wi-Fi, mas o projeto não usa Wi-Fi no óculos.
- Preço lançamento da XIAO nRF54L15: US$ 9,90 (Seeed).

**10. Células solares nas hastes + chip colhedor (tipo BQ25570) — ~R$ 40–80 — ganho: depende de sair na rua**
- Com ESP32 otimizado: 1 h de sol direto dá ~4–5 h a mais de uso.
- Com placa Nordic: ~1 h de sol direto (ou ~4 h de sombra clara) por dia cobre o dia inteiro. **Isso é o "nunca morre" possível de verdade.**
- Dentro de casa: quase zero. Não espere milagre.
- Células são escuras: combinam com o preto do VAMTECH.
- Cuidado: não carregar a bateria acima de 45 °C (óculos no painel do carro ao sol = perigo).

**11. Bateria extra no cordão (power bank atrás da cabeça) — ~R$ 20–40 — ganho: ×2 a ×4**
- Funciona, mas tem fio. Se fizer, usar conector magnético que solta fácil se o fio enganchar.

### Sobre compras de fora (impostos)
- Até US$ 50: as regras mudaram várias vezes. Em 2024–2025 havia 20% de imposto federal + ICMS de 17–20%. Algumas notícias recentes dizem que os 20% federais foram zerados, mas o **ICMS continua**. Acima de US$ 50: **60%** (com desconto de US$ 20) + ICMS. **Confira no site da Receita antes de comprar.**

---

## 5) O que é ficção ou caro demais, e por quê

| Ideia | Veredito | Por quê |
|---|---|---|
| Reator arc / mini reator de fusão | **Ficção** | 3 GW = 2 Angras; o calor perdido seria de milhares de chuveiros; fusão real ainda gasta 100× mais do que gera e ocupa prédios. |
| Pilha nuclear (betavoltaica) no óculos | **Não serve e não é permitido para nós** | Dá 100× menos que o necessário; custa milhares de dólares; precisa de licença. |
| RTG ("pilha" de sonda espacial) | **Proibido e perigoso** | Material controlado por governos, mortal se inalado. |
| Qualquer coisa radioativa caseira | **Ilegal e perigoso** | Veja o quadro abaixo. |
| Pilha a combustível de metanol | Não vale | Calor, vapor, gás tóxico e inflamável perto do rosto; o produto da Toshiba fracassou. |
| Supercapacitor no lugar da bateria | Não vale | Guarda 25–50× menos. No volume da nossa bateria, daria ~1,5 h. Só serve como reserva pequena. |
| Gerador de calor do corpo (termoelétrico) | Não vale | ~0,01 mW na haste. Cobre 0,05% do gasto. |
| Gerador de movimento (cinético) | Não vale | ~0,3 mWh por dia. Cobre 0,1%. |
| Energia de Wi-Fi/rádio do ar | Não vale | Micro-watts, e só perto do roteador. |
| Carregamento sem fio Qi no óculos | Não vale agora | A bobina não cabe bem numa haste de 10 mm, esquenta perto da bateria e perde metade da energia. O estojo com pinos faz o mesmo melhor. |
| Carga "15 minutos" | Não vale | Bateria pequena comum aguenta ~1C. Forçar = calor e risco de estufar ao lado da cabeça. |
| Bateria de estado sólido / ânodo de silício | Ainda não | Existem anúncios (Samsung, Enovix), mas não há células pequenas à venda barato. |

### Por que energia nuclear compacta não é possível nem legal para uma pessoa
- **Lei**: a Constituição (art. 21, XXIII) dá à União o monopólio das atividades nucleares. Posse, uso e guarda de material radioativo dependem de **autorização da CNEN** (Lei 9.765/1998 e normas CNEN). Uma pessoa comum, num projeto caseiro, não tem como ter isso.
- **Segurança**: o Brasil já viu o que acontece. No acidente do **césio-137 em Goiânia (1987)**, uma cápsula aberta por engano matou 4 pessoas, contaminou 249 e gerou **6 mil toneladas de lixo radioativo**. Mais de 112 mil pessoas foram monitoradas.
- **Física**: mesmo a melhor "pilha atômica" do mundo dá micro-watts. Não compensa nem se fosse permitido.
- Por isso, este relatório **não traz** nada sobre como obter ou montar fontes radioativas.

**Alternativa segura com o mesmo "espírito Tony Stark":** óculos que se alimentam de luz (solar), dormem quando ninguém olha e acordam num piscar de olhos. A "magia" está na eficiência, não no reator.

**Ideia de visual (seguro):** um detalhe circular ciano na ponta da haste, que acende fraquinho quando carrega ou quando a VAMIA fala. Dá o ar de "reator", gasta quase nada se for um LED piscando breve (ex.: 2 mA por 50 ms a cada 3 s ≈ 0,03 mA de média).

---

## 6) Fontes (URLs)

Reator arc e fusão
- https://www.yankodesign.com/2026/10/11/how-iron-mans-arc-reactor-works-explained-part-by-part/
- https://marvelcinematicuniverse.fandom.com/wiki/File:Iron_Monger.jpg
- https://www.lanl.gov/media/publications/national-security-science/fusion-flicks
- https://lasers.llnl.gov/science/pursuit-of-ignition
- https://physicstoday.aip.org/news/national-ignition-facility-surpasses-long-awaited-fusion-milestone
- https://www.aip.org/fyi/2022/national-ignition-facility-achieves-long-sought-fusion-goal

Pilhas nucleares, RTG
- https://www.cnx-software.com/2024/01/15/betavolt-bv100-3v-nuclear-battery-50-years/
- https://www.livescience.com/technology/engineering/betavolt-bv100-radioactive-battery-can-last-50-years-coming-in-2025
- https://world-nuclear-news.org/Articles/Nuclear-battery-Chinese-firm-aiming-for-mass-mark
- https://citylabs.net/products/
- https://newatlas.com/city-labs-nanotritium-betavoltaic-battery/23720
- https://physicstoday.aip.org/features/betavoltaic-power-sources
- https://en.wikipedia.org/wiki/Betavoltaic_device
- https://science.nasa.gov/wp-content/uploads/2024/02/mmrtg-factsheet-updated-5-18-20-1.pdf
- https://www.nasa.gov/sites/default/files/files/MMRTG.pdf

Lei e segurança no Brasil
- https://www.gov.br/cnen/pt-br/acesso-rapido/normas/grupo-3/NormaCNENNN3.01.pdf
- https://www2.camara.leg.br/legin/fed/lei/1998/lei-9765-17-dezembro-1998-369960-normaatualizada-pl.pdf
- https://www.mpf.mp.br/atuacao/como-e-a-atuacao-do-mpf/casos-de-destaque/casos-historicos/cesio-137
- https://www.band.com.br/nacional/brasil/cesio-137-buscas
- https://en.wikipedia.org/wiki/Goi%C3%A2nia_accident

Baterias, supercapacitores, pilhas a combustível
- https://engineering.fb.com/2026/06/23/production-engineering/how-meta-built-ultra-narrow-batteries-for-ai-glasses-meta-tech-podcast
- https://about.fb.com/news/2025/09/ray-ban-meta-gen-2-better-battery-life-video-capture/
- https://www.meta.com/help/ai-glasses/303057485648146/
- https://pmc.ncbi.nlm.nih.gov/articles/PMC11356714/table/materials-17-04126-t001
- https://www.cas.org/resources/cas-insights/supercapacitor-technologies-graphene-finally-living-its-full
- https://phys.org/news175412573.html
- https://skoge.folk.ntnu.no/prost/proceedings/aiche-2005/topical/pdffiles/T1/papers/215f.pdf
- https://spectrum.ieee.org/enovix-silicon-anode-battery-smartphone

Consumo das peças
- https://www.qoitech.com/blog/esp32-s3-c3-c6-sleep-power-consumption/
- https://forum.arduino.cc/t/esp32-c6-deep-sleep-drains-battery/1327986
- https://www.espressif.com/sites/default/files/documentation/esp32-c6_datasheet_en.pdf
- https://cdn-shop.adafruit.com/product-files/5670/esp32-c6-wroom-1_wroom-1u_datasheet_en.pdf
- https://docs.espressif.com/projects/esp-techpedia/en/latest/esp-friends/advanced-development/ble-application-note/performance.html
- https://forum.arduino.cc/t/connecting-external-crystal-oscillator-to-esp32-wroom-c6-to-enable-light-sleep-with-ble/1459482
- https://micros.com.pl/mediaserver/OLED.WEO006432AWPP3N00000_0001.pdf
- https://bitbanksoftware.blogspot.com/2019/06/how-much-current-do-oled-displays-use.html
- https://preamp.org/static/ssd1306-oled-current-consumption/index.html
- https://www.st.com/en/mems-and-sensors/lsm6dso.html
- https://forum.seeedstudio.com/t/in-connected-ble-projects-xiao-nrf54l15-does-not-outperform-xiao-nrf52840/294663
- https://www.seeedstudio.com/blog/2025/07/30/meet-seeed-studio-xiao-nrf54l15-sense-the-ultra-low-power-platform-with-multi-protocol-connectivity/
- https://docs.silabs.com/bluetooth/9.0.1/bluetooth-fundamentals-system-performance/current-consumption

Colheita de energia
- https://eprints.soton.ac.uk/355658/1/Nanoenergy2013_Abstract_solar_yi_20Draft_20v1_204.pdf
- https://pmc.ncbi.nlm.nih.gov/articles/PMC5629211
- https://arxiv.org/pdf/2612.08951
- https://pmc.ncbi.nlm.nih.gov/articles/PMC6022077
- https://hdiac.dtic.mil/?p=1111
- https://cris.unibo.it/bitstream/11585/588742/2/Kinetic%20energy%20harvesting%20toward%20autonomous.pdf
- https://www.eurekalert.org/news-releases/1147528
- https://www.ti.com/product/BQ25570

Preços e impostos
- https://www.magazineluiza.com.br/busca/1+402025/
- https://www.machadomeyer.com.br/inteligencia-juridica/tributario/novas-regras-para-o-programa-remessa-conforme
- https://www.dhl.com/discover/pt-br/assuntos-regulatorios/remessa-conforme
- https://www.infomoney.com.br/minhas-financas/taxa-das-blusinhas-veja-estados-que-sobem-o-icms-de-compras-internacionais-para-20/

Observações sobre a pesquisa: vários sites (Espressif, fórum Seeed) não puderam ser abertos direto daqui; os números deles vieram dos resumos da busca e de outras fontes que citam os mesmos dados. Preços em R$ de peças pequenas (bateria, célula solar, chip colhedor) são estimativas por faixa: confira no Mercado Livre/AliExpress na hora da compra.
