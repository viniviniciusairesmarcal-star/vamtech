# 04 — Oficina do Stark com pouco dinheiro: materiais e fabricação para o VAMTECH

> Pesquisa feita em 23/12/2026. Preços mudam rápido: confira antes de comprar.
> Legenda: **[fonte]** = número tirado de ficha técnica ou estudo; **[estimativa]** = conta ou chute meu, explicado.

---

## 1) Resumo em 5 linhas

1. Para a v1, o melhor custo-benefício é **PETG** (fácil de imprimir, ~R$65–135/kg, aguenta 69 °C) com **dobradiça de metal** e **arame de aço dentro das hastes**.
2. Se a impressora tiver tampa/caixa fechada, **ASA** é ainda melhor para uso diário: aguenta mais calor (~90–100 °C) e muito mais sol.
3. **PLA só serve para testar o tamanho** (versão de rascunho): amolece perto de 57 °C e "cede" com o calor do rosto.
4. A conta mostra que **o ponto fraco é a dobradiça, não o plástico da haste**: num puxão, ela recebe ~400 N. Por isso uma dobradiça só de plástico quebra ou afrouxa.
5. **Nunca deixe o VAMTECH no carro**: o painel passa de 70 °C. Isso deforma PLA e PETG e também é perigoso para a bateria LiPo.

---

## 2) O que existe de verdade (com números)

### 2.1 Quanto calor o óculos precisa aguentar
- Num estudo das universidades ASU e UC San Diego, o **painel** de um carro parado no sol chegou em média a **~69 °C em 1 hora**, com picos acima de **~74 °C**. O ar de dentro do carro ficou em ~47 °C [fonte: ASU 2018].
- Perto da pele, o óculos fica em ~33–37 °C. No sol forte, a armação preta pode passar de 45–50 °C [estimativa: preto absorve muito sol].
- **HDT** (temperatura de deflexão térmica) é a temperatura em que uma barra padrão começa a envergar com um peso pequeno (0,45 MPa). É um bom "termômetro de amolecimento".

### 2.2 Tabela dos filamentos (fichas técnicas reais)

| Material | HDT a 0,45 MPa | Resistência (XY) | Impacto (XY) | Sol (UV) | Suor/pele | Facilidade | Preço 1 kg (BR) |
|---|---|---|---|---|---|---|---|
| **PLA** (Bambu Basic) | **57 °C** | 39 MPa | 26,6 kJ/m² | fraco | sofre hidrólise (água quebra a cadeia) | muito fácil | ~R$65–100 |
| **PETG** (Bambu HF) | **69 °C** (62 °C a 1,8 MPa) | 34 MPa; rigidez 1810 MPa | 31,5 kJ/m² | médio | bom | fácil | ~R$65–135 |
| **ASA** (Bambu / Polymaker) | **~90–103 °C** | 37 MPa | 41 kJ/m² | **ótimo** | bom | média (precisa caixa fechada) | ~R$110 |
| **ABS** (Polymaker) | ~100 °C | parecido com ASA | bom | fraco (amarela) | bom | média (cheiro forte, empena) | ~R$79–110 |
| **PC** (Polymaker PolyLite) | **111 °C** | 69 MPa | 4,1 kJ/m² com entalhe (frágil em cantos vivos) | médio | bom | difícil (260–300 °C, empena muito) | mais caro |
| **PA/Nylon** (PolyMide CoPA) | ~111 °C (depois de recozer) | variável | alto quando úmido | médio | absorve água/suor → fica mole | difícil (precisa secar) | caro |
| **PA-CF** (Bambu PAHT-CF) | **194 °C** | 92 MPa; rigidez 3860 MPa | médio | bom | absorve 0,88% de água | difícil (bico de aço endurecido) | caro (importado) |
| **TPU 95A** | baixo | 27 MPa; rigidez só ~10 MPa | 123 kJ/m² (não quebra) | médio | bom | média (mole, lento) | ~R$100+ |

Fontes da tabela: fichas Bambu (PLA Basic, PETG HF, ASA, PAHT-CF, TPU 95A), página de dados da Polymaker e lojas do Mercado Livre/Terabyte (dez/2025 a nov/2026). Os números de impacto são do teste Charpy em amostras impressas.

