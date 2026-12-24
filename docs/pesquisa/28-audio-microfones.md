# 28 — Áudio no VAMTECH: microfones e som

> Pesquisa feita em 23/12/2026. Preços em R$ são estimativas: eu não consegui abrir as páginas do Mercado Livre e do AliExpress daqui. Confira o preço do dia antes de comprar. Câmbio usado: US$ 1 ≈ R$ 5,50 (confira).

## 1) Resumo em 5 linhas

1. Pôr um microfone digital pequeno (I2S) na haste do óculos é **a melhor melhoria de "ouvido" que a VAMIA pode ganhar por pouco dinheiro**: a boca fica a ~10 cm do microfone, contra ~70 cm (e pano no meio) do celular no bolso. Pela conta, isso dá **cerca de 20 dB a mais de "voz acima do ruído"**.
2. Em lugar barulhento (rua, 70 dB), o celular no bolso fica **abaixo do ruído** (SNR ≈ −13 dB) e o óculos fica **acima** (≈ +10 dB). É a diferença entre "não entende nada" e "entende quase tudo".
3. Mandar a voz pelo Bluetooth (BLE) funciona: com compressão ADPCM a voz usa 64 kbit/s (8 kB/s), e com LC3 usa 24–32 kbit/s. O ESP32-C6 aguenta as duas.
4. Palavra de ativação ("Ei VAMIA") sempre ligada **não compensa** na v1: gasta muita bateria e CPU. **Apertar o botão para falar** é melhor, mais seguro e mais privado.
5. Para a VAMIA responder: **use o celular ou um fone** por enquanto. Alto-falante no óculos vaza som para quem está perto; condução óssea é pesada, gasta mais energia e incomoda. Um **motorzinho de vibração** (R$ 3–5) é o melhor "som" barato para o óculos.

## 2) O que existe de verdade (com números)

### 2.1 Microfones MEMS digitais (o tipo que cabe no óculos)

Esses microfones são chips de 3 a 5 mm que já entregam o som em formato digital. Os números abaixo vêm das folhas de dados (datasheets).

| Modelo | Saída | SNR (quanto o sinal fica acima do chiado do próprio mic) | Consumo | Observação |
|---|---|---|---|---|
| TDK ICS-43434 | I2S 24 bits | 65 dBA (64 no modo econômico) | 0,49 mA (0,23 mA econômico) | Sensibilidade −26 dBFS ±1 dB. Bom para usar 2 mics juntos. Fabricante já indica fim de linha. |
| TDK INMP441 | I2S 24 bits | 61 dBA | 1,4 mA (máx. 1,6) | O mais fácil de achar em módulo barato. Também já saiu de linha, mas há muitos clones. |
| Knowles SPH0645 | I2S | 65 dBA | 0,6 mA | Obsoleto. |
| MSM261S4030H0 | I2S | não achei o SNR | — | Sensibilidade −26 dBFS ±1 dB. |

O que isso quer dizer: o chiado próprio do ICS-43434 é de 94 − 65 = **29 dBA** e o do INMP441 é de 94 − 61 = **33 dBA**. Uma voz normal a 10 cm chega com ~80 dBA. Então o chiado do microfone **não é problema**. O problema é o barulho em volta.

### 2.2 O ESP32-C6 consegue ler esses microfones?

- O ESP32-C6 tem **1 periférico I2S** e CPU RISC-V de até 160 MHz (datasheet da Espressif).
- Ele lê microfone **I2S** direto. Ele também lê microfone **PDM**, mas pela documentação parece que entrega o PDM "cru", e aí seria preciso um filtro em software para virar som normal. **Por isso, para o C6, prefira microfone I2S** (ICS-43434 ou INMP441).
- Um I2S só aceita **2 microfones** no mesmo fio (um no canal esquerdo, outro no direito, escolhido pelo pino L/R). Isso é perfeito para um par de mics na haste.
- O ESP32-C6 **não tem Bluetooth clássico**, só BLE. Então ele não pode virar um "fone Bluetooth" para o celular. A voz tem que ir por BLE comum (GATT), e a PWA recebe por Web Bluetooth. Isso combina com o projeto.

