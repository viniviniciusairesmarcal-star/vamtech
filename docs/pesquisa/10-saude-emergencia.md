# 10 — Saúde e emergência no VAMTECH/VAMIA ("a armadura que cuida do Tony")

> Pesquisa feita em 23/12/2026. Os números vêm de artigos, manuais de fabricante e sites oficiais (lista no fim).
> Preços em R$ são **estimativas**: não consegui abrir lojas brasileiras nesta pesquisa. Confira antes de comprar.

**Aviso importante:** o VAMTECH e a VAMIA **não são aparelhos médicos**. Eles podem ajudar e avisar. Eles **não** substituem médico, oxímetro registrado, nem o SAMU. Em emergência real, ligue **192**.

---

## 1) Resumo em 5 linhas

1. A coisa mais valiosa e **grátis** é usar bem o que o Android já tem: **SOS de Emergência** (apertar o botão liga/desliga 5 vezes) e as **Informações de emergência** (tipo sanguíneo, alergias, remédios).
2. O IMU que já está no projeto dá, **sem gastar nada**, detecção de queda, alerta de "cabeça caindo de sono" e lembrete de postura do pescoço.
3. O maior problema não é o sensor: é que um **app web (PWA) não roda com a tela desligada** e **não pode mandar SMS nem ligar sozinho**. Para socorro automático de verdade, um dia será preciso um pequeno app Android nativo (grátis, mas dá trabalho).
4. Batimento cardíaco por luz (sensor MAX30102) funciona bem na cabeça **parado**, mas piora com movimento. Vale como curiosidade de bem-estar, não como segurança.
5. Alarme falso é o inimigo nº 1: sempre usar contagem regressiva de 30 s com "Você está bem?" antes de avisar alguém, e **nunca ligar para o 192 sozinho**.

---

## 2) O que existe de verdade (com números)

### 2.1 Detecção de queda com sensor na cabeça
- **Óculos com sensor (2020, revista *Sensors*)**: um grupo fez óculos com acelerômetro + giroscópio + magnetômetro. Eles olham a "força" do movimento (aceleração RMS) e quanto a cabeça girou (ângulos de inclinação). Resultado em laboratório: **acertou 96,7% das quedas** e **98,3% das atividades normais não deram alarme**. Foi um teste pequeno, com quedas de mentira em colchão.
- **Aparelho auditivo com sensor (Lindemann, 2005)**: sensor atrás da orelha. Regra de 3 partes: aceleração lateral > **2 g**, velocidade antes do impacto > **0,7 m/s**, e pico total > **6 g**. Separou bem quedas de atividades normais, mas com pouquíssimas pessoas.
- **Regras clássicas (Bourke, 2007–2010)**: limiar de velocidade vertical de **−1,3 m/s**; junto com impacto e postura, chegou a 100% em laboratório e **0,6 alarme falso por dia** acordado.
- **Mundo real é bem pior**: quando 13 algoritmos de limiar foram testados em **quedas reais** de idosos (projeto FARSEEING/Bagalà 2012), a média de acerto caiu para **57%** (melhor: 83%), e houve de **3 a 85 alarmes falsos por dia**.
- **Uso longo real (idosos)**: sensor acertou **80%** das quedas, com **0,049 alarme falso por hora** (1 a cada ~20 h). Com ajuste no programa, caiu para **0,025/h**.
- **Relógios inteligentes** em quedas provocadas: **77% de acerto**, **99%** de atividades normais sem alarme.
- **Cabeça é bom lugar?** A cabeça balança menos que o pulso no dia a dia, o que ajuda. Mas revisões dizem que tronco/cintura ainda é o lugar mais preciso.