### 2.3 Fluência (o plástico que "cede" devagar)
- **Fluência** é quando uma peça sob força constante vai entortando devagar, por semanas. É o que faz um óculos ficar "frouxo".
- As fichas técnicas quase nunca trazem dados de fluência. Um estudo de 2024 (Hausler et al., *Open Engineering*) testou ABS, ASA, PLA e PC. A conclusão foi que **fibra (carbono) quase sempre melhora a estabilidade**. Esse estudo cita um caso real: um nylon com fibra que **mesmo assim cedeu com o tempo** [fonte].
- A fluência piora muito perto da temperatura de transição vítrea (Tg). O PLA tem Tg ~55–60 °C. O PETG HF tem Tg ~66 °C. Por isso o calor do rosto + sol já incomoda o PLA. O PETG aguenta melhor. O ASA aguenta bem.

### 2.4 Sol (UV)
- Com UV forte de laboratório, o PETG perdeu **até 36%** de resistência. O PLA perdeu 5–8% [fonte: estudos PMC].
- Com UV-A por 270 dias, o PLA perdeu **~34%** [fonte: Frontiers 2026].
- O ABS perde resistência e amarela. A mistura **ABS + ASA não foi afetada** [fonte: MDPI 2023]. Em resumo: **ASA é o campeão de sol**.
- Atenção: o UV-C de laboratório é bem mais agressivo que o sol de verdade. Numa exposição ao ar livre, o PETG até ficou mais rígido [fonte: MDPI 2023]. Na prática: com PETG preto e uma pintura com proteção UV, o resultado é bom.

### 2.5 Suor e contato com a pele
- **PLA**: a água quebra o PLA devagar (hidrólise). Esse processo acelera perto dos 37 °C, que é a temperatura do corpo [fonte: estudos de hidrólise de PLA].
- **Nylon**: absorve suor e água, fica mais mole e menos rígido [fonte: Polymaker, Georgia Southern].
- **PETG** (mesma família do plástico de garrafa PET) e **ASA**: ótimos com água e suor. Não achei estudo específico com suor artificial. Isso fica como lacuna.
- **Epóxi** de acabamento: o líquido, antes de curar, é **alergênico forte**. Mesmo "curado", ainda pode ter restos sem reagir depois de 1 semana [fonte: DermNet]. A ficha do XTC-3D diz "pode causar sensibilização na pele" [fonte].

### 2.6 Como os óculos de verdade são feitos (dá para copiar a ideia)
- Óculos impressos profissionais usam **nylon PA11/PA12 em pó (SLS/MJF)**. As peças ficam com resistência parecida com as de injeção e aceitam insertos de rosca [fonte: Formlabs]. O PA12 MJF da JLC3DP tem **HDT de 175 °C** [fonte].
- Armações de acetato geralmente têm **uma alma de arame de metal dentro da haste**. As dobradiças são cravadas a quente no plástico [estimativa: conhecimento geral de ótica, não achei fonte online nesta pesquisa]. Dá para fazer igual com ferro de solda.
- Uma armação de acetato pesa ~20–35 g. Uma de TR90 (nylon especial) pode pesar ~7 g [fonte: lojas de óculos].
- Projetos de óculos impressos (Printables, MyMiniFactory) dizem que **dobradiça de plástico tende a quebrar**. Por isso eles usam **dobradiças de metal** [fonte].
- A norma de armações **ISO 12870:2024** exige um teste de **estabilidade em temperatura elevada** e um **teste de resistência ao abrir e fechar** [fonte: sumário da norma]. Os valores exatos ficam no texto pago. De memória, são algo como ~55 °C e ~500 ciclos, mas **não consegui confirmar**.

---

## 3) Cálculos

### 3.1 Forças na haste e na dobradiça

**Suposições** [estimativa]:
- Haste de ~120 mm do eixo da dobradiça até a orelha.
- A cabeça empurra a haste para fora com ~1 N (~100 gramas-força), a ~100 mm da dobradiça. Esse "aperto" é o que segura o óculos.
- Seção da haste perto da dobradiça: opção A = 6 mm de altura × 4 mm de espessura (bem fina); opção B = 8 × 5 mm (cabe dentro do limite de +2 cm).

**Fórmulas** (viga simples):
- Momento: M = F × L
- Módulo da seção: S = b × t² ÷ 6
- Tensão: σ = M ÷ S