### 2.3 Óculos inteligentes comerciais (para comparar)

- **Ray-Ban Meta**: 5 microfones (nas hastes e perto do nariz), 2 alto-falantes abertos (76,1 dB(C)), bateria de ~154 mAh, ~3 h com áudio contínuo. Ou seja: até a Meta usa bateria do tamanho da nossa e precisa economizar.
- **Pesquisas com óculos (Meta Project Aria, 7 microfones)**: separar a voz por direção reduziu o erro em ~1,6 ponto de WER (taxa de palavras erradas) para quem usa o óculos. Outro trabalho, com ASR "diferencial" multicanal, reduziu o erro em até **18% relativo**. Mensagem: **muitos microfones ajudam, mas pouco**, comparado ao ganho de pôr o microfone perto da boca.
- **Estudo clássico da Microsoft (fala à distância)**: 1 microfone longe = 14,3% de erro; com vários microfones e processamento = 5,3%; microfone de lapela (perto da boca) = 4,2%. **Microfone perto da boca ganha de tudo.**

### 2.4 Barulho de vento

- Vento é o maior inimigo de microfone em óculos. Uma patente de óculos com microfone na haste diz que uma **cavidade com tela (mesh) + feltro/espuma** reduz o ruído de vento em **mais de 10 dB** com vento acima de 25 km/h (dado do próprio inventor). Estudos com tela acústica em MEMS mostram ~8 dB de redução.
- Na prática: o furo do microfone **não pode ficar na face de fora da haste**, exposto. Deve ficar embaixo da haste, perto da dobradiça, virado para a boca, atrás de uma tela fina e um pedacinho de feltro.

### 2.5 Ruído piora muito o reconhecimento

- Resultados citados de INTERSPEECH: com conversa ao fundo ("babble"), o erro sobe de ~5,5% (SNR 20 dB) para ~15,2% (SNR 0 dB). Com ruído branco a 0 dB, ~40%. Esses números são de sistemas grandes. **Uma rede pequena como a da VAMIA sofre mais**.
- Pano sobre o microfone corta os agudos: máscaras cortam 4 a 14 dB nas frequências altas (acima de 1 kHz), que são justamente as que diferenciam "s", "f", "t". O bolso é pior: pano + corpo + roçar do tecido.

### 2.6 Enviar som pelo BLE

- O BLE do ESP32 chega a ~70 kB/s (1M PHY) e ~100 kB/s (2M PHY) entre dois chips, em testes de fórum. **Pelo navegador (Web Bluetooth no Android) é menos**, e eu não achei medida confiável. No Android é preciso conseguir MTU grande (até 517 bytes), senão só passam 20 bytes por pacote.
- **LC3** (o codec do "LE Audio"): existe uma versão em inteiros feita para o ESP32-C6. Segundo o autor, codificar fala a 16 kHz gasta **~6–7% da CPU** do C6 a 160 MHz (bem menos que o codec da própria Espressif, ~42%). Licença Apache 2.0.
- **Opus**: no ESP32-S3 (240 MHz, mais forte) a versão em ponto fixo codifica fala 16 kHz a ~5× o tempo real no modo mais leve. A versão em ponto flutuante **não consegue** tempo real. O C6 não tem FPU nem instruções de IA, então Opus é possível mas apertado. **LC3 ou ADPCM são melhores para o C6.**
- **ADPCM IMA** (4 bits por amostra): é tão simples que dá para escrever em ~30 linhas, no C6 e na PWA. Gasta quase nada de CPU.

### 2.7 Palavra de ativação e detector de voz no microcontrolador

- **WakeNet** (Espressif) roda no ESP32-C6 (versões 9s e 10s). Mas é um modelo pronto da Espressif, o que **quebra a regra** de a VAMIA ser 100% própria.
- **microWakeWord** (ESPHome): precisa de ESP32-S3 com PSRAM. Não achei suporte ao C6.
- Uma rede própria pequena é possível: o artigo "Hello Edge" mostra uma DS-CNN de **38,6 KB** e **5,4 milhões de operações** por inferência com **94,4% de acerto** em 12 palavras (Google Speech Commands).
- **Detector de voz pelo IMU**: fones como os AirPods usam um acelerômetro para sentir a vibração da própria voz no osso. Um estudo (MeMic, CHI 2024) fez isso com IMU a 833 Hz e errou só ~9%. **O IMU que já vai no VAMTECH pode ajudar a saber "é o dono falando"**, e vento não engana o acelerômetro.

