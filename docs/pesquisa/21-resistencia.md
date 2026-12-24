# 21 — VAMTECH "imparável": água, suor, poeira, quedas, calor, sol, choque e desgaste

> Pesquisa feita em dez/2026. Preços em R$ vistos em buscas na internet nesse mês. Eles mudam rápido: confira antes de comprar.

## 1) Resumo em 5 linhas

1. A meta certa para o VAMTECH é **IPX4**: aguenta respingo, chuva fraca e suor. É a mesma nota dos óculos Ray-Ban Meta. "À prova d'água para nadar" (IP67/68) num corpo impresso em 3D é caro e não vale a pena.
2. Os dois maiores perigos **não são a água**. São o **calor** (painel do carro ≈ 69 °C, e o PETG amolece perto de 75–85 °C) e o **sol batendo na lente da HUD**: a lente junta a luz num ponto e pode queimar o OLED em segundos ou minutos.
3. Numa queda de 1,5 m, os óculos (40 g) batem no chão a ≈ 5,4 m/s. Num piso duro isso dá um tranco de ≈ 1.500 a 3.000 vezes o peso. Um para-choque de TPU de 3 mm baixa isso para ≈ 500 vezes.
4. Kit barato que resolve quase tudo (≈ R$ 100–160 no total, e dá para muitos óculos): verniz isolante (R$ 47–72), silicone **neutro** (R$ 46–50), kit de O-rings (R$ 25–28), botões de boa marca e um pouco de TPU.
5. A VAMIA pode ajudar de graça: aviso de calor com o sensor de temperatura do chip, aviso de queda com o IMU, aviso de "botão molhado ou preso" e contador de cliques para prever desgaste.

---

## 2) O que existe de verdade (com números)

### 2.1 O que quer dizer IP (proteção contra água e poeira)

O código IP vem da norma IEC 60529. O **primeiro número** é para poeira e sujeira (0 a 6). O **segundo** é para água (0 a 9). "X" quer dizer "não foi testado".

| Nota | O que aguenta | Exemplo |
|---|---|---|
| IPX4 | Respingo de qualquer direção. Teste: 10 min com tubo que balança (0,07 L/min por furo), ou bico de mão com 10 L/min por pelo menos 5 min | Ray-Ban Meta, Meta Ray-Ban Display |
| IPX5/X6 | Jato de mangueira | Fones esportivos |
| IP67 | Poeira total + 1 m de água por 30 min | Oakley Meta Vanguard |
| IP68 | Mais que IP67 (o fabricante diz quanto) | Celulares top |

- Ray-Ban Meta = **IPX4**: chuva leve sim, nadar ou banho não. A Meta avisa que a vedação **piora com o tempo**, até no modelo IP67.
- Meta do VAMTECH: passar num **teste caseiro** que imita o IPX4 (sem certificado).

### 2.2 Por que o corpo impresso em 3D vaza

- A impressão FDM deixa **micro-buracos entre as camadas**: peça FDM "100% estanque" quase não existe (fórum Prusa).
- Ajuda: **3 a 4 paredes**, filamento **seco**, PETG mais quente, fluxo ≈ 1,05–1,10 e costura (seam) escondida. Se vazar, epóxi fino por dentro.
- A água entra mais por **3 lugares**: a emenda entre as duas metades, os botões e a porta USB-C.

### 2.3 Materiais de vedação e proteção

| Material | Para quê | Cuidado |
|---|---|---|
| **Verniz isolante** (Isotec/Implastec 300 ml) | Camada fina (≈ 25–75 µm) na placa contra umidade e suor | Não aguenta mergulho. Não passar no USB-C, botões e conectores |
| **Silicone neutro** | Junta feita no lugar; colar peças de forma macia | **Nunca silicone acético** (cheiro de vinagre): o ácido **corrói cobre** |
| **Epóxi** (Araldite) | Colar lente e espelho, fechar poros por dentro | Duro: não amortece quedas. **Nunca** cubra a bateria com epóxi |
| **O-ring de borracha (NBR)** | Vedar uma tampa | Precisa de canal (sulco) e parede de pelo menos 1,5 mm |
| **TPU (filamento flexível)** | Junta impressa, para-choques, capinha dos botões | Imprime devagar |

### 2.4 Botões