| Situação | Momento | Tensão seção 6×4 (S = 16 mm³) | Tensão seção 8×5 (S = 33,3 mm³) |
|---|---|---|---|
| Uso normal (aperto 1 N a 100 mm) | 100 N·mm | **6,2 MPa** | **3,0 MPa** |
| Pôr com uma mão (2 N a 120 mm) | 240 N·mm | 15 MPa | 7,2 MPa |
| Puxão/acidente (10 N a 120 mm) | 1200 N·mm | **75 MPa → quebra** | 36 MPa → no limite |

**Como ler a tabela:**
- O PETG HF aguenta ~34 MPa (ficha). Na prática, uma força **constante** deve ficar abaixo de ~10–20% disso, ou seja, 3–7 MPa, para não ceder com o tempo [estimativa: regra prática de projeto com plástico].
- A seção 6×4 fica **no limite** só com o aperto normal. A seção **8×5** fica tranquila (3 MPa).
- Um puxão forte quebra a haste fina. A seção 8×5 sobrevive por pouco.

**Envergadura (para ajustar o aperto):**
- Fórmula: δ = F × L³ ÷ (3 × E × I), com I = b × t³ ÷ 12 = 32 mm⁴ (seção 6×4) e E = 1810 MPa.
- Com 0,5 N: δ ≈ **2,9 mm**. Com 1 N: δ ≈ **5,8 mm**.
- Conclusão: se a cabeça for ~5–6 mm mais larga que a armação de cada lado, o aperto fica em ~1 N. É confortável.

### 3.2 A dobradiça é o ponto crítico
- Quando a haste está totalmente aberta, quem segura o momento é o **batente**: o "dente" que impede a haste de abrir demais.
- O batente fica a só ~3 mm do pino. Então a força nele é F = M ÷ 3 mm:
  - **Uso normal: 33 N o tempo todo** (é como pendurar 3,4 kg num pino minúsculo).
  - Pôr com uma mão: 80 N.
  - **Puxão: 400 N**.
- **Pino de plástico de 2 mm × 4 mm de apoio:**
  - Uso normal → pressão de 4,2 MPa, constante. Com o tempo o furo vira oval e o óculos **afrouxa**.
  - Puxão → 50 MPa. Isso **esmaga ou quebra** PETG, ASA e PLA.
- **Parafuso de metal M1,4** (miolo de ~1,1 mm, cortado em 2 lugares):
  - Uso normal → 18 MPa. Tranquilo para aço.
  - Puxão → 210 MPa. Ainda aguenta (aço inox resiste a ~300+ MPa no cisalhamento).
- **Conclusão:** use **dobradiça de metal**, de preferência **com mola (flex)**. A mola deixa a haste abrir além de 90° em vez de quebrar.

### 3.3 Reforço com vareta de carbono ou arame de aço
- Rigidez do PETG na seção 6×4: E × I = 1810 × 32 ≈ 57.900 N·mm².
- **1 vareta de carbono de 1 mm no centro** (E ≈ 130 GPa) → só **+11%**. No centro ela quase não trabalha.
- **1 arame de aço de 1 mm no centro** (E ≈ 200 GPa) → **+17%**. O grande ganho é outro: **dá para entortar e ajustar** (o aço segura a forma), e **se o plástico rachar, a haste não cai**.
- **2 varetas de carbono de 1 mm, a ±1 mm do centro** → rigidez **4,7 vezes maior**, e quase sem fluência.
- Escolha:
  - Aço = ajustável e segura a peça se quebrar.
  - Carbono nas laterais = rígido, mas não dá para ajustar (o carbono quebra se for dobrado).

### 3.4 Queda no chão
- Óculos de 30 g caindo de 1,5 m: E = m × g × h = 0,03 × 9,81 × 1,5 = **0,44 J**.
- Energia que uma seção de 24 mm² absorve no teste Charpy [estimativa grosseira]:
  - PLA ≈ 0,64 J
  - PETG ≈ 0,76 J
  - ASA ≈ 0,98 J
  - TPU ≈ 3 J
- Todos sobrevivem a uma queda normal, mas o PLA e o PETG com pouca folga. Cantos vivos e furos reduzem muito esse valor. **Arredonde todos os cantos** (raio ≥ 1 mm).