### 2.8 Saída de som

- **Condução óssea**: o transdutor da Adafruit tem 14 × 21,5 mm, pesa **9,6 g**, 8 Ω, 1 W, custa US$ 8,95. No Alibaba existe de 15 mm, 0,8 W, por US$ 3,5–4,3. Precisa encostar com pressão na cabeça (perto da orelha), o que incomoda com o tempo. Também vaza som (a peça vibrando também faz barulho no ar).
- **Alto-falante aberto** (como Ray-Ban Meta): Meta e Bose admitem que, em lugar silencioso ou com volume alto, **quem está perto ouve um pouco**.
- **Amplificador MAX98357A** (I2S, classe D): 2,4 mA parado, 92% de eficiência. Usa o mesmo I2S do microfone (o I2S do C6 faz entrada e saída ao mesmo tempo).

## 3) Cálculos

Todos feitos com um script curto em Python. A regra principal: **cada vez que a distância dobra, o som cai 6 dB** (lei do inverso do quadrado).

### 3.1 Nível da voz no microfone

Base: voz normal = **60 dBA a 1 m** (valor usado na norma ISO 3382-3).

Fórmula: nível = 60 + 20 × log10(1 m ÷ distância).

| Onde está o microfone | Conta | Nível da voz |
|---|---|---|
| Haste do óculos, ~10 cm | 60 + 20×log10(10) = 60 + 20 | **80 dBA** |
| Celular na mão, 30 cm | 60 + 10,5 | 70,5 dBA |
| Celular na mesa, 1 m | 60 + 0 | 60 dBA |
| Celular no bolso, 70 cm, menos ~6 dB de pano/corpo | 60 + 3,1 − 6 | **57 dBA** |

Cuidado: a haste fica ao lado da boca, não na frente. A voz é um pouco mais fraca de lado (uns 3 dB a menos nos agudos). Mesmo assim, a vantagem é de **~20 dB**. Os 6 dB do bolso são minha estimativa, baseada nas máscaras (4 a 14 dB nos agudos).

### 3.2 SNR (voz menos ruído) em três lugares

| Lugar (ruído) | Óculos | Celular na mão | Celular no bolso |
|---|---|---|---|
| Casa (45 dBA) | +35 dB | +25 dB | +12 dB |
| Restaurante (60 dBA) | **+20 dB** | +10 dB | **−3 dB** |
| Rua movimentada (70 dBA) | **+10 dB** | 0 dB | **−13 dB** |

Leitura simples: com SNR negativo, a voz está **mais baixa** que o barulho. Lembra dos números da seção 2.5? Erro de ~5% a +20 dB e ~15% a 0 dB em sistemas grandes. **A −13 dB, nenhuma rede pequena funciona.** Com o óculos, a VAMIA fica sempre na faixa "boa" (+10 dB ou mais).

Ganho de 20 dB = a voz fica **10 vezes mais forte** em pressão (100 vezes em energia) em relação ao barulho.

### 3.3 Dois microfones em linha na haste ("endfire")

Ideia: dois mics na haste, um atrás do outro, apontando para a boca. Subtraindo um do outro com um pequeno atraso, o conjunto "ouve" mais para a frente e menos para trás (padrão cardioide).

O problema: nos graves, a subtração tira quase todo o sinal. Resposta = 2 × sen(2π × f × d ÷ 343).

| Distância entre mics | 300 Hz | 500 Hz | 1 kHz | 2 kHz | 4 kHz | 8 kHz |
|---|---|---|---|---|---|---|
| 10 mm | −19 dB | −15 dB | −9 dB | −3 dB | +2,5 dB | +6 dB |
| 15 mm | −16 dB | −11 dB | −5 dB | 0 dB | +5 dB | +4 dB |
| 20 mm | −13 dB | −9 dB | −3 dB | +2,5 dB | +6 dB | −8 dB (buraco) |

