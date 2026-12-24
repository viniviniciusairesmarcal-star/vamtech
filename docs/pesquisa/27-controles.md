# 27 — Como controlar o VAMTECH sem pegar o celular

Pesquisa de dezembro de 2026. Preços em reais com câmbio aproximado de US$ 1 ≈ R$ 5,50 (confira o câmbio do dia). Quando um número é estimativa minha, e não vem de uma fonte, está escrito "estimativa".

## 1) Resumo em 5 linhas

1. O melhor controle para o VAMTECH agora é **grátis**: dar mais funções aos 2 botões (clique, duplo clique, segurar, os dois juntos) e usar o **IMU que já está no projeto** para gestos de cabeça (acenar = sim, balançar = não, olhar para cima = acordar a tela).
2. Gestos de cabeça funcionam bem (cerca de 95% de acerto em óculos de verdade), mas **erram mais andando**. Por isso só devem valer depois de um "portão" (aperto de botão ou pergunta na tela).
3. O ESP32-C6 **não tem toque capacitivo embutido**. Uma faixa de toque na haste exige um chip extra (TTP223 custa poucos reais), e cabelo molhado, suor ou chapéu causam toques falsos.
4. Um anel Bluetooth barato (R$ 15–70) pode virar controle remoto, mas o PWA **não consegue ler esse anel** pelo Web Bluetooth. Quem tem que ler é o ESP32 dos óculos, e só se o anel for BLE (o C6 não fala Bluetooth clássico).
5. Pulseiras de EMG (como a da Meta) e sensores de piscada/EOG são reais, mas **caros ou pouco práticos** para este projeto. Ficam para o futuro.

## 2) O que existe de verdade (com números)

### 2.1 Como os óculos comerciais fazem

- **Google Glass:** touchpad na haste (tocar, deslizar para frente e para trás, deslizar para baixo = voltar). Também acorda quando você **levanta a cabeça**, e o ângulo é ajustável. Ao lado da tela havia um **sensor de luz que vê a pálpebra**, usado para detectar se os óculos estão no rosto e para piscadas fortes ("winks"). O suporte do Google avisa que a piscada precisa ser proposital, porque uma piscada rápida pode não ser vista.
- **Guia do Google para óculos com IA (Android XR):** tocar = confirmar; deslizar = navegar; **deslizar para baixo = voltar**; tocar e segurar = chamar a IA; dois dedos = volume. As regras de design são: gestos curtos e discretos; poucos gestos para decorar; **sempre ter uma saída imediata**; dar retorno na hora; permitir desfazer; avisar antes de ações importantes; e deixar o foco inicial na ação "barata" (aceitar), não na "cara" (recusar).
- **Even Realities G1** (óculos com HUD parecido com o VAMTECH): faixa de toque na ponta das hastes. Segurar = IA ou nota de voz; **duplo toque = sair**; triplo = mudo. O painel aparece quando você **inclina a cabeça para cima**, e o ângulo é configurado no app. Um analista contou que precisou reajustar esse ângulo várias vezes.
- **Brilliant Labs Frame:** não tem botão de toque. Usa o **acelerômetro com detecção de batidinha** (você bate no óculos). Isso mostra que dá para ter um "botão" sem nenhuma peça extra.
- **Ray-Ban/Oakley Meta:** touchpad capacitivo na haste. A própria Oakley avisa que **cabelo molhado, capacete, chapéu e acessórios podem ser lidos como toques falsos**. A solução que ela sugere é desligar o gesto de "tocar e segurar".
- **Meta Ray-Ban Display + Neural Band:** pulseira de EMG que lê sinais elétricos dos músculos do pulso. Custou **US$ 799 junto com os óculos** no lançamento (EUA, 30/09/2025). A pulseira dura 18 h e os óculos cerca de 6 h.

### 2.2 Toque capacitivo