### 3.5 Custo de imprimir
- A armação + as hastes pesam ~15–25 g [estimativa].
- Material:
  - 15 g × R$65/kg = **R$0,97**
  - 25 g × R$135/kg = **R$3,38**
- **O filamento quase não custa nada.** O que custa é o tempo de máquina, os erros e as peças de metal.
- Serviço pago [estimativa]: 3 h de impressão × ~R$20/h + material ≈ **R$60**. Isso bate com a média de ~R$50 por peça no Cronoshare [fonte].

### 3.6 Bateria e calor (segurança)
- Células LiPo comuns têm limite típico de ~45 °C para carregar e ~60 °C para usar [estimativa: valores típicos de fichas de LiPo; confira a ficha da sua 401730].
- O painel do carro chega a ~70 °C. Então **o carro é proibido para o VAMTECH, seja qual for o plástico**.
- Isso também mostra que **não vale pagar caro por um plástico de 150 °C**: a bateria falha antes.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (≤ R$100 ou grátis)
1. **Imprimir os rascunhos em PLA e a v1 em PETG preto** (R$1–3 de material por armação).
   - Ganho: aguenta 12 °C a mais que o PLA, cede menos e resiste a suor e água.
2. **Imprimir as hastes deitadas na mesa**, com o comprimento no plano XY.
   - Ganho: toda a força corre ao longo dos fios de plástico. As camadas (direção Z) ficam até ~50% mais fracas.
   - Use 4–5 paredes e 100% de preenchimento perto da dobradiça.
3. **Seção mínima de 8 × 5 mm perto da dobradiça** (é a parte com eletrônica, que já é mais grossa).
   - Ganho: a tensão cai pela metade (de 6,2 para 3,0 MPa) e o óculos não afrouxa.
4. **Dobradiça de metal, cravada a quente** com ferro de solda (como nos óculos de acetato). Ou presa com **insertos de latão M2** + parafuso.
   - Insertos M2: ~US$7–19 por 100 unidades. Instale com o ferro na temperatura de impressão + 10 °C [fonte: Prusa/CNC Kitchen].
   - Ganho: a dobradiça passa a aguentar puxões de 400 N.
   - A melhor fonte barata de dobradiça: um **óculos velho ou de camelô**. Tire as dobradiças com mola e os parafusos M1,2–M1,4.
5. **Alma de arame de aço de 0,8–1 mm dentro da haste**.
   - Desenhe um canal de 1,2 mm, ou pause a impressão e coloque o arame (corda de aço de violão ou arame inox).
   - Ganho: dá para ajustar a curva da orelha, e a haste fica segura se rachar.
6. **Pontas das hastes e apoio de nariz em TPU** (opcional).
   - Ganho: conforto. Não escorrega com suor.
7. **Acabamento barato:**
   - Lixa d'água 220 → 400 → 800.
   - Depois, primer + tinta spray preta fosca com proteção UV. Pinte os detalhes ciano por último.
   - "VAMTECH" gravado com **0,6–0,8 mm de profundidade**, para não sumir com a lixa e a tinta.
   - Uma textura leve na superfície também esconde as linhas de camada [fonte: Formlabs].
   - **Não use epóxi nas partes que encostam na pele.** Se usar em outro lugar, espere curar 7 dias e use luvas de nitrila.
8. **Ótica do HUD em plástico (acrílico/PC), nunca em vidro.**
   - Ganho: segurança. Se o óculos levar uma pancada, não sai caco de vidro perto do olho.
9. **Fazer de graça:** se morar em São Paulo, a **rede Fab Lab Livre SP** é pública e gratuita. Tem "Agenda Livre" uma vez por semana, ou agendamento de projeto levando seu material. Aceita quem tem 12 anos ou mais [fonte: Prefeitura de SP]. Em outras cidades, procure makerspaces de escolas técnicas e universidades.
10. **Regra para a VAMIA:**
    - Criar uma habilidade simples: "nunca deixe o óculos no carro".
    - Se o sensor (o IMU geralmente tem termômetro) ler mais de 45 °C, avisar e desligar a carga.
    - Ganho: protege a bateria e a armação.

### DEPOIS (upgrade barato)
1. **ASA no lugar do PETG** (~R$110/kg), se a impressora tiver tampa ou caixa fechada.
   - Ganho: aguenta 90–100 °C, é o melhor com sol e aceita alisamento com vapor de acetona (fica brilhante, tipo injetado).
   - Acetona é **muito inflamável** (pega fogo a −20 °C). Faça ao ar livre, longe de chama, com máscara para vapores.
   - O vapor também derrete os detalhes finos.