- Omron B3F 6×6 mm: **1 milhão de cliques** (o de 12×12 mm: 10 milhões).
- **Selados IP67:** Omron B3S/B3W (1–3 milhões de cliques), CUI (≈ **US$ 0,35** na DigiKey), E-Switch TL6700, MEC (6,27 € o par na RS).
- Genérico sem marca não informa vida útil (estimo 50–100 mil cliques, sem fonte).

### 2.5 Calor

- Estudo da ASU/UC San Diego (2018, revista *Temperature*): carro parado no sol por 1 hora → **painel ≈ 69 °C**, ar de dentro ≈ 46 °C. Na sombra, o painel fica em ≈ 48 °C. Num teste em Bagdá, o painel chegou perto de **100 °C**.
- **PETG** começa a amolecer (Tg) em ≈ **75–85 °C**. Sob força (a haste apertando a cabeça) entorta até abaixo disso.
- **ASA** amolece em ≈ 100–105 °C e aguenta melhor o sol.
- **Bateria LiPo:** só carregar entre **0 e 45 °C**. Se usar e carregar a 45 °C, a vida cai pela metade (Battery University). Um estudo com células tipo pouch, guardadas **cheias por 9 meses**: a **35 °C** perderam ≈ 10% da carga que aguentam; a **60 °C** perderam ≈ **43%** e soltaram gás (é o que faz a bateria **estufar**).
- **OLED 0,49" Winstar:** funciona até +80 °C. Aguenta mais que a bateria.
- O carregador da XIAO ESP32-C6 (SGM40567, ≈ 100 mA) **não tem sensor de temperatura**. Ele carrega mesmo se a bateria estiver quente.
- Na pele: um aparelho usado por mais de 8 h não deve passar de **≈ 43 °C** onde encosta (IEC 62368-1, citado pela Electronics Cooling).

### 2.6 Sol (UV) e lente

- O PETG **amarela e fica quebradiço** no sol forte. A QIDI diz que isso leva de 6 a 12 meses em lugares de muito sol, contra 2 a 3 anos no ASA. (observação de fabricante, sem teste controlado). Preto protege mais do UV que transparente.
- **Lente + sol = lupa.** A Meta avisa que **menos de 1 minuto** de sol entrando pelas lentes do Quest pode **estragar a tela de vez**. O mesmo vale para a lente da HUD do VAMTECH (conta na seção 3.4).

### 2.7 Choque de eletricidade estática (ESD)

- Tocar no botão depois de andar no carpete pode soltar uma faísca de milhares de volts. A norma IEC 61000-4-2, no nível 4 (o mais usado), testa com **8 kV por contato** e **15 kV pelo ar**.
- Solução padrão: botão com **capa de plástico** (o dedo nunca toca metal ligado ao circuito) e, se quiser mais, um **diodo TVS/ESD** em cada fio de botão.
- Não consegui abrir a ficha técnica do ESP32-C6 (o site da Espressif estava bloqueado nesta pesquisa). Por isso não confirmo a nota de ESD do chip. O normal em chips desse tipo é ≈ 2 kV HBM, bem abaixo dos 8 kV de um dedo.

### 2.8 Quedas, dobradiça e vida longa

- **Queda:** teste militar MIL-STD-810 = **26 quedas de 1,22 m**; baterias (IEC 62133-2) = **3 quedas de 1,0 m** no concreto.
- **Lente de óculos (EUA, FDA 21 CFR 801.410):** uma bola de aço de 5/8" (≈ 16 g) cai de 127 cm no centro da lente, e a lente não pode quebrar.
- **Dobradiça:** a norma de armações ISO 12870 (versão 1997) pede **500 ciclos** de abrir e fechar sem quebrar e sem entortar mais de 5 mm.
- **USB-C:** ≈ **10.000** encaixes (valor padrão; documento oficial não conferido).

---

## 3) Cálculos (passo a passo)

### 3.1 Queda de 1,5 m (óculos de 40 g)

1. Velocidade ao bater no chão: v = √(2·g·h) = √(2 × 9,81 × 1,5) = √29,4 ≈ **5,4 m/s** (≈ 20 km/h).
2. Energia: E = m·g·h = 0,040 × 9,81 × 1,5 ≈ **0,59 J**. É ≈ 3 vezes a energia da bola do teste de lente da FDA (0,016 × 9,81 × 1,27 ≈ 0,20 J).
3. O tranco depende de **quantos milímetros a peça "afunda" até parar** (d). A frenagem é a = v² ÷ (2·d):