- **ESP32-C6: 0 canais de toque.** O ESP32 tem 10, e o S2 e o S3 têm 14. Os documentos da Espressif sobre toque cobrem ESP32, S2, S3, P4 e H4, e não citam o C6.
- **TTP223** (1 tecla): **1,5 µA** típico (máximo 3 µA) em modo econômico, a 3 V. Responde em **até 60 ms no modo rápido** e **até 220 ms no econômico**. Depois de um toque, fica cerca de 12 s no modo rápido. Lotes de 10 módulos custam por volta de US$ 6,50 no exterior.
- **CAP1188** (8 teclas, com proximidade): **50 µA** em espera com 1 sensor; 5 µA em sono profundo.
- **MPR121** (12 teclas): placa da Adafruit a **US$ 7,95**.
- **Água e suor:** uma gota muda a capacitância quase como um dedo. A Texas Instruments diz que a diferença entre toque e gota é pequena. A solução profissional é um **"escudo ativo"** (driven shield), uma trilha em volta do sensor que recebe o mesmo sinal. O TTP223 não tem isso. CAP1188 e MPR121 têm ajustes de sensibilidade, mas o escudo ativo de verdade aparece em chips mais caros.

### 2.3 Gestos de cabeça com IMU

- **GlassGesture** (Google Glass, conferência INFOCOM 2016): cerca de **96% de acerto**. Sentado e com gesto normal: 97% de acertos e **2,4% de falsos**. **Andando:** 94,9% de acertos e **4,6% de falsos**. Gestos "miúdos": 92,9% de acertos e 5,7% de falsos.
- **Kapoor e Picard (MIT, 2001)**, usando câmera e não IMU: 78,5%. Isso mostra que o IMU preso na cabeça funciona melhor que olhar de fora.
- Uma patente do Google observa que as pessoas inclinam a cabeça **5–10° para cima** para olhar uma tela que fica acima do olho. Isso ajuda a escolher o ângulo de "acordar".
- Um estudo antigo de óculos para lojas mostrou até **33% de falsos** quando só o IMU decidia, e ficar parado era confundido com andar. Ou seja: **sem cuidado, andar estraga tudo**.
- **Batida de dentes** (STEALTHsense, 2024): com acelerômetros no apoio do nariz, chegou a **93%** em 21 pessoas. É curioso, mas ainda é pesquisa.

**Chips de IMU:**

| IMU | Consumo | Observação |
|---|---|---|
| MPU-6050 | giroscópio 3,6 mA; acelerômetro 500 µA; modo econômico 10 µA (1 Hz) a 70 µA (20 Hz) | **fora de linha**; o fabricante indica o ICM-42670-P como substituto |
| LSM6DS3TR-C | cerca de 0,9 mA com acelerômetro e giroscópio ligados | tem **toque e duplo toque embutidos** |

**Preços no Brasil:** MPU-6050 (GY-521) de R$ 13 a R$ 24; LSM6DS3 por cerca de R$ 27 (importado).

### 2.4 Anel e pulseira Bluetooth

- **Anéis "de TikTok"** (passar páginas e vídeos) custam de **US$ 2 a 13** no exterior. Eles funcionam como teclado ou mouse Bluetooth (perfil HID).
- **O Web Bluetooth bloqueia o serviço HID (0x1812) por segurança.** Por isso o PWA da VAMIA **não consegue ler o anel diretamente**. O Android liga o anel como teclado, mas teclas de volume e mídia normalmente não chegam à página web.
- **O ESP32 pode ser "host HID":** a Espressif tem o exemplo `esp_hid_host`, e existe um componente de terceiros (blekbdhost) que lista o ESP32-C6. Mas o **C6 só tem BLE**. Se o anel usar Bluetooth clássico, não funciona.
- **PineTime:** relógio de código aberto por **US$ 26,99** (preço comunitário), com tela de toque, botão e acelerômetro. Dá para criar firmware próprio e falar com o PWA por um serviço BLE próprio, que **não é bloqueado**.

### 2.5 EMG (sinais elétricos dos músculos)