2. **Mandar fazer em nylon PA12 MJF** (JLC3DP/PCBWay ou o agregador Craftcloud).
   - É o mesmo processo de marcas de óculos impressos. HDT de 175 °C, resistente, aceita insertos. Pode ser tingido de preto.
   - Preço: a JLC3DP anuncia a partir de **US$1 por peça**. Some o frete e o ICMS (17–20%).
   - O imposto federal de importação para pessoa física até US$50 em sites do Remessa Conforme foi zerado em 2026 (Lei 15.502/2026). Mas há notícias contraditórias, e a JLC pode não estar no programa: aí paga **60%**. **Confira na hora de pagar.**
   - Ganho: a armação "final" fica com cara de produto, por talvez R$60–200 no total [estimativa].
3. **2 varetas de carbono de 1 mm** nas laterais das hastes, se elas ficarem moles.
   - Ganho: rigidez ×4,7.

### NÃO VALE A PENA (para a v1)
- **PC (policarbonato)**: difícil de imprimir (empena e precisa de 260–300 °C), e frágil quando tem entalhe. O ganho de calor é inútil por causa da bateria.
- **PA-CF / PETG-CF**: gasta o bico de latão da impressora do parente (precisa de bico endurecido), solta pó irritante ao lixar e cedeu com o tempo mesmo com fibra. É caro.
- **Nylon comum em FDM**: absorve suor e fica mole. Precisa de secador.
- **Dobradiça 100% de plástico impressa**: a conta mostra que ela recebe 33 N o tempo todo e 400 N num puxão.

---

## 5) O que é ficção ou caro demais, e por quê
- **Armadura "nano" que muda de forma (tipo Mark 50)**: os metais com memória de forma e os polímeros que mudam de forma existem. Mas precisam de calor ou eletricidade fortes, são lentos e não fazem uma armação inteira se montar sozinha. É ficção nesse nível.
- **Liga de titânio-ouro impressa em casa**: impressão de metal (SLM) existe. O CTI Renato Archer, do governo, oferece esse serviço, mas para a indústria. Uma armação de titânio impressa sai na casa das centenas a milhares de reais. É caro demais para a v1.
- **Fibra de carbono "contínua" como a das indústrias**: precisa de impressoras especiais (tipo Markforged), que custam dezenas de milhares de reais. A vareta de R$ poucos reais dá 80% do ganho.
- **"Plástico que nunca deforma"**: não existe. Todo plástico cede com calor e tempo. A solução real é o metal nos pontos de força (dobradiça e alma) + não deixar no carro.
- **Laboratório do Stark em casa**: o equivalente realista é impressora + ferro de solda + lixa + um Fab Lab gratuito. Isso já faz 90% do que o VAMTECH precisa.

---