### 2.2 Batimento cardíaco por luz (PPG)
- **Sensor MAX30102** (Analog Devices/Maxim): LED vermelho 660 nm + infravermelho 880 nm + fotodetector. Tamanho do chip: **5,6 × 3,3 × 1,55 mm**. Consumo do chip: **0,6 mA** (típico) + corrente dos LEDs (programável de 0 a 50 mA, só em pulsos curtos). Desligado: **0,7 µA**. Fala I²C (endereço 0x57).
- **Preços encontrados (lá fora)**: módulo Cytron **US$ 6,24** (RobotShop); módulo DFRobot "Gravity" **US$ 21,90**. No Brasil, módulos genéricos costumam custar algo como **R$ 15–40** (estimativa, não confirmada).
- **Cabeça é melhor que pulso**: num estudo de 2026 com vários lugares do corpo, o **brinco** teve erro médio de **2,3 batimentos por minuto (bpm)**, contra **8,4 bpm no relógio**. Nariz e orelha também aguentam melhor o movimento que o dedo (estudo de óculos com PPG no nariz, 2012).
- **Movimento piora tudo**: em relógios, o erro em atividade é em média **30% maior** que parado (Bent et al., 2020). Em fone de ouvido, o erro pode subir até **~30%** em movimento.
- **Problemas nos óculos**: a armação escorrega na pele, cabelo entra entre sensor e pele, sol forte atrapalha.
- **Oxigenação (SpO2)**: oxímetros podem **errar para mais em pele escura** (a FDA abriu nova regra em janeiro de 2025 por causa disso). O MAX30102 caseiro **não é calibrado**. Não use SpO2 dele para decidir nada.

### 2.3 Sono ao volante / cansaço
- **Cabeça "pescando"**: estudo com acelerômetro na cabeça em simulador previu cochilos/batidas com **96%** de acerto (mas junto com câmera). Só acelerômetro: **80,6%** com 8 pessoas.
- **Piscada com luz infravermelha nos óculos**: óculos com par emissor/receptor IR detectaram **100% das piscadas olhando para frente**, mas deram **alarmes falsos olhando para baixo** (estudo JAMA 2014). Piscada normal dura **100–400 ms**.
- **PERCLOS** (porcentagem do tempo com olho mais de 80% fechado) é a medida mais usada. Um estudo marcou sonolência com **PERCLOS ≥ 0,3** ou olho fechado **≥ 2 s**. Mas não funciona igual para todo mundo.

### 2.4 Postura do pescoço
- Modelo de computador (Hansraj, 2014): a carga no pescoço sobe de **~4,5 kg** (cabeça reta) para **~12 kg a 15°**, **~18 kg a 30°**, **~27 kg a 60°**. É uma simulação, não medida em pessoas, mas a tendência é confirmada por outros estudos.

### 2.5 Calor
- **Índice de calor da NOAA** (fórmula de Rothfusz, erro ±0,7 °C): junta temperatura e umidade.
  - 27–32 °C: cuidado (cansaço).
  - 32–39 °C: muito cuidado (cãibra, exaustão).
  - 39–52 °C: perigo (insolação possível).
  - > 52 °C: perigo extremo.
  - No **sol direto**, somar até **~8 °C**.
- Sensor **SHT40** (Sensirion): 1,5 × 1,5 mm, umidade ±1,8%, consumo médio **0,4 µA** medindo 1 vez por segundo.

### 2.6 Emergência no Brasil
- **192 SAMU** (saúde), **193 Bombeiros** (fogo, resgate, acidente), **190 Polícia**. São **grátis**, funcionam **sem crédito** (precisa de chip). O **112** também funciona no celular.
- **Android SOS de Emergência** (Android 12+): apertar o botão liga/desliga 5 vezes → contagem → liga para emergência, manda localização para contatos, pode gravar vídeo. **Não funciona** em modo avião nem com Economia de bateria ligada. Samsung e Xiaomi têm versões próprias.
- **O que um PWA (app web) consegue no Android** (pesquisa em documentação do Chrome/W3C):
  - ✅ Pegar localização (GPS) **com a tela aberta**.
  - ✅ Abrir o discador com `tel:192` — **a pessoa precisa apertar "ligar"**.
  - ✅ Abrir o app de SMS com texto pronto (`sms:numero?body=...`) — **a pessoa precisa apertar "enviar"**. Em alguns celulares o texto não aparece; tem que testar.
  - ✅ Manter a tela ligada (Screen Wake Lock), vibrar, tocar som.
  - ❌ **Bluetooth com tela desligada / app em segundo plano**: hoje **não é possível** em nenhuma plataforma.
  - ❌ Notificação agendada com o app fechado (a "Notification Triggers API" do Chrome nunca foi lançada).
  - ❌ Mandar SMS ou ligar **sozinho**.