- **Meta (revista Nature, 2025):** pulseira com eletrodos secos, **16 canais, 2.000 amostras por segundo, ruído de 2,46 µV**. A rede foi treinada com dados de **milhares de pessoas**. Resultados: mais de 90% de acerto em pessoas novas; escrita à mão no ar a **20,9 palavras/min**; 0,88 gestos por segundo.
- **Mudra Band/Link:** de **US$ 199 a 349**.
- **MyoWare 2.0:** sensor de 1 canal por **US$ 43,50**. Precisa de eletrodos com gel, e ele só diz "quanta força" o músculo faz, sem reconhecer gestos.

### 2.6 Piscada e EOG (sinal elétrico do olho)

- **JINS MEME:** óculos com 3 eletrodos de metal (ponte e apoios do nariz). Detectam piscadas com alta especificidade (um pôster relatou **0 piscada falsa**), mas não conseguem medir bem para onde o olho converge (o foco em perto ou longe).
- **Sensor infravermelho em óculos (estudo de 2014):** viu 100% das piscadas olhando para frente, mas teve **47% de erro ao olhar para baixo**. Caretas e óculos tortos também atrapalham.
- **Sensor capacitivo sem contato (2022):** piscada proposital com 93% de precisão e 94% de acerto.
- **AD8232** (módulo feito para ECG) pode ser adaptado para EOG, mas precisa de filtro extra e de **eletrodos colados no rosto**.

### 2.7 Placa do VAMTECH e impostos

- **XIAO ESP32-C6:** cerca de 15 µA em sono profundo e 2,5 mA em sono leve, segundo a Seeed. Carrega a bateria a 100 mA.
- **Impostos:** desde 13/05/2026, compras internacionais de até **US$ 50 não pagam o imposto federal de 20%**, mas pagam **ICMS de 17–20%**. Acima de US$ 50 o imposto é bem maior. Há notícias de que o modelo pode mudar em 2027.

## 3) Cálculos

**Premissa (estimativa):** com o HUD ligado e o BLE conectado, o óculos gasta em média uns **30 mA**. Com a bateria de 200 mAh: 200 ÷ 30 = **6,7 horas**. Abaixo está quanto cada controle tira desse tempo.

| Controle | Corrente extra | Novo tempo | Perda |
|---|---|---|---|
| 2 botões (interrupção) | ≈ 0 (só 73 µA enquanto aperta: 3,3 V ÷ 45 kΩ) | 6,7 h | 0 |
| 3× TTP223 econômico | 3 × 1,5 µA = 4,5 µA | 6,7 h | menos de 1 min |
| CAP1188 em espera | 50 µA | 6,66 h | cerca de 1 min |
| IMU só acelerômetro, 20 Hz | 70 µA | 6,65 h | cerca de 1 min |
| IMU LSM6DS3 (acel. + giro) | 0,9 mA | 6,47 h | **cerca de 12 min** |
| MPU-6050 com giroscópio sempre ligado | 3,6 mA | 5,95 h | **cerca de 43 min** |
| Anel BLE (2ª conexão no ESP32) | cerca de 0,3 mA (estimativa) | 6,6 h | cerca de 4 min |
| EOG com AD8232 + leitura constante | cerca de 1,2 mA (estimativa) | 6,42 h | cerca de 15 min |

Conta de exemplo: 200 ÷ (30 + 3,6) = 5,95 h. Isso dá 0,72 h a menos, ou **43 minutos**.
**Conclusão:** deixe o giroscópio desligado e ligue só quando o HUD estiver aberto ou esperando uma resposta. O acelerômetro econômico acorda o resto.

**Acordar o processador:** ler o IMU 50 vezes por segundo, gastando 1 ms a 20 mA cada vez, dá 50 × 0,001 × 20 = **1 mA** de média. Se o IMU guardar as amostras na memória interna dele (FIFO) e o ESP32 ler só 2 vezes por segundo (2 ms cada): 2 × 0,002 × 20 = **0,08 mA**. É **12 vezes menos**. Use o FIFO.