| Onde bate | d (freio) | Frenagem | Força média | Tempo do choque |
|---|---|---|---|---|
| PETG duro no piso de cerâmica | 0,5 mm | ≈ 3.000 g | ≈ 1.180 N (≈ 120 kg) | 0,18 ms |
| PETG que flexiona um pouco | 1 mm | ≈ 1.500 g | ≈ 590 N | 0,37 ms |
| Para-choque de TPU de 3 mm | 3 mm | ≈ 500 g | ≈ 200 N | 1,1 ms |

("g" aqui é quantas vezes o peso normal.)

4. Peças por dentro, no caso de 1.500 g: a **bateria (~4 g)** recebe ≈ 4 g × 1.500 ≈ **59 N**, como 6 kg apoiados nela por um instante. O **OLED (~1 g)** recebe ≈ 15 N. Peças leves como a XIAO e os resistores quase nunca quebram. O que quebra é: **plástico fino perto da dobradiça**, **cola dura que solta**, **vidro que trinca** e uma **quina afiada que fura a bateria**.
5. Conclusão: **multiplicar o "freio" por 3 a 6 vezes** (TPU nas pontas e na dobradiça, espuma na bateria) divide o tranco por 3 a 6 vezes. Isso quase não muda o peso (≈ 1–2 g).

### 3.2 Choque de estática (ESD) no botão

- Modelo da norma: 150 pF e 330 Ω. Energia a 8 kV: E = ½·C·V² = 0,5 × 150×10⁻¹² × 8.000² ≈ **4,8 mJ**. Parece pouco, mas a corrente de pico chega a ≈ **24–30 A** por um nanossegundo. Isso queima a entrada de um chip.
- O ar seco segura ≈ 3 kV por mm (com campo uniforme; com pontas, segura menos). Para 15 kV: pelo menos **5 mm**. Regra prática: deixe **≥ 8 mm de caminho de plástico** entre o dedo e qualquer metal do circuito. Uma capa de botão impressa já faz isso.

### 3.3 Calor no sol e no carro

- Armação preta no sol de verão: ganho de temperatura ΔT ≈ (absorção × sol) ÷ (perda de calor dos dois lados) = (0,95 × 1.000 W/m²) ÷ (2 × 12,5 a 25 W/m²·K) ≈ **19 a 38 °C acima do ar**. Com 35 °C de ar, dá **≈ 54 a 73 °C** parado no sol sem vento. Na cabeça é menos, porque o vento e a pele esfriam. **Isso é uma estimativa simples: meça com termômetro.**
- No painel do carro (≈ 69 °C, às vezes mais): o PETG fica perto da Tg, a bateria passa muito dos 45 °C e a 60 °C ela já estufa e perde vida. **O painel do carro é proibido.**
- Ar preso dentro dos óculos, de 25 °C para 65 °C: a pressão sobe 338 ÷ 298 ≈ **+13% (≈ +13,6 kPa)**. Isso empurra as emendas. Ao esfriar, os óculos "chupam" ar úmido para dentro, e a umidade **embaça a lente e o espelho por dentro**. Solução: um **saquinho mini de sílica gel** no compartimento da óptica e vedação boa. Um respiro de PTFE é opcional.

### 3.4 Sol entrando pela lente da HUD (perigo real)

- Lente Ø12 mm: área = π × 6² ≈ **113 mm²**. Ela pega ≈ 1.000 W/m² × 113×10⁻⁶ m² ≈ **0,11 W** de sol.
- Com foco f ≈ 38 mm, a imagem do Sol fica com ≈ 38 × 0,0093 ≈ **0,35 mm** (área ≈ 0,1 mm²). Isso concentra **≈ 1.150 vezes**.
- Mesmo se só 40% passar pelo espelho, chegam ≈ **46 W/cm²** num pontinho. É **centenas de vezes o sol normal**, no mesmo jeito que a Meta avisa para o Quest. Resultado provável: **mancha queimada no OLED** ou no filme do espelho. Isso só acontece com o Sol num ângulo certo, mas basta uma vez.

### 3.5 Desgaste (quantos anos dura)

- Botões: supondo **100 cliques por dia** em cada um → 36.500 por ano.
  - Omron B3F (1 milhão): 1.000.000 ÷ 36.500 ≈ **27 anos**.
  - Genérico (~100 mil, estimativa): ≈ **2,7 anos**.