- Até um **app Android nativo** não pode ligar direto para número de emergência: o Android só deixa **abrir o discador** com o 192 (regra do próprio Android). Mas um app nativo **pode** mandar SMS automático para contatos (com permissão) e manter o Bluetooth ligado em segundo plano (serviço em primeiro plano).

### 2.7 Regras (ANVISA e LGPD)
- **ANVISA RDC 657/2022** (software como dispositivo médico): software que **diagnostica, monitora doença ou trata** é dispositivo médico e precisa de registro. Software de **bem-estar** (incentivar exercício, vida saudável) **fica fora**. Ou seja: a VAMIA deve dizer "lembrete", "estimativa", "bem-estar" — nunca "diagnóstico", "monitor cardíaco" ou "oxímetro".
- **LGPD**: dado de saúde é **dado pessoal sensível**. Como tudo fica no próprio celular, sem servidor, está no caminho certo. Nunca enviar esses dados para terceiros sem pedir. Nada de gravar outras pessoas escondido.

---

## 3) Cálculos

### 3.1 Física da queda
Tempo de queda: t = √(2h/g). Velocidade no chão: v = √(2gh). (g = 9,81 m/s²)
- Cabeça a 1,5 m: t = √(2×1,5/9,81) = **0,55 s**; v = √(2×9,81×1,5) = **5,4 m/s**.
- Cabeça a 1,0 m (sentado/agachado): **0,45 s**, **4,4 m/s**.

Conclusão:
- A fase de "queda livre" (sensor lendo perto de 0 g) dura uns 0,3–0,5 s. A **100 leituras por segundo** dá 30–50 amostras: suficiente. 50 por segundo também serve.
- O impacto passa de **6 g**. Então o IMU tem que estar configurado em **±16 g** (em ±2 g ele "satura" e não vê o pico).
- 5,4 m/s é bem acima do limite de 0,7 m/s de Lindemann → a regra pega quedas de pé com folga.

### 3.2 O problema dos alarmes falsos (o mais importante)
Usando 0,049 alarme falso por hora, 16 h acordado:
- 0,049 × 16 = **0,78 alarme falso por dia** → 0,78 × 365 = **286 por ano**.
- Se a pessoa tem, digamos, **1 queda forte por ano** e o sistema pega 80% dela: 0,8 queda real detectada.
- Chance de um alarme ser verdadeiro = 0,8 / (0,8 + 286) = **0,28%**. Ou seja: **99,7% dos alarmes seriam falsos**.
- Com contagem de 30 s e a pessoa cancelando 95% dos falsos: sobram 286 × 0,05 = **14 avisos falsos por ano** para os contatos. Chance de ser verdade sobe para 0,8 / (0,8 + 14) = **5%**.

Conclusão: **nunca ligar para o 192 automaticamente**. Primeiro "Você está bem?", depois contatos de confiança, e o humano decide chamar o SAMU. Para uma pessoa jovem, que cai pouco, os números são ainda piores (menos quedas reais).

### 3.3 Bateria do sensor de batimento
Bateria 200 mAh. Corrente média dos LEDs = corrente × duração do pulso × pulsos por segundo.
- 7 mA × 0,000411 s × 100/s = **0,29 mA** (LEDs) + 0,6 mA (chip) = **~0,9 mA**.
- Se os óculos já gastam ~20 mA: 200/20 = 10,0 h → com PPG ligado sempre: 200/20,9 = **9,6 h** (perde ~25 min).
- Se gastam ~30 mA: 6,7 h → **6,5 h**.
- Medindo só **30 s a cada 10 min**: 0,9 × 30/600 = **0,045 mA** → efeito quase zero.