Conclusões:
- **15 mm é a melhor distância** para áudio de 16 kHz (vai até 8 kHz sem "buraco").
- É preciso reforçar os graves (+11 dB em 500 Hz). Isso também aumenta o chiado do mic: 29 + 11 = ~40 dB nos graves. Ainda fica 40 dB abaixo da voz a 10 cm, então tudo bem.
- Ganho real contra barulho espalhado: **~4,8 a 6 dB** (teoria do cardioide/hipercardioide). Contra barulho vindo de trás: até 10–15 dB. A diferença de ±1 dB entre mics (ICS-43434) limita o "buraco" para trás a uns −20 dB.
- O atraso é minúsculo: 15 mm ÷ 343 m/s = **44 µs** = 0,7 amostra a 16 kHz. Por isso é mais fácil **mandar os 2 canais para o celular** e fazer a conta lá, ou ler o I2S a 48 kHz (2,1 amostras).
- Comparação: 1 mic perto da boca = **+20 dB**. Segundo mic = **+5 dB a mais**. Primeiro o primeiro.

### 3.4 Banda do Bluetooth

Voz em 16 kHz (padrão de reconhecimento de fala). Pacote BLE útil de 244 bytes (MTU 247).

| Formato | Taxa | Por segundo | Pacotes/s | 5 s de fala |
|---|---|---|---|---|
| PCM 16 bits (cru) | 256 kbit/s | 32 kB | 131 | 160 kB |
| μ-law 8 bits | 128 kbit/s | 16 kB | 66 | 80 kB |
| **ADPCM 4 bits** | **64 kbit/s** | **8 kB** | **33** | **40 kB** |
| **LC3 32 kbit/s** | 32 kbit/s | 4 kB | 16 | 20 kB |
| LC3 24 kbit/s | 24 kbit/s | 3 kB | 12 | 15 kB |
| Opus 16 kbit/s | 16 kbit/s | 2 kB | 8 | 10 kB |

Leitura: o som cru (32 kB/s) fica **perto do limite** do Web Bluetooth e pode travar. **ADPCM (8 kB/s) é seguro** e simples. LC3 é ainda mais leve, para v2 ou para mandar 2 microfones (2 × 24 = 48 kbit/s).

Outra opção que nem precisa de "tempo real": gravar a fala na RAM do C6 enquanto o botão está apertado e mandar no fim. 5 s em ADPCM = 40 kB. O C6 tem 512 KB de RAM, então cabe.

### 3.5 CPU do ESP32-C6

- Ler o I2S: quase zero (DMA faz o trabalho).
- ADPCM: poucas operações por amostra → **< 2% da CPU**.
- LC3: **~6–7%** (número do autor da biblioteca).
- Rede de palavra de ativação "Hello Edge" pequena: 5,4 M operações ≈ 2,7 M multiplicações, 10 vezes por segundo = **27 M multiplicações/s**. O C6 sem instruções de IA faz algo entre 0,25 e 0,5 multiplicação por ciclo (estimativa minha) → usa **34% a 68%** da CPU. Dá, mas fica apertado e gasta bateria.

### 3.6 Bateria (401730, ~200 mAh, uso ~160 mAh úteis)

- **Apertar para falar**: 100 comandos por dia × 6 s × ~26 mA (rádio BLE ~25 mA estimado + mic 1,4 mA) = **4,4 mAh por dia = ~3% da bateria**. Ótimo.
- **Palavra de ativação sempre ligada**: mic + CPU rodando a rede (~16 mA, estimado) × 16 h = **~260 mAh**. **Mais que a bateria inteira.** Por isso não vale na v1.

### 3.7 Vazamento de som do alto-falante aberto