- Dobradiça: abrir e fechar **10 vezes por dia** → 3.650 por ano → ≈ 18.000 em 5 anos. Isso é **36 vezes** o teste de 500 ciclos da ISO 12870. **Pino de plástico impresso não aguenta isso**: use pino ou parafuso de metal.
- USB-C: 10.000 encaixes ÷ 1 carga por dia ≈ 27 anos. O que mata a porta é **suor e ferrugem**, não o uso.

### 3.6 Peso de vedar com resina

- Envolver em resina (potting) um compartimento de 15 × 10 × 6 mm = 0,9 cm³, com epóxi de densidade ≈ 1,15 g/cm³, pesa ≈ **1 g**. Encher tudo (2–3 cm³) pesa ≈ **2,3–3,5 g** (≈ +6–9% do peso). Mas **impede o conserto**: use só em soldas e saída de fios.
- **O-ring:** um cordão de 1,5 mm apertado 20–30% precisa de canal com **1,05–1,2 mm de fundo**. Com parede ≥ 1,5 mm, fica apertado no limite de +2 cm: a **junta de silicone neutro** (ou TPU) serve melhor.

---
## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (até ≈ R$ 100, ou grátis)

| # | Ação | Custo | Ganho esperado |
|---|---|---|---|
| 1 | **Regra de ouro:** estojo fechado e escuro; nunca no painel do carro nem com a lente virada para o sol ou a janela | Grátis (estojo impresso) | Evita os 2 defeitos fatais: OLED queimado e bateria estufada |
| 2 | **VAMIA: vigia de calor** (sensor interno do ESP32-C6 ou do IMU). Acima de 45 °C: "tire do sol / não carregue". Acima de 55 °C: desliga tela e rádio | Grátis (código) | Substitui o sensor que o carregador não tem. Bateria vive mais |
| 3 | **Verniz isolante na placa**: tampar USB-C, botões e conectores com fita crepe; 2 demãos finas | R$ 47–72 (dezenas de placas) | Proteção nº 1 contra suor nas soldas |
| 4 | **Imprimir certo:** 3–4 paredes, filamento seco, costura escondida, fluxo +5%, cor preta | Grátis | Fecha os poros por onde entra o suor |
| 5 | **Junta de silicone NEUTRO na emenda**: sulco raso, encher, curar 24 h sob filme plástico, fechar | R$ 46–50 (280 g) | Fecha a maior entrada de água; chega perto do IPX4 |
| 6 | **Capa de TPU sobre cada botão**, borda presa na carcaça | ≈ R$ 1 | Corta estática e água no botão |
| 7 | **TPU nas pontas e dobradiça** + **espuma em volta da bateria**, sem quinas | ≈ R$ 2 | Tranco de 1,5 m cai de ≈ 1.500–3.000 g para ≈ 500 g |
| 8 | **Espelho e lente de acrílico ou policarbonato, não de vidro.** Colar com silicone neutro, não com epóxi rígido | Igual ou menos | Se quebrar, não vira caco de vidro perto do olho. Aguenta melhor o tranco |
| 9 | **Sílica gel** mini na óptica | Grátis | Não embaça por dentro |
| 10 | **Dobradiça com pino de metal** (parafuso inox M1,4–M2). Evitar fio pela dobradiça; se precisar, fio de silicone fino com volta folgada no eixo | R$ 0–15 | É o ponto que mais quebra |
| 11 | **VAMIA: detecção de queda.** O IMU vê queda livre; altura = ½·g·t² (0,55 s ≈ 1,5 m). Depois: autoteste e contador. **Não** acionar SOS sozinho (alarme falso), só perguntar | Grátis | Mostra o que quebrou e quando |
| 12 | **VAMIA: "botão preso".** Apertado > 10 s: ignorar e avisar. Contar cliques | Grátis | Sem comandos fantasmas com suor |
| 13 | **Kit de O-rings NBR** (225 peças), só se couber o canal (ex.: tampa da bateria) | R$ 25–28 | Vedação que abre e fecha |

**Total do "agora": ≈ R$ 120–165 de material**, que dá para muitos óculos. Por óculos, o custo real fica em ≈ R$ 5–10. Se o orçamento apertar, comece pelos itens 1, 2, 4, 6, 7 e 8 (grátis ou quase) e pelo verniz.