**Por que deslizar com 2 TTP223 falha:** um dedo desliza na haste a uns 200 mm/s (estimativa: 30 mm em 0,15 s).
- Com 2 sensores a 12 mm de distância entre os centros: 12 ÷ 200 = **60 ms** entre um e outro.
- Mas o TTP223 pode demorar **até 60 ms** para responder. A ordem pode inverter e o "para frente" vira "para trás".
- Com centros a 20 mm: 100 ms, que fica melhor, mas ainda tem margem pequena. No modo econômico (220 ms) não funciona.
- **Solução:** usar os 2 sensores como **"toque na frente" e "toque atrás"** (sem deslizar), ou usar MPR121/CAP1188 com 3 ou mais áreas, que leem todas juntas.

**Falsos positivos andando:** com 4,6% de falsos por movimento (GlassGesture) e, digamos, 10 movimentos fortes de cabeça por minuto ao caminhar (estimativa): 10 × 0,046 × 60 = **cerca de 28 ações erradas por hora**. Inaceitável.
- **Com portão:** a cabeça só vale numa janela de 4 s depois de uma pergunta ou de um aperto de botão. O erro cai para cerca de **1 em 22 respostas** andando, e quase zero parado.
- Por isso o "sim" pela cabeça **nunca** pode disparar algo grave (ligar, apagar, enviar) sem confirmação.

**Cabe no microcontrolador?**
- Guardar 1 s de dados: 50 amostras × 6 eixos × 2 bytes = **600 bytes**.
- Comparar com um gesto gravado (DTW): uma tabela de 50 × 50 = 2.500 contas. Com cerca de 10 ciclos cada, dá 25 mil ciclos ÷ 160 MHz = **0,16 ms**. Cabe com folga.

**Quantos comandos os botões dão:** 2 botões × (clique, duplo, segurar) = 6, mais "os dois juntos" e "os dois segurados" = **8 comandos**, sem peça nova.
- O custo é a espera: para saber se foi clique simples, é preciso esperar uns 300 ms para ver se vem o segundo clique. Por isso, ações rápidas (como "próximo") devem ir no botão que **não** usa duplo clique, ou aceitar esse pequeno atraso.

**Pulseira Mudra no Brasil (estimativa):** US$ 199 × 5,5 = R$ 1.094. Imposto de importação de 60% menos US$ 20: R$ 547. Somando dá R$ 1.641, e com ICMS de 20% "por dentro" (1.641 ÷ 0,8) chega a **cerca de R$ 2.050**.


## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### 4.1 Gramática completa de controle (proposta)

**Peças:** Botão E (esquerdo, IA), Botão D (direito, HUD), cabeça (IMU) e voz. Opcional: toque duplo na haste.

**Botões:** devem ficar **na borda de baixo da haste**, uns 2–3 cm atrás da dobradiça, um pouco afundados. Assim você não aperta sem querer quando ajeita os óculos pela frente.

**Telas:** Repouso (HUD apagado) → Painel (hora, bateria, avisos) → Lista (avisos, menu) → Leitura (texto longo) → VAMIA (ouvindo ou respondendo) → Pergunta (Sim/Não) → SOS.

**Gestos que valem em todas as telas**

| Gesto | O que faz |
|---|---|
| D clique | Repouso: acende o Painel. Nas outras telas: **próximo/descer** |
| D duplo | **Voltar / desfazer** (sempre a mesma coisa, em qualquer tela) |
| D segurar 0,8 s | Menu rápido (brilho, silêncio, bateria) |
| E segurar | **Falar com a VAMIA** enquanto segura, como walkie-talkie. Solta = envia |
| E clique | Repetir a última resposta ou ler o item da tela |
| E duplo | Parar a VAMIA (cancela a fala ou a ação em andamento) |
| E + D segurar 3 s | **SOS:** contagem de 5 s na tela. Qualquer botão cancela |
| Olhar para cima 0,5 s (15–20° acima do neutro) | Acender o Painel. Pode desligar nas configurações |

**Gestos que valem só quando a tela pede (o "portão" de 4 s)**

| Tela | Cabeça | Botão equivalente |
|---|---|---|
| Pergunta Sim/Não | Acenar = sim; balançar = não | D clique = sim; E duplo = não |
| Lista | Inclinar para o lado e segurar = rolar | D clique = descer |
| Leitura | Inclinar = rolar texto; acenar = página seguinte | D clique |
| VAMIA respondendo | Balançar = "pare" | E duplo |