## 6) Fontes (URLs)
- Estudo ASU/UCSD carro no sol (2018): https://news.asu.edu/20180516-discoveries-asu-study-hot-cars-can-hit-deadly-temperatures-within-one-hour
- Ficha Bambu PLA Basic: https://cdn.shopify.com/s/files/1/0380/5149/files/Bambu_PLA_Basic_Technical_Data_Sheet.pdf
- Bambu PETG HF (loja e ficha): https://eu.store.bambulab.com/en-ro/products/petg-hf
- Ficha Bambu ASA: https://polyalkemi.no/wp-content/uploads/2024/01/Bambu_ASA_Technical_Data_Sheet.pdf
- Ficha Bambu PAHT-CF: https://cdn.shopify.com/s/files/1/0380/5149/files/Bambu_PAHT-CF_Technical_Data_Sheet.pdf
- Ficha Bambu TPU 95A: https://cdn.shopify.com/s/files/1/0645/5876/0155/files/Bambu_TPU_95A_Technical_Data_Sheet.pdf
- Polymaker, dados resumidos: https://wiki.polymaker.com/polymaker-products/polymaker-filaments/technical-data-at-a-glance
- Ficha Polymaker PolyLite PC: https://polymaker.com/wp-content/uploads/lana-downloads/PolyLite-PC_TDS_EN_V5.4.pdf
- Ficha Polymaker PolyLite ASA: https://polymaker.com/wp-content/uploads/lana-downloads/PolyLite_ASA_TDS_EN_V5.4.pdf
- Omnexus, HDT de plásticos: https://omnexus.specialchem.com/polymer-property/heat-deflection-temperature-of-plastics
- Hausler et al. 2024, fluência em FDM (DOI 10.1515/eng-2024-0084): https://www.degruyterbrill.com/document/doi/10.1515/eng-2024-0084/html
- Fluência em PETG (Polymers 2025): https://www.mdpi.com/2073-4360/17/15/2075
- Envelhecimento de polímeros de impressão 3D: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8659210/
- Degradação de amostras impressas (MDPI 2023): https://pmc.ncbi.nlm.nih.gov/articles/PMC10146359/
- UV-A em PLA (Frontiers 2026): https://www.frontiersin.org/journals/materials/articles/10.3389/fmats.2026.1970660/full
- Hidrólise de PLA: https://www.canr.msu.edu/news/hydrolytic-degradation-of-poly-lactic-acid
- Umidade em nylon (Polymaker): https://wiki.polymaker.com/printing-tips/post-processing/moisture-conditioning
- Umidade em nylon (Georgia Southern): https://scholars.georgiasouthern.edu/en/publications/influence-of-filament-moisture-on-3d-printing-nylon/
- Alergia a epóxi (DermNet): https://dermnetnz.org/topics/allergy-to-epoxy-resin
- Ficha de segurança XTC-3D: https://cdn.shopify.com/s/files/1/0389/3729/files/XTC-3D-MSDS.pdf
- Segurança no alisamento com acetona: https://qidi3d.com/blogs/print-lab/acetone-smoothing-abs-guide
- Insertos M2 (Prusa/CNC Kitchen): https://www.prusa3d.com/product/heat-set-inserts-m2-short-100-pcs/
- Guia de furos para insertos: https://qidi3d.com/blogs/guides/heat-set-inserts-3d-prints
- Formlabs, óculos impressos: https://formlabs.com/blog/3d-printed-glasses-frames-eyewear/
- Óculos impresso com dobradiça de metal: https://www.myminifactory.com/object/3d-print-designitwright-wright-modulation-two-v2-hinge-redesign-27046
- Óculos impresso de uma peça só (4TU): https://www.4tu.nl/du/projects/one-part-compliant-eyeglass-frame
- Printables, armação 3DBK: https://www.printables.com/model/203781-3dbk-frames
- ISO 12870:2024: https://www.iso.org/standard/75916.html
- Peso de armações (Warby Parker): https://www.warbyparker.com/learn/lightest-eyeglass-frames
- JLC3DP, PA12 MJF: https://jlc3dp.com/pt/help/article/PA12-HP-Nylon
- Comparativo de serviços online (All3DP, 2026): https://all3dp.com/pt/1/melhor-servico-de-impressao-3d-online/
- Cronoshare, preços no Brasil: https://www.cronoshare.com.br/quanto-custa/impressao-3d e https://www.cronoshare.com.br/servicos/impressao-3d
- Fab Lab Livre SP: https://prefeitura.sp.gov.br/web/inovacao/w/inclusao_digital/194463
- Serviço de impressão em metal (gov.br / CTI): https://www.gov.br/pt-br/servicos/solicitar-servico-de-impressao-3d-de-materiais-metalicos-e-experimentais-cti-renato-archer
- Preços de PETG: https://www.mercadolivre.com.br/p/MLB31002299 e https://www.terabyteshop.com.br/produto/44798/filamento-3d-brothers-petg-premium-175mm-1kg-com-carretel-preto-3db-petg-preto-1kg
- Preços de ASA/ABS: https://lista.mercadolivre.com.br/abs
- Remessa Conforme / Lei 15.502/2026: https://www.dhl.com/discover/pt-br/assuntos-regulatorios/remessa-conforme e https://forbes.com.br/forbes-money/2026/09/taxa-das-blusinhas-veja-como-ficam-as-compras-internacionais/

**Limites desta pesquisa:**
- O acesso direto às páginas estava bloqueado. Os números vêm dos trechos que a busca mostrou.
- Não achei: dados de PETG com suor artificial, preço por grama dos serviços brasileiros, preço de vareta de carbono de 1 mm no Brasil, nem os valores exatos da ISO 12870.