Conclusão: o PPG não pesa na bateria. O problema dele é **espaço, contato com a pele e movimento**.

### 3.4 Índice de calor (fórmula da NOAA, convertida)
- 30 °C e 70% umidade → sensação **35 °C** (muito cuidado).
- 32 °C e 70% → **40 °C** (perigo).
- 35 °C e 50% → **41 °C** (perigo).
- 35 °C e 70% → **50 °C** (perigo, quase extremo).
Isso é **na sombra**. No sol, pode subir mais ~8 °C. Dias assim são comuns no verão brasileiro.

### 3.5 Segurança da luz infravermelha perto do olho (sensor de piscada)
Limite de longo prazo para a córnea (IEC 62471): cerca de **10 mW/cm²**.
Irradiância = intensidade ÷ distância².
- LED fraco (0,25 mW/sr) a 2 cm: 0,25 / 2² = **0,06 mW/cm²** → **160 vezes abaixo** do limite.
- LED de 1 mW/sr a 2 cm: **0,25 mW/cm²** → 40 vezes abaixo.
- LED forte (5 mW/sr) a 1,5 cm: **2,2 mW/cm²** → só 4 vezes abaixo. **Evitar**.
Regra: usar LED fraco, em pulsos curtos (ex.: 20 pulsos/s), corrente baixa. Mesmo assim, é um projeto para testar com cuidado.

### 3.6 Pescoço
Ângulo da cabeça vem do IMU (inclinação para frente). Regra sugerida: se a cabeça ficar **> 30° para baixo** por mais de **10 dos últimos 15 minutos**, mostrar lembrete no HUD. Custo de bateria: praticamente zero (o IMU já está ligado).

### 3.7 Bluetooth
Mandar dados brutos do IMU (6 eixos × 2 bytes × 100/s) = **1.200 bytes/s** — gasta bateria à toa. Melhor: os óculos **processam sozinhos** e mandam só eventos ("queda", "cochilo", "postura"). Muitos IMUs (ex.: LSM6DSO) já têm **detector de queda livre e de "acordar com movimento" dentro do chip**, o que deixa o ESP32 dormir mais.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (R$ 0 ou quase)

**1. Configurar o SOS do Android + Informações de emergência — R$ 0. Ganho: enorme.**
Ativar "SOS de emergência", cadastrar contatos, tipo sanguíneo, alergias, remédios. Desligar o "ligar automático" se der muito disparo sem querer. A VAMIA pode ter uma tela "Checklist de segurança" que guia o dono a fazer isso. É o socorro que funciona **mesmo com o PWA fechado**.

**2. Detecção de queda nos óculos + fluxo "Você está bem?" — R$ 0. Ganho: alto (se o app estiver aberto).**
- IMU em ±16 g, 50–100 leituras/s.
- Regra: (a) queda livre < 0,5 g por ≥ 0,15 s **ou** velocidade > 0,7 m/s; (b) impacto > 3–6 g; (c) depois, cabeça parada e deitada (ângulo mudou > 60°) por 5–10 s.
- Aí: HUD pisca "CAIU? Aperte um botão se está bem" + celular vibra e toca. **Contagem de 30 s**.
- Sem resposta: celular mostra tela grande vermelha com localização, botão "Avisar contatos" (SMS pronto com link do mapa) e botão "Ligar 192".
- Botão de **testar** e de **desligar** a função (ex.: para esportes, montanha-russa).

**3. Botão de pânico nos óculos — R$ 0. Ganho: alto.**
Segurar **os dois botões por 3 s** = modo SOS (mesmo fluxo acima, sem esperar queda). Mais confiável que voz, porque o reconhecimento de fala da VAMIA ainda erra ~18% das letras. Pode ter também palavra-chave "socorro" como **extra**, nunca como único caminho.

**4. Lembretes guardados nos próprios óculos — R$ 0. Ganho: médio.**
O PWA não consegue avisar com o app fechado. Mas o ESP32-C6 tem relógio: o celular passa a hora e a lista (água a cada 1 h, remédio às 8h e 20h) e **os óculos mostram no HUD** na hora certa, mesmo sem o celular. Para remédio importante, **usar também o alarme do relógio do Android** (a VAMIA pode lembrar o dono de configurar).