**Regras de segurança e de recuperação de erro**

1. **Retorno na hora:** todo gesto reconhecido mostra um ícone pequeno no HUD em menos de 100 ms. Se tiver fone conectado, toca um som curto pelo celular.
2. **Sempre um botão para cada gesto de cabeça.** A cabeça é atalho, nunca o único caminho.
3. **Desfazer:** depois de qualquer ação, aparece "Feito — D duplo desfaz" por 5 s.
4. **Pergunta sem resposta em 8 s = "não"**, que é a opção segura. A exceção é o SOS: se a contagem terminar, ele envia, como no SOS dos celulares. Depois disso a VAMIA fala "SOS enviado" ou "SOS cancelado".
5. **Ajuda depois de 2 gestos não entendidos seguidos:** a tela mostra "Use D = sim, E = não".
6. **Travamento automático:** se o IMU perceber que os óculos estão parados, de cabeça para baixo ou fora do rosto, os botões e gestos são ignorados. Isso evita ações sem querer no bolso ou na mesa.
7. **Andando:** quando o IMU detectar passos (balanço de 1,5–2,5 Hz), os limites dos gestos de cabeça sobem uns 50%. Se mesmo assim errar, basta usar o botão.
8. **Ações graves pedem dois passos:** ligar, enviar mensagem ou apagar sempre pedem "sim" + "sim", ou um botão.
9. **Microfone só com o botão segurado**, nunca ligado o tempo todo. Isso protege a privacidade de quem está perto (LGPD). Não grave nem guarde a voz dos outros.

**Algoritmo simples de cabeça para o ESP32** (os números são pontos de partida para ajustar):

- **Neutro:** a média dos ângulos nos 2 s depois de ligar, recalculada devagar.
- **Aceno (sim):** a velocidade de giro para frente passa de **+60°/s** e depois de **−60°/s** em até 600 ms, com amplitude de pelo menos 10°.
- **Balanço (não):** a velocidade de giro para os lados troca de sinal pelo menos 2 vezes em até 800 ms, cada vez acima de 60°/s.
- **Inclinar:** inclinação lateral acima de 15°, parada por 0,5 s.
- **Olhar para cima:** inclinação para cima acima de 15–20°, parada por 0,5 s.
- Depois, se quiser, dá para gravar os gestos do próprio dono e comparar com DTW, que custa só 0,16 ms.

### 4.2 Ranking

**AGORA (grátis ou até R$ 100)**

| # | O quê | Custo | Ganho esperado |
|---|---|---|---|
| 1 | Gramática dos 2 botões acima (só software) | R$ 0 | De 2 para **8 comandos** confiáveis; voltar e desfazer em qualquer tela; SOS seguro |
| 2 | Gestos de cabeça **com portão** usando o IMU do projeto, giroscópio só quando preciso, leitura por FIFO | R$ 0 | Responder sim/não sem as mãos; cerca de 95% de acerto; perde só cerca de 12 min de bateria (LSM6DS3) |
| 3 | Olhar para cima = acordar o Painel (como Glass e Even G1) | R$ 0 | Ver a hora e os avisos sem tocar em nada |
| 4 | Voz com botão (segurar E) e **lista curta de comandos** mostrada na tela para confirmar | R$ 0 | Contorna os 18% de erro do ouvido da VAMIA: com poucas palavras possíveis, fica bem mais fácil acertar (estimativa) |
| 5 | Trocar o IMU por um LSM6DS3TR-C (ou similar), caso o atual seja MPU-6050 | cerca de R$ 27 | Duplo toque na haste "de graça", 4 vezes menos consumo que o giroscópio do MPU-6050, e sai do chip fora de linha |
| 6 | 2 TTP223 + fita de cobre por dentro da haste (parede de PETG com até 1–1,5 mm), usados como **toque na frente / toque atrás**, sem deslizar | cerca de R$ 10–20 (estimativa) | Toque silencioso e discreto. Risco: suor, cabelo e chapéu. Deixe uma opção para desligar |

**DEPOIS (melhoria barata)**