### DEPOIS (melhoria barata)

| Ação | Custo | Ganho |
|---|---|---|
| **Botões selados IP67** de marca (CUI, Omron B3S/B3W, E-Switch TL6700) | ≈ US$ 0,35–3 cada + frete + imposto de importação e ICMS (as regras mudaram várias vezes desde 2024; confira) | Vedação de verdade no botão + 1 milhão de cliques ou mais |
| **Carregar sem USB-C exposto:** 2 pinos pogo magnéticos (≈ US$ 7,6 na DigiKey) ligados ao 5V/VBUS e ao GND da XIAO. A porta USB-C fica fechada por dentro ou com tampinha de silicone | ≈ R$ 40–60 + impostos | Fecha o maior buraco. **Cuidado:** pino exposto com tensão + suor = corrosão. Confira com multímetro: 0 V com o cabo solto (a Seeed diz que o 5V fica sem tensão na bateria). Pinos dourados |
| **Diodo TVS/ESD** (ex.: tipo PESD5V0 ou ESD5Z, encapsulamento SOD-323/SOD-523) em cada fio de botão, colado perto do botão | Centavos em distribuidor (preço no Brasil não confirmado) | Estática de 8 kV vai para o terra, não para o chip |
| **Armação em ASA** (ou PETG "HT"/PC) em vez de PETG comum | Filamento ≈ R$ 110–200/kg. A 40 g por armação, ≈ R$ 5–8 (preço do ASA no Brasil não confirmado nesta pesquisa) | Aguenta ≈ 20 °C a mais (Tg ≈ 100 °C) e sol por anos. Precisa de impressora fechada |
| **Adesivo indicador de água** (tipo 3M 5559) dentro da carcaça | Barato lá fora; não achei à venda no Brasil | Mostra se entrou água. Papel toalha também serve |
| **Tampa de lente** (aba que fecha a HUD quando os óculos estão dobrados) | ≈ R$ 1 de filamento | Proteção extra contra o sol queimar o OLED |

### Checklist de durabilidade (para imprimir)

- [ ] Paredes ≥ 3 perímetros, filamento seco, preto
- [ ] Emenda com junta de silicone neutro (ou TPU)
- [ ] Placa com verniz (USB-C, botões e conectores tampados antes)
- [ ] Botões com capa de TPU (nenhum metal do circuito ao alcance do dedo)
- [ ] Bateria com proteção (PCM), envolta em espuma, sem quinas, com espaço para estufar 10%
- [ ] Nada de silicone acético nem de epóxi encostando na bateria
- [ ] Lente e espelho de acrílico/PC, colados com silicone neutro
- [ ] Sílica gel na óptica
- [ ] Dobradiça com pino de metal; fio longe da dobradiça (ou com volta folgada)
- [ ] TPU nas pontas e cantos
- [ ] Estojo fechado e escuro; etiqueta "não deixar no sol/carro"
- [ ] Firmware: vigia de calor, queda, botão preso, contador de cliques

### Testes caseiros (simples e seguros)

Teste primeiro **só a carcaça** ou um protótipo, nunca com a bateria carregando. Se a bateria **estufar, esquentar ou cheirar estranho**: pare, deixe num prato de cerâmica longe de coisas que pegam fogo e troque.

1. **Respingo (imitando IPX4):** coloque papel toalha seco dentro (ou faça o teste com a eletrônica desligada). Use o chuveirinho da pia ou a ducha (≈ 6–12 L/min) a ≈ 30–50 cm. Molhe de **todos os lados**, girando, por **5 a 10 min**. Seque por fora, abra e veja se o papel molhou. Passou = papel seco.
2. **Suor:** "suor caseiro" = 1 copo (200 ml) de água + **1 colher de chá rasa de sal (≈ 4 g, igual aos 20 g/L da ISO 3160-2)** + **1 colher de chá de vinagre** (deixa ácido como o suor). Molhe um pano, enrole as hastes e os botões por 8 h, 3 dias seguidos. Depois veja se aparece ferrugem, verde nos contatos ou se o botão falha.
3. **Queda:** de 1,0 m e depois de 1,5 m, sobre piso de cerâmica, caindo de **frente, de lado, de cima e sobre cada ponta** (umas 10 quedas). Depois de cada uma: liga? A tela está alinhada? A dobradiça abre? A bateria não amassou? Use a contagem de quedas da VAMIA para registrar.
4. **Sol e calor:** deixe **só a carcaça vazia** (sem bateria e sem OLED) 2 h no sol de meio-dia, e outra vez no painel do carro, com um termômetro de cozinha ou infravermelho. Meça a temperatura e veja se entortou. Assim você sabe se o PETG serve ou se precisa de ASA, **sem arriscar a bateria**.
5. **Ciclos:** abrir e fechar a dobradiça **1.000 vezes** (≈ 20 min vendo TV) e apertar cada botão 1.000 vezes. Veja se ficou folgado, se o clique mudou ou se o fio mostra marca. Repita a cada 1.000 até 5.000.
6. **Estática:** em dia seco, ande de meia no tapete e toque nos botões umas 20 vezes. Se a placa reiniciar ou travar, falta isolar mais ou falta o diodo TVS.