**5. Alerta de cochilo (cabeça "pescando") — R$ 0. Ganho: médio.**
IMU: cabeça cai para frente rápido (> 20° em < 1 s) e volta, várias vezes em poucos minutos → aviso forte + mensagem "Pare e descanse". **Atenção**: isto **não** torna seguro dirigir com sono. E enquanto dirige, o HUD deve ficar quase vazio para não distrair.

**6. Lembrete de postura do pescoço — R$ 0. Ganho: pequeno a médio (conforto).**
Regra da seção 3.6. Com opção de "não incomodar".

**7. Aviso de calor — R$ 0 (por enquanto).**
A VAMIA calcula o índice de calor (fórmula da seção 3.4) com temperatura e umidade que o dono digitar ou falar, e lembra de beber água e ir para a sombra. (Previsão do tempo pela internet violaria a regra "sem servidor", então fica de fora, a não ser que o dono mude a regra.)

### DEPOIS (upgrade barato)

**8. Mini motor de vibração ou buzzer nos óculos — ~R$ 3–10. Ganho: alto.**
Assim o aviso de queda/cochilo funciona **mesmo se o celular estiver longe ou com tela desligada**. Grita "AJUDA" com bipes para quem está perto.

**9. App Android "companheiro" nativo — R$ 0 em dinheiro, muitas horas de trabalho. Ganho: muito alto.**
Um app pequeno (feito no Android Studio, instalado direto no celular, sem loja) que: mantém o Bluetooth com os óculos **com a tela desligada**, e **manda SMS automático** com localização para 1–3 contatos se a pessoa não responder em 30–60 s. Continua tudo local, sem servidor. É a única forma de ajudar quem **desmaiou**. Ligar para o 192 continua precisando de um toque (regra do Android).

**10. Sensor de temperatura/umidade (SHT40 ou AHT20) — ~R$ 10–30. Ganho: médio.**
Na parte de fora da haste, longe da pele (o corpo esquenta o sensor). Dá índice de calor automático. Ainda assim erra no sol direto.

**11. Batimento cardíaco (MAX30102) — ~R$ 15–40 (+ ICMS 17–20% se importado; imposto federal até US$ 50 está zerado desde maio/2026, com mudança prevista para 2027). Ganho de segurança: baixo.**
- Melhor lugar: **clipe no lóbulo da orelha** ligado por fio fininho à ponta da haste (o módulo inteiro não cabe na plaqueta do nariz; só o chip nu caberia, e soldar ele é difícil).
- Medir **parado**, de vez em quando ("VAMIA, meu batimento"). Mostrar "estimativa".
- **Não** usar SpO2. **Não** prometer detectar ataque cardíaco.

**12. Sensor de piscada infravermelho — ~R$ 5–15. Ganho: médio, mas difícil.**
Projeto de pesquisa: LED IR fraco + fototransistor na armação, mirando a pálpebra. Precisa calibrar para cada rosto, tem alarme falso olhando para baixo, e precisa respeitar o limite de luz (seção 3.5). Só depois que o resto estiver funcionando.

### NÃO VALE A PENA (agora)
- **Ligar para o 192 automaticamente**: o Android não deixa, e alarmes falsos sobrecarregam o SAMU.
- **SpO2 "médico" com MAX30102**: sem calibração, pode errar mais em pele escura. Oxímetro de verdade precisa de registro na ANVISA.
- **Pressão arterial pela luz (PPG)**: ainda não é confiável nem em produtos caros.
- **ECG nos óculos**: exige eletrodos secos na pele e muito processamento; ganho pequeno para o custo.

---

## 5) O que é ficção ou caro demais, e por quê