Se o alto-falante fica a 1,5 cm da orelha e você ouve a 65 dB:
- A 1 m, uma pessoa ouve ~65 − 20×log10(100÷1,5) = **~29 dB**. Com alto-falante "dipolo" (aberto atrás, como nos óculos comerciais), uns 10 dB a menos: **~19 dB**.
- Um quarto silencioso tem ~30 dB de fundo. Conclusão: **em lugar silencioso, quem está a meio metro escuta**; na rua, ninguém escuta. Isso bate com o que Meta e Bose dizem.

### 3.8 Energia para tocar som (bateria de 0,74 Wh)

| Potência no alto-falante | Gasto na bateria (com 85% de eficiência + 2,4 mA do amp) | Horas de áudio contínuo (só o áudio) |
|---|---|---|
| 20 mW (micro alto-falante, voz baixa) | ~32 mW | ~18 h |
| 100 mW | ~127 mW | ~4,7 h |
| 300 mW (condução óssea com volume bom) | ~362 mW | **~1,6 h** |

Condução óssea gasta **5 a 10 vezes mais** que um micro alto-falante para o mesmo "volume sentido".

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (v1, cabe em ~R$ 100 ou é grátis)

1. **1 microfone I2S na haste direita, perto da dobradiça, furo virado para a boca** (INMP441 em módulo, ou ICS-43434). Custo estimado: R$ 8–20 importado (AliExpress, ~US$ 1,5–3) ou R$ 20–40 em loja brasileira. Fios: 3G V, GND, SCK, WS, SD (L/R ligado no GND). **Ganho esperado: ~20 dB de SNR; na rua, passa de "não funciona" para "funciona".** Na minha estimativa, o erro de letras em barulho pode cair à metade ou menos, mas só o teste vai dizer.
2. **Proteção contra vento**: furo de 1 mm por baixo da haste + tela fina + feltro fino em cima. Custo: ~R$ 0. **Ganho: ~8–10 dB contra vento.**
3. **Apertar o botão esquerdo para falar** (sem palavra de ativação). Grátis. **Gasto: ~3% da bateria por dia.** É mais privado também.
4. **Envio em ADPCM 4 bits, 16 kHz, pacotes de 244 bytes**, com a PWA decodificando em JavaScript. Grátis (código próprio, combina com a regra da VAMIA). Se o BLE falhar, grave na RAM e mande no fim.
5. **Retreinar o reconhecedor com o som do novo microfone.** Grave 20–30 minutos da sua própria voz pelo óculos (comandos comuns) e faça ajuste fino. Misture com ruído (rua, vento, gente falando) a +5 a +20 dB no treino. Grátis. **Esse passo pode valer tanto quanto o microfone**, porque o modelo hoje erra 18% em vozes desconhecidas, e a sua voz vai deixar de ser "desconhecida".
6. **LED pequeno aceso enquanto o microfone grava** (R$ 0,50). Mostra para as pessoas em volta que você está falando com o óculos. Boa prática de privacidade (veja LGPD abaixo).
7. **Resposta pelo celular ou fone Bluetooth** que você já tem. Grátis, sem gasto de bateria no óculos, privado com fone.
8. **Motor de vibração tipo moeda** (10 mm, R$ 3–5) para dizer "ouvi", "alerta", "SOS enviado". Silencioso e quase não gasta (pulsos curtos).

### DEPOIS (v2, upgrade barato)

1. **2º microfone na mesma haste, 15 mm atrás do primeiro** (mesmo fio I2S, L/R no 3V). Custo: +R$ 8–40. **Ganho: +5 dB contra ruído espalhado, até +10–15 dB contra ruído vindo de trás.** Comece mandando os 2 canais para o celular (LC3 2 × 24 kbit/s) e faça a conta de atraso e subtração na PWA.
2. **Trocar ADPCM por LC3** (biblioteca liblc3 adaptada ao C6, Apache 2.0, ~6–7% da CPU; decodificação na PWA com WebAssembly). Ganho: metade da banda, menos travadas no BLE.
3. **Detector de "é o dono falando" pelo IMU**: ler o acelerômetro a ~800 Hz e filtrar 85–400 Hz. Se o osso vibra junto com o microfone, é você. Grátis (IMU já existe). Ganho: ignora a fala de outras pessoas e funciona mesmo no vento. Também ajuda a cortar o fim da fala automaticamente.
4. **Detector de voz simples (energia + IMU) no C6** para soltar o botão automaticamente quando você para de falar. Grátis.
5. **Micro alto-falante aberto** (tipo 1007 ou 1511, 8 Ω) + MAX98357A, só se você realmente quiser ouvir sem fone. Custo estimado: R$ 20–40. Volume baixo (20 mW) dá ~18 h. Lembre do vazamento em lugar silencioso.
6. **Palavra de ativação própria** (rede DS-CNN pequena, treinada por você) só **se** um dia trocar o C6 por um chip com instruções de IA (ex.: ESP32-S3) e bateria maior. No C6, só ligada por pouco tempo (ex.: 30 s depois de usar).