| # | O quê | Custo | Ganho |
|---|---|---|---|
| 7 | Anel BLE barato lido pelo ESP32 (host HID) | R$ 15–70 | Controle escondido na mão, ótimo andando. **Antes, confira no app nRF Connect se o anel aparece como BLE** |
| 8 | MPR121 ou CAP1188 com 3–4 áreas, para deslizar de verdade | cerca de R$ 25–45 (estimativa) | Deslizar para frente/trás e rolar listas como no Glass |
| 9 | PineTime com firmware próprio (acelerômetro + botão + tela de toque) | cerca de R$ 150–200 com frete e ICMS (estimativa) | Controle no pulso, falando direto com o PWA, sem o bloqueio do HID |
| 10 | Experimento: batida de dentes pelo acelerômetro | R$ 0 | Divertido e discreto, mas é pesquisa (93% com sensor no nariz) |

**NÃO VALE (por agora):** EMG, EOG com eletrodos e sensor infravermelho de piscada. Veja a seção 5.

## 5) O que é ficção ou caro demais, e por quê

- **Controle "pela mente" como o do Tony Stark:** a pulseira da Meta **não lê a mente**. Ela lê sinais dos músculos do pulso. Para funcionar com qualquer pessoa, foram precisos 16 canais a 2.000 amostras por segundo, eletrodos secos de baixo ruído e dados de **milhares de pessoas**. Um projeto caseiro não tem esses dados. Comprar pronto (Mudra) sai por **cerca de R$ 2.000**, e a Meta só vende junto com óculos de US$ 799.
- **EMG caseiro:** o MyoWare custa US$ 43,50 por canal e usa eletrodo com gel descartável. Com 1 ou 2 canais você detecta "apertei o punho", não gestos finos. Ou seja: gasta mais que o óculos inteiro para fazer o que um botão faz.
- **EOG (olhos):** precisa de eletrodos encostados na pele o dia todo. O JINS MEME resolveu isso com apoios de nariz de metal feitos em fábrica. Em PETG impresso é difícil, e ainda gasta cerca de 15 min de bateria a mais.
- **Sensor infravermelho de piscada:** erra muito olhando para baixo (47% de erro num estudo), e piscar de propósito cansa. Além disso, uma luz infravermelha mirando o olho o dia todo precisa seguir normas de segurança dos olhos. **Não monte isso com LEDs fortes.** Se um dia testar, use só sensores prontos de baixíssima potência e por pouco tempo.
- **Sem limites de segurança:** nada de reconhecer rostos de estranhos, rastrear pessoas ou gravar escondido. Isso fere a LGPD e a confiança de quem está perto. Todos os controles deste relatório são só para o dono controlar os próprios óculos.

## 6) Fontes (URLs)