- **JARVIS diagnosticando envenenamento no sangue do Tony em tempo real**: medir química do sangue precisa de agulha/laboratório. Nenhum óculos faz isso.
- **"Sua glicose está em 110" sem furar o dedo**: grandes empresas tentam há décadas; ainda não existe de forma confiável.
- **Armadura que "sabe" que é infarto e chama a ambulância sozinha**: até relógios caros só avisam ritmo irregular (com registro médico), e mesmo eles erram. Infarto pode acontecer com batimento normal.
- **Armadura que te leva voando ao hospital ou injeta remédio**: ficção, e perigoso. Nada de aplicar remédio automaticamente.
- **Reconhecer rosto de estranhos para "ver quem é perigoso"**: fora do projeto por segurança e pela LGPD (dado biométrico é sensível). Use só para o próprio dono.
- **Sensor perfeito, zero alarme falso**: não existe; até produtos de grandes marcas acertam ~77–80% das quedas reais. O jeito é o fluxo com contagem e confirmação.

---

## 6) Fontes (URLs)

Queda:
- Lin et al. 2020, óculos com IMU para queda (Sensors 20(20):5774): https://www.mdpi.com/1424-8220/20/20/5774 — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7600986/
- Lindemann et al. 2005, queda com sensor no aparelho auditivo: https://www.pubmed.gov/16411625/
- Bourke, limiar de velocidade vertical: https://pure.ul.ie/en/publications/fall-detection-through-vertical-velocity-thresholding-using-a-tri/
- Bourke 2010, velocidade+impacto+postura (cintura): https://pure.ul.ie/en/publications/evaluation-of-waist-mounted-tri-axial-accelerometer-based-fall-de/
- Bagalà et al. 2012, 13 algoritmos em quedas reais: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3353905/
- Sensibilidade e alarme falso em uso longo: https://pubmed.ncbi.nlm.nih.gov/25138139/
- Smartwatch em quedas provocadas: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8981002/
- Revisão de revisões sobre wearables e queda: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8591794/

Batimento / PPG:
- MAX30102 (fabricante): https://www.analog.com/en/products/max30102.html — datasheet: https://www.mouser.com/datasheet/2/256/maximintegratedproducts_MAX30102%20DS-1179649.pdf
- Preço Cytron MAX30102 (RobotShop): https://www.robotshop.com/es/products/modulo-de-sensor-de-frecuencia-cardiaca-y-oximetro-max30102
- DFRobot Gravity MAX30102: https://www.dfrobot.com/product-2529.html
- Bent et al. 2020, fontes de erro em PPG: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7010823/
- Multi-site PPG 2026 (brinco 2,3 bpm vs relógio 8,4 bpm): https://arxiv.org/abs/2605.17859
- PPG Earring (UW): https://ubicomplab.cs.washington.edu/pdfs/ppg_earring.pdf
- Óculos com PPG no nariz (EMBC 2012): https://unpaywall.org/10.1109%2FEMBC.2012.6347121
- PPG no ouvido vs ECG: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6749408/
- Revisão PPG em óculos (Politecnico di Milano 2025): https://re.public.polimi.it/retrieve/925eed6d-0fec-4c1f-91fe-d557605ffdb4/2025%20Crupi.pdf
- FDA, oxímetros e tom de pele (2025): https://www.fda.gov/news-events/press-announcements/fda-proposes-updated-recommendations-help-improve-performance-pulse-oximeters-across-skin-tones

Sono / piscada / luz IR:
- Vural et al., sonolência com acelerômetro na cabeça: https://mplab.ucsd.edu/46/media/vesra.pdf
- Lawoyin et al., só acelerômetro: https://discovery.fiu.edu/display/pub135259
- Óculos IR para piscada (JAMA 2014): https://pubmed.ncbi.nlm.nih.gov/24699708
- DualBlink (Microsoft Research): https://microsoft.com/en-us/research/wp-content/uploads/2017/09/2017-imwut17-dementyev_holz-DualBlink-A_Wearable_Device_to_Continuously_Detect_Track_and_Actuate_Blinking_For_Alleviating_Dry_Eyes_and_Computer_Vision_Syndrome.pdf
- Revisão PERCLOS (2023): https://pmc.ncbi.nlm.nih.gov/articles/PMC10108649/
- Patente IR para sonolência em óculos: https://patentimages.storage.googleapis.com/b5/df/25/d8235692d2ec6f/US9489817.pdf
- Segurança de LEDs IR (Vishay): https://www.vishay.com/docs/81935/eyesafe.pdf — Lumileds: https://otmm.lumileds.com/adaptivemedia/17897dc0449b31dfd49e3f49b465795f6d58285e