### NÃO VALE A PENA (agora)

- **Condução óssea**: 9,6 g (o óculos inteiro deve pesar ~30 g), precisa apertar a cabeça, gasta 5–10× mais energia (~1,6 h de áudio) e o som é fraco nos graves. Só vale para quem tem um problema de audição específico, e aí com aparelho próprio.
- **Palavra de ativação sempre ligada no C6**: gastaria mais do que a bateria tem por dia.
- **Áudio cru (PCM) pelo BLE**: no limite do Web Bluetooth; ADPCM resolve sem perda que atrapalhe.
- **Opus no C6**: possível, mas pesado sem FPU. LC3 faz o mesmo papel melhor.
- **Microfone PDM no C6**: pode precisar de filtro em software. Use I2S.
- **3 ou mais microfones**: a pesquisa mostra ganhos pequenos (~1,6 ponto de erro com 7 mics) e muita complexidade.

## 5) O que é ficção ou caro demais, e por quê

- **"Ouvir tudo, de qualquer lugar" (JARVIS)**: microfone nenhum vence a física. O som cai 6 dB a cada vez que a distância dobra. O óculos escuta muito bem **a sua voz**, porque a sua boca está perto. Escutar longe exige grandes conjuntos de microfones e modelos enormes.
- **Som "só para você", sem fone, sem vazar**: alto-falantes "direcionais por ultrassom" existem, mas são grandes e gastam muito. Em óculos, todo alto-falante aberto vaza um pouco em lugar silencioso. Hoje, só fone é 100% privado.
- **Ouvir conversas dos outros, gravar escondido, reconhecer quem está falando perto**: **fora dos limites do projeto.** A LGPD (Lei 13.709/2018) trata voz como dado pessoal. A forma segura é: o microfone só liga quando você aperta o botão, processa e apaga, com LED aceso. Sem guardar áudio de outras pessoas.
- **Ruído zero em qualquer vento**: nem os óculos de R$ 2.000+ conseguem. Tela + feltro + IMU reduzem bastante, mas vento forte (>30 km/h) direto no microfone sempre atrapalha.
- **LE Audio "de verdade" entre óculos e celular**: o navegador (Web Bluetooth) não acessa LE Audio, e o C6 não serve de fone. Então fazemos "streaming caseiro" por BLE comum, que funciona bem para comandos de voz.

## 6) Fontes

Microfones e chips:
- TDK ICS-43434 (datasheet v1.2): https://cdn.sparkfun.com/assets/a/9/c/9/1/DS-000069-ICS-43434-v1.2.pdf
- TDK ICS-43434 (página do produto): https://invensense.tdk.com/products/ics-43434/
- TDK INMP441: https://invensense.tdk.com/digital/inmp441
- ADMP441 (irmão do INMP441): https://www.analog.com/en/products/admp441.html
- Knowles SPH0645 (datasheet): https://www.mouser.com/datasheet/2/218/-746171.pdf
- MSM261S4030H0: https://www.waveshare.com/w/upload/0/01/MSM261S4030H0R.pdf
- ESP32-C6 datasheet: https://www.espressif.com/sites/default/files/documentation/esp32-c6_datasheet_en.pdf
- ESP-IDF I2S no ESP32-C6: https://docs.espressif.com/projects/esp-idf/en/v5.5/esp32c6/api-reference/peripherals/i2s.html
- Recursos BLE do ESP32-C6: https://docs.espressif.com/projects/esp-idf/en/v5.5/esp32c6/api-guides/ble/ble-feature-support-status.html
- Teste de vazão BLE no fórum ESP32: https://esp32.com/viewtopic.php?p=134183
- MAX98357A: https://www.analog.com/en/products/max98357a.html
- XIAO ESP32S3 Sense, microfone PDM: https://wiki.seeedstudio.com/pt-br/xiao_esp32s3_sense_mic/