---

## 5) O que é ficção ou caro demais, e por quê

- **"Indestrutível como a armadura do Tony Stark":** ficção. Nenhum óculos real aguenta tudo. Até a Meta diz que a vedação piora com o tempo. A meta realista é "aguenta o dia a dia, chuva, suor e quedas comuns".
- **IP68 (mergulho) num corpo impresso em FDM:** quase impossível de manter. As camadas vazam, a emenda envelhece e o botão e o USB precisam de peças seladas caras. Fábricas usam injeção, solda por ultrassom e teste de pressão: milhares de reais em ferramentas. **Não vale.**
- **Encher tudo de resina (potting total):** pesa (+2–3,5 g), prende a bateria (perigo: ela precisa de espaço para estufar e a resina esquenta ao curar) e torna impossível consertar.
- **Spray "nano" hidrofóbico:** sai com o uso e o suor; não substitui vedação.
- **Respiro Gore (PTFE):** funciona, mas é difícil de achar no Brasil (≈ £2,4–4,3 cada em lote de 50). Sem microfone nem alto-falante nos óculos, a sílica gel resolve quase tudo.
- **Certificado IPX4 ou MIL-STD:** laboratório pago (milhares de reais). Para hobby, os testes caseiros bastam.
- **Bateria aguentar carro no sol de verão:** não existe LiPo comum que aguente. A química não deixa. A solução é **não deixar lá**, e a VAMIA avisar.
- **Sobre privacidade (LGPD):** este tema não precisa de câmera nem de gravação. Os testes caseiros não gravam ninguém. Se no futuro entrar uma câmera, veja o relatório de privacidade (23).

---

## 6) Fontes (URLs)

**Água / IP**
- IP Code (IEC 60529), resumo: https://webcf.waybackmachine.org/web/20220406105821/https://en.wikipedia.org/wiki/IP_Code
- Prévia IEC 60529 (VDE): https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec60529{ed2.1}b.pdf
- Meta – resistência à água dos óculos com IA: https://www.meta.com/pt-br/help/ai-glasses/1373813127651086/
- Ray-Ban – Meta é à prova d'água?: https://www.ray-ban.com/uk/v/are-ray-ban-meta-glasses-waterproof
- Prusa – peças estanques: https://help.prusa3d.com/article/watertight-prints_112324
- Fórum Prusa – PETG estanque: https://forum.prusa3d.com/forum/original-prusa-i3-mk3s-mk3-print-tips-archive/trying-to-make-a-water-tight-part-with-petg
- Creality – impressão estanque: https://store.creality.com/blogs/basics/watertight-3d-printing
- Gore – respiros protetores (FAQ): https://www.gore.com/resources/faq-gore-protective-vents
- RS – Gore VE7 (preço): https://uk.rs-online.com/web/p/enclosure-ventilation/2842971