Postura / calor / sensores:
- Hansraj 2014, carga no pescoço: https://pubmed.ncbi.nlm.nih.gov/25393825/
- Fórmula do índice de calor (NOAA): https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml
- Faixas de perigo do índice de calor: https://www.weather.gov/safety/heat-index — https://blogs.cornell.edu/heat/?p=394
- SHT40: https://sensirion.com/products/catalog/SHT40
- LSM6DSO (detector de queda livre no chip): https://www.st.com/en/mems-and-sensors/lsm6dso.html

Emergência / Android / PWA:
- SAMU 192 (Ministério da Saúde): https://www.gov.br/saude/pt-br/composicao/saes/samu-192
- SAMU funciona sem crédito (Prefeitura de SP): https://prefeitura.sp.gov.br/web/saude/w/samu-192-como-usar-corretamente-e-evitar-sobrecarga-do-servi%C3%A7o-1
- Bombeiros 193 (Paraná): https://www.parana.pr.gov.br/servicos/Politicas-Publicas/Emergencia/Acionar-Corpo-de-Bombeiros-193-0A30a4rk
- 112/911 no Brasil (Anatel, via Olhar Digital): https://olhardigital.com.br/2023/06/12/dicas-e-tutoriais/o-que-acontece-se-voce-ligar-911-no-brasil-a-anatel-explica/
- SOS de Emergência do Android: https://support.google.com/android/answer/9319337
- Serviço de localização de emergência (Google, Brasil): https://blog.google/intl/pt-br/produtos/android-chrome-play/ajudando-servicos-de-emergencia-a-te-encontrar-quando-voce-mais-precisar/
- Web Bluetooth em segundo plano não é possível (W3C, 2025): https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2025May/0007.html
- Notification Triggers (não lançada): https://developer.chrome.com/docs/web-platform/notification-triggers
- Screen Wake Lock: https://developer.mozilla.org/docs/Web/API/Screen_Wake_Lock_API
- Link sms: não envia sozinho (Mozilla): https://bugzilla.mozilla.org/show_bug.cgi?id=645729
- BLE em segundo plano em app nativo: https://developer.android.com/develop/connectivity/bluetooth/ble/background
- Trusted Web Activity (PWA dentro de app Android): https://developer.chrome.com/docs/android/trusted-web-activity

Regras / impostos:
- ANVISA, perguntas e respostas RDC 657/2022: https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2022/software-como-dispositivo-medico-perguntas-e-respostas/perguntas-respostas-rdc-657-de-2022-v1-01-09-2022.pdf/@@download/file
- RDC 657/2022 (texto em inglês): https://www.gov.br/anvisa/pt-br/assuntos/produtosparasaude/temas-em-destaque/arquivos/2024/rdc-657-2022-en.pdf
- Fim da "taxa das blusinhas" (Senado, maio/2026): https://www12.senado.leg.br/noticias/materias/2026/05/13/medida-provisoria-zera-taxa-das-blusinhas-para-importacoes-de-ate-us-50
- Nova taxa prevista para 2027 (CBS): https://www.gazetasp.com.br/economia/compras-de-ate-us-50-na-shein-e-aliexpress-terao-nova-taxa-a-partir-de-2027/

> Observação honesta: nesta pesquisa só consegui ler resumos de busca (o acesso direto a PubMed/MDPI estava bloqueado). Os limiares exatos do artigo dos óculos de 2020 não foram conferidos no texto completo. A regra "Android não deixa app ligar direto para emergência" vem da documentação do Android (Intent.ACTION_CALL) que conheço, não foi reaberta aqui.