- Espressif, toque capacitivo (chips com suporte): https://docs.espressif.com/projects/esp-idf/en/v6.1/api-reference/peripherals/cap_touch_sens.html
- Comparação C6 × S3 (touch 0 × 14): https://www.atomic14.com/esp32/compare/esp32-c6-mini-1-vs-esp32-s3-mini-1/
- TTP223 (consumo e resposta): https://components101.com/ics/ttp223-single-channel-touch-detector-ic ; https://www.datasheetspdf.com/pdf/770045/TT/TTP223-BA6/1
- CAP1188: https://www.microchip.com/wwwproducts/en/CAP1188
- MPR121 Adafruit: https://www.adafruit.com/product/1982
- TI, escudo ativo contra água: https://ti.com/document-viewer/lit/html/TIDUE90/shield-sensor-electrodes-t5367504-12
- Microchip, driven shield: https://developerhelp.microchip.com/xwiki/bin/view/applications/touch-gesture/start-qtouch-capacitive-sensing-library/design-guides/ptc-driven-shield-guide/
- Oakley Meta, toques falsos: https://japan.oakley.com/store_customer/en/meta_qa.php
- Google, entradas em óculos com IA: https://developer.android.com/design/ui/ai-glasses/guides/interaction/inputs
- Google Glass, Head Wake Up e sensor de piscada: https://support.google.com/glass/answer/3064184?hl=en ; https://support.google.com/glass/answer/3079855
- Patente Google (inclinação de 5–10°): https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9285872
- Even Realities G1: https://support.evenrealities.com/hc/en-us/articles/9859246563471-User-guide ; https://www.engadget.com/wearables/even-realities-g1-review-limited-but-effective-smart-glasses-140059586.html
- Brilliant Labs Frame (batidinha pelo acelerômetro): https://docs.brilliant.xyz/frame/hardware
- GlassGesture (INFOCOM 2016): https://www.cs.wm.edu/~syi/publications/infocom16_1.pdf
- Kapoor e Picard (2001): https://vismod.media.mit.edu/pub/tech-reports/TR-544-ABSTRACT.html
- HeadGesture (IMWUT 2018): https://api.crossref.org/works/10.1145%2F3287076
- Óculos em lojas (até 33% de falsos): https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ThirdEye-Mobicom2014.pdf
- Batida de dentes: https://arxiv.org/abs/2408.11346
- MPU-6050 (consumo e fim de linha): https://invensense.tdk.com/?p=559
- LSM6DS3TR-C: https://st.com/en/mems-and-sensors/lsm6ds3tr-c.html
- Web Bluetooth bloqueia o HID: https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2017Jan/0056.html ; https://chromium.googlesource.com/chromium/src/+/cff8ad5/content/browser/bluetooth/bluetooth_blocklist.cc
- ESP-IDF, host HID: https://docs.espressif.com/projects/esp-idf/en/stable/api-reference/bluetooth/esp_hidh.html ; https://components.espressif.com/components/tinyalg/blekbdhost/examples/idf_quickstart
- Anéis BLE (preços nos EUA): https://www.walmart.com/ip/14880712728
- PineTime: https://pine64.org/devices/pinetime/ ; https://www.notebookcheck.net/PINE64-releases-a-consumer-version-of-the-PineTime-its-US-26-99-smartwatch.551213.0.html
- Meta, Nature 2025: https://repository.cshl.edu/id/eprint/42049/1/10.1038.s41586-025-09255-w.pdf ; https://ai.meta.com/blog/open-sourcing-surface-electromyography-datasets-neurips-2024/
- Meta Ray-Ban Display (preço e bateria): https://about.fb.com/news/2025/09/meta-ray-ban-display-AI-glasses-emg-wristband/ ; https://www.uploadvr.com/meta-ray-ban-display-glasses-officially-announced/
- Mudra: https://www.t3.com/news/this-gesture-controlled-apple-watch-band-means-you-can-ditch-the-tv-remote-forever ; https://cybernews.com/gadgets/mudra-link-hand-gesturing-wristband-review/
- MyoWare 2.0: https://www.sparkfun.com/myoware-2-muscle-sensor.html
- JINS MEME (EOG): https://pmc.ncbi.nlm.nih.gov/articles/PMC10277275 ; https://zenodo.org/records/3877987/files/Poster_ICAMPAM19_EOG_v2.pdf
- Óculos com infravermelho para piscada: https://pubmed.ncbi.nlm.nih.gov/24699708
- Piscada por capacitância: https://arxiv.org/pdf/2211.05541
- AD8232 para EOG: https://seer.ufrgs.br/index.php/rita/article/download/150325/100182/717935
- XIAO ESP32-C6: https://wiki.seeedstudio.com/xiao_esp32c6_getting_started
- Preços MPU-6050/LSM6DS3 no Brasil: https://lista.mercadolivre.com.br/mpu
- Imposto de importação 2026: https://www12.senado.leg.br/noticias/materias/2026/05/13/medida-provisoria-zera-taxa-das-blusinhas-para-importacoes-de-ate-us-50 ; https://www.santander.com.br/blog/taxacao-produtos-importados

**Observação:** várias páginas (arXiv, Mercado Livre, artigos em PDF) não abriram neste ambiente. Os números delas vêm dos resumos das buscas, não da leitura completa. Os preços brasileiros dos módulos TTP223, MPR121 e do anel são estimativas: confira antes de comprar.