Codecs e Web Bluetooth:
- liblc3 para ESP32-C6: https://components.espressif.com/components/cataphract/liblc3
- micro-opus (benchmark de codificação): https://components.espressif.com/components/esphome/micro-opus/examples/encode_benchmark
- Arm sobre o LC3: https://newsroom.arm.com/blog/bluetooth-le-audio-delivers-new-experiences
- Web Bluetooth (Chrome): https://developer.chrome.com/docs/capabilities/bluetooth
- MTU no Android / Web Bluetooth: https://github.com/WebBluetoothCG/web-bluetooth/issues/383

Palavra de ativação e detecção de voz:
- WakeNet (Espressif): https://docs.espressif.com/projects/esp-sr/en/latest/wake_word_engine/README.html
- microWakeWord (ESPHome): https://esphome.io/components/micro_wake_word/
- Hello Edge (Zhang et al., 2017): https://arxiv.org/abs/1711.07128
- MeMic, detector de voz com acelerômetro (CHI 2024): https://doi.org/10.1145/3613905.3650872
- Sensores de movimento em fones (INFOCOM 2023): https://cis.temple.edu/~yu/research/Icanhearyou-INFOCOM2023.pdf

Óculos e reconhecimento de fala:
- ASR diferencial multicanal em óculos: https://arxiv.org/html/2509.14430v1
- Separação direcional em óculos (Project Aria): https://arxiv.org/html/2309.10993v2
- M-BEST-RQ (óculos): https://arxiv.org/html/2409.11494v1
- Ruído e reconhecimento de fala (resumo com números de INTERSPEECH): https://deepgram.com/blog/noise-robust-speech-recognition-techniques
- Máscaras e abafamento da fala: https://venturebeat.com/ai/masks-muffle-speech-but-not-enough-to-impact-speech-recognition-systems/
- Voz normal = 60 dB a 1 m (Institute of Acoustics): https://www.ioa.org.uk/system/files/publications/C%20HOPKINS%20S%20GRAETZER%20G%20SEIFFERT%20SOUND%20POWER%20OF%20NORMAL%20SPEECH%20FOR%20BUILDING%20ACOUSTICS.pdf
- Patente: haste de óculos com tela contra vento: https://patents.google.com/patent/US10631073
- Simulação de vento em MEMS (Sonos/COMSOL): https://www.comsol.com/blogs/sonos-optimizes-mems-microphone-design-to-reduce-distortion-from-wind-noise

Saída de som e comerciais:
- Condução óssea Adafruit 1674: https://www.adafruit.com/product/1674
- Meta sobre o vazamento do áudio aberto: https://www.meta.com/ai-glasses/listen-open-ear-audio/
- Ray-Ban Meta (review, bateria 154 mAh): https://www.laptopmag.com/reviews/ray-ban-meta-smart-glasses
- Ray-Ban Meta (5 mics, alto-falantes): https://devicesupport.three.co.uk/guides/device/Meta/Ray-BanMetaWayfarer
- Patente de óculos com condução óssea e cancelamento de vazamento: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12585145

Impostos de importação (2026):
- Fim da "taxa das blusinhas" até US$ 50 (Remessa Conforme; ICMS 17–20% continua): https://www.infomoney.com.br/?p=3329717
- Regras atuais (DHL): https://www.dhl.com/discover/pt-br/assuntos-regulatorios/remessa-conforme

Observação sobre as fontes: não consegui abrir arxiv.org, docs.espressif.com, components.espressif.com e mercadolivre.com.br diretamente daqui (bloqueio de rede). Os números dessas páginas vieram dos resumos da busca. Vale conferir as tabelas originais, principalmente a do LC3 no C6.