**Verniz, silicone, epóxi**
- Conformal coating (Wikipedia): https://en.wikipedia.com/wiki/Conformal_film
- HumiSeal – espessuras: https://blog.chasecorp.com/humiseal/conformal-coating-thickness-standards-guide
- Intertronics – silicone RTV é corrosivo?: https://intertronics.co.uk/2018/08/adhere-academy-are-rtv-silicone-sealants-corrosive/
- Verniz Isotec 300 ml (Mercado Livre): https://produto.mercadolivre.com.br/MLB-1030371947-isotec-verniz-incolor-isolante-p-placa-eletrnica-com-300ml-_JM
- Silicone neutro 280 g (Loja do Mecânico): https://www.lojadomecanico.com.br/produto/106684/32/235/adesivo-de-silicone-neutro-transparente-280g-tekbond-siliconeneutro
- Silicone acético 50 g (Telhanorte, só para comparar preço): https://www.telhanorte.com.br/adesivo-de-silicone-acetico-50g-transparente-incolor-tekbond-1559656/p
- Araldite Hobby 10 min (Ponto Frio): https://www.pontofrio.com.br/cola-epoxi-23g-tek-bond-araldite-hobby-10min/p/1570752835
- Kit O-ring (Magalu): https://www.magazineluiza.com.br/busca/kit+225
- 3M fita indicadora de água 5559: https://www.3m.com/3M/en_US/p/d/b10056963/

**Botões, ESD, carregamento**
- Omron B3F: https://components.omron.com/sg-en/products/switches/B3F
- Omron B3W selado: https://components.omron.com/eu-en/products/switches/b3w
- Omron B3S selado: https://components.omron.com/sg-en/products/switches/b3s
- DigiKey – botões IP67 CUI: https://www.digikey.com.br/pt/product-highlight/c/cui-devices/ip67-rated-tactile-switches
- RS – botão IP67 MEC: https://pt.rs-online.com/web/p/interruptores-tactiles-resistivos/7651501/
- TI – níveis IEC 61000-4-2: https://ti.com/lit/pdf/SLVA711
- TI – ESD nível 4: https://www.ti.com/document-viewer/lit/html/SSZT871/GUID-ABC99D1C-D6FE-4453-8A97-183ED545D5E6
- Seeed – XIAO ESP32C6: https://wiki.seeedstudio.com/xiao_esp32c6_getting_started
- Pinout XIAO ESP32C6 (carregador SGM40567): https://deepbluembedded.com/xiao-esp32c6-pinout-datasheet-schematic/
- DigiKey – pogo pin magnético: https://www.digikey.com.br/pt/product-highlight/a/attend/303-series-pogo-pin-connectors

**Calor, bateria, tela, sol**
- ASU – carro no sol (69 °C no painel): https://news.asu.edu/20180516-discoveries-asu-study-hot-cars-can-hit-deadly-temperatures-within-one-hour
- Gulf News – painel perto de 100 °C: https://gulfnews.com/best-buys/why-a-parked-car-hits-70c-in-the-sun-1.500645677
- Snapmaker – Tg do PETG: https://www.snapmaker.com/blog/petg-glass-transition-temperature/
- QIDI – ASA x PETG no sol: https://qidi3d.com/blogs/print-lab/asa-vs-petg-filament-direct-sunlight
- All3DP – materiais para uso externo: https://all3dp.com/1/best-3d-printing-materials-for-outdoor-use/
- Battery University BU-501: https://batteryuniversity.com/article/bu-501-discharging-at-high-and-low-temperatures
- Envelhecimento de célula pouch a 35/60 °C: https://escholarship.org/content/qt2n2074vv/qt2n2074vv.pdf
- Winstar OLED 0,49" (temperaturas): https://micros.com.pl/mediaserver/OLED.WEO006432AWPP3N00000_0001.pdf
- Electronics Cooling – temperatura na pele: https://www.electronics-cooling.com/2025/07/thermal-design-for-externally-worn-wearable-electronics/
- Meta – sol danifica o Quest: https://www.meta.com/help/quest/254305933104071/

**Quedas, suor, dobradiça**
- FDA 21 CFR 801.410 (bola na lente): https://www.law.cornell.edu/cfr/text/21/801.410
- MIL-STD-810 – queda de transporte: https://ruggedpcreview.com/wp/?p=518
- Teste de queda de bateria (IEC 62133): https://www.batterydesign.net/testing/drop-test/
- ISO 12870:1997 (amostra): https://cdn.standards.iteh.ai/samples/2368/4655dc8765fd49e09a78949c9c4891d2/ISO-12870-1997.pdf
- Suor artificial ISO 3160-2 / EN 1811 (patente): https://patents.justia.com/patent/20080311613

> Observação: alguns sites (Espressif, Loja do Mecânico) não abriram nesta pesquisa por bloqueio de rede. Os números deles vieram de resumos de busca. A nota de ESD do ESP32-C6 não foi confirmada.
