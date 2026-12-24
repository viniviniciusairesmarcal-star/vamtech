# 13 — Bateria e consumo do VAMTECH (ESP32-C6)

> Pesquisa feita em 23/12/2026. Números de datasheets e documentação oficial quando foi possível.
> Onde o número é estimativa minha, está escrito "estimativa". Cálculos refeitos com um script de menos de 1 segundo.
> Aviso: o acesso direto a alguns sites (espressif, seeed) estava bloqueado nesta máquina. Os números vieram da busca, que mostra trechos desses documentos. Confira no PDF antes de mandar fabricar.

## 1) Resumo em 5 linhas

1. O que mais gasta bateria não é a tela, é **o processador acordado**. No código Arduino padrão a placa fica gastando uns 30–40 mA o tempo todo, e uma bateria de 150 mAh dura só **umas 3 horas**.
2. Com "sono leve automático" (light-sleep) e o Bluetooth bem ajustado, a média cai para **1,6–2,3 mA**: dá **55 a 77 horas** com a mesma bateria (mais de 3 dias de uso normal).
3. Pegadinha grave: a XIAO ESP32-C6 **não tem o cristal de 32 kHz**. Sem ele, o sono leve com Bluetooth conectado gasta uns **3,3 mA** em vez de ~0,03 mA. Dá para soldar esse cristal (custa uns R$3) nos pinos D0/D1.
4. A bateria "401730 de 200 mAh" muitas vezes tem **uns 150 mAh de verdade**. Use 85% do valor real nas contas.
5. Segurança: nunca carregue a bateria com o óculos no rosto. Use só bateria **com placa de proteção**. Nunca fure, dobre ou amasse a bateria. Pare se ela inchar ou esquentar.

## 2) O que existe de verdade (com números)

### 2.1 O chip ESP32-C6 (datasheet da Espressif)

| Modo | Corrente típica | Fonte |
|---|---|---|
| Rádio transmitindo BLE a 0 dBm | ~130 mA (só nos picos, por microssegundos) | datasheet ESP32-C6 v1.6 |
| Rádio recebendo BLE | ~71 mA (picos) | datasheet v1.6 |
| Modem-sleep, 160 MHz, CPU rodando | 27 mA (periféricos sem clock) / 38 mA (com clock) | datasheet do módulo WROOM-1 |
| Modem-sleep, 160 MHz, CPU parada esperando | 17 / 28 mA | idem |
| Modem-sleep, 80 MHz, CPU rodando | 19 / 30 mA | idem |
| Modem-sleep, 80 MHz, CPU parada | 14 / 25 mA | idem |
| Light-sleep com BLE, clock = cristal principal 40 MHz | **3,3 mA** | exemplo oficial "power_save" do ESP-IDF |
| Light-sleep com BLE, clock = cristal 32 kHz | **0,034 mA (34 µA)** | idem |
| Deep-sleep (memória LP ligada) | 0,007 mA (7 µA) | datasheet |

O que isso quer dizer: "modem-sleep" parece economia, mas ainda é 14–38 mA. A economia de verdade só vem com **light-sleep** (CPU e rádio dormem entre um evento e outro) ou **deep-sleep** (quase tudo desligado, Bluetooth cai).

### 2.2 A placa Seeed XIAO ESP32-C6

- Deep-sleep da placa inteira: **~15 µA** (medido com bateria de 3,8 V no pad BAT, wiki e fórum da Seeed).
- Modem-sleep da placa: **~30 mA** (wiki da Seeed).
- Carregador interno: **SGM40567-4.2**, corrente de carga **~100–120 mA** (wiki diz 100 mA; o esquema mostra resistor de 200 kΩ → 24000/200k = 120 mA). É um carregador **linear**: o que sobra vira calor.
- Regulador de 3,3 V: há relatos de que é um conversor buck (SGM6029). Não consegui confirmar no esquema oficial.
- **Não tem cristal de 32,768 kHz** (só o de 40 MHz). Os pinos do cristal de 32 kHz (XTAL_32K_P = GPIO0, XTAL_32K_N = GPIO1) estão ligados aos furos **D0 e D1**.
- Só GPIO0, GPIO1 e GPIO2 da placa servem para **acordar do deep-sleep**. Do light-sleep, qualquer pino serve.
- Problema conhecido: gente reclamou de bateria acabando em deep-sleep por solda ruim ou pino "flutuando" (sem pull-up/pull-down).

### 2.3 Bluetooth (BLE): o "intervalo de conexão" manda em tudo

- O celular e o óculos conversam em "eventos" que se repetem a cada **intervalo de conexão** (de 7,5 ms até 4 s).
- A **latência do periférico** (slave latency) deixa o óculos pular N eventos quando não tem nada para mandar. O celular continua chamando, mas o óculos não acorda.
- Exemplo real (Silicon Labs, chip deles): com intervalo de 75 ms, latência 5 baixou a média de 230 µA para 140 µA (−40%).
- O Android usa por padrão uns 30–50 ms. A Web Bluetooth (o PWA) **não tem comando** para mudar isso, mas o **ESP32 pode pedir** ao celular outro intervalo (pedido de atualização de parâmetros). O Android costuma aceitar. Confira com o app nRF Connect.
- Regra do BLE: o tempo de supervisão tem que ser maior que (1 + latência) × 2 × intervalo. Exemplo: intervalo 100 ms e latência 9 → supervisão maior que 2 s (use 4–6 s).

### 2.4 O relógio de 32 kHz e o Bluetooth no ESP32-C6

- Para dormir **mantendo a conexão**, o chip precisa de um relógio lento preciso (±500 ppm, regra do Bluetooth).
- Opções no ESP-IDF: (a) cristal principal 40 MHz: funciona, mas fica ligado e gasta **3,3 mA**; (b) RC interno de 136 kHz: barato, mas a Espressif avisa que pode dar **falha de conexão ou queda de conexão de vez em quando**; (c) **cristal externo de 32 kHz**: o melhor (34 µA).
- Se o cristal não for detectado, o sistema **volta sozinho** para o cristal principal (3,3 mA) e só avisa no log. Teste sempre.
- Um usuário tentou ligar um sinal de 32 kHz de um RTC só no GPIO0 e o sistema não reconheceu. Ou seja: **o jeito seguro é um cristal de verdade com 2 capacitores**, bem perto da placa.

### 2.5 A tela OLED 0,49" 64×32 (controlador SSD1306 ou SSD1315)

- WEA006432A (Winstar): 64×32, SSD1306, I2C, 3 V, ciclo 1/32.
- No SSD1306, cada coluna acesa puxa até **100 µA** com contraste no máximo (255). O contraste é linear: contraste 64 → ~25 µA.
- Medições reais em telas 0,96" (128×64): tudo apagado ~1,5 mA; tudo aceso **11 a 29 mA**, dependendo do módulo. Telas iguais do mesmo lote podem gastar o dobro uma da outra.
- Comando "display OFF" (sono da tela): ~7–33 µA medidos.
- O olho humano enxerga brilho de forma "logarítmica": metade da corrente parece só um pouco mais escuro. Por isso **baixar o contraste economiza muito e quase não se nota**, ainda mais olhando por lente perto do olho.

### 2.6 Sensor de movimento (IMU)

| Sensor | Só acelerômetro, modo econômico | Com giroscópio |
|---|---|---|
| MPU-6050 (módulo GY-521, comum no Brasil) | 10 µA a 1,25 Hz; 20 µA a 5 Hz | **3,6–3,8 mA** |
| BMI270 (Bosch) | ~10 µA | ~0,7 mA |
| LSM6DS3TR-C (ST) | poucos µA a dezenas de µA | ~0,9 mA |

- Todos têm **"acordar por movimento"** (wake-on-motion): o sensor fica vigiando gastando microamperes e dá um sinal num pino quando a cabeça mexe.
- O MPU-6050 está em **fim de vida** (a TDK indica o ICM-42670-P no lugar).
- Cuidado: o módulo GY-521 tem um **LED de "ligado"** e um regulador. O LED sozinho pode gastar 1–2 mA o tempo todo — mais que todo o resto dormindo. **Retire o LED** (ou corte a trilha).

### 2.7 Baterias que cabem na haste

Densidade medida em células pequenas reais: ~240 Wh/L, ou seja, **mAh ≈ 65 × volume em cm³**.

| Tamanho (espessura × largura × comprimento, mm) | Capacidade realista | Observação |
|---|---|---|
| 301230 (3×12×30) | ~70–80 mAh | cabe em haste fina; carga de 120 mA = 1,5C (alto demais!) |
| 401230 (4×12×30) | ~110–130 mAh | bom meio-termo |
| 501230 (5×12×30) | **~130–140 mAh** (EEMB 140, uFine 130) | cabe em haste de 12 mm de altura |
| 401730 (4×17×30) | **~150 mAh de verdade** (EEMB LP401730: 17,5×31×4,3 mm, 2,8 g) | anúncios dizem 180–200 mAh; 17 mm de altura é alto para haste |
| 2× 501230 (uma em cada haste) | ~260–280 mAh | equilíbrio de peso ótimo, mas fio passa pela dobradiça |

- Faixa de temperatura de carga da maioria das células: **0 a 45 °C**. Algumas pequenas: só 10 a 45 °C. Descarga: −20 a 60 °C.
- Placa de proteção comum (DW01A + 8205A): corta em ~4,3 V (sobrecarga) e ~2,4 V (descarga funda), e em curto. Gasta ~3 µA.
- Preço no Brasil (estimativa, dez/2026, varia muito): célula pequena com proteção e fio **R$15–35** em loja nacional; importada sai ~US$2–5, mas com o Remessa Conforme paga 20% de imposto de importação (até US$50) + ICMS de ~17–20%. Atenção: muitas transportadoras restringem envio de bateria de lítio solta.

## 3) Cálculos

### 3.1 Quanto custa cada evento Bluetooth

Estimativa minha (não achei medição publicada para o C6 com este intervalo):
- Acordar + CPU: ~1,5 ms × 25 mA = 37,5 µC
- Rádio (transmite + recebe pacote vazio): ~0,4 ms × 100 mA = 40 µC
- **Total ≈ 80 µC por evento** (faixa provável 50–150 µC).

Corrente média só do Bluetooth = carga por evento ÷ tempo entre acordadas:

| Intervalo | Latência | Média |
|---|---|---|
| 15 ms | 0 | 80/15 = **5,3 mA** |
| 30 ms (padrão comum do Android) | 0 | **2,7 mA** |
| 50 ms | 0 | 1,6 mA |
| 100 ms | 0 | 0,8 mA |
| 100 ms | 4 (acorda a cada 500 ms) | 0,16 mA |
| 100 ms | 9 (acorda a cada 1 s) | **0,08 mA** |

Com 50 µC: 100 ms → 0,5 mA. Com 150 µC: 100 ms → 1,5 mA. A conclusão não muda: **intervalo curto o dia todo é caro**.

### 3.2 Quanto gasta a tela

Fórmula (estimativa minha a partir do datasheet do SSD1306):
- Corrente no painel = pixels acesos × (100 µA × contraste/255) ÷ 32 linhas
- A bomba de carga dobra a tensão (3,3 → ~7,5 V), então a bateria paga ~2× ÷ 0,9 de eficiência
- Mais ~0,6 mA fixos do controlador

| Situação | Conta | Resultado |
|---|---|---|
| Tudo aceso, contraste 255 | 0,6 + 2048×0,1/32 ×2/0,9 | **~14,8 mA** |
| 15% dos pixels (texto), contraste 255 | | ~2,7 mA |
| 15% dos pixels, contraste 64 | | **~1,1 mA** |
| 10% dos pixels, contraste 32 | | ~0,8 mA |
| Tela em "display OFF" | | ~0,01 mA |

Conferência: a mesma fórmula para uma 0,96" (8192 pixels, 64 linhas) dá ~26 mA com tudo aceso — bate com as medições reais de 11–29 mA.

### 3.3 Modelo do dia

Divisão do tempo de uso:
- **88% ocioso**: conectado, HUD apagado, tela em OFF, IMU vigiando movimento;
- **10% HUD ligado**: tela com ~15% de pixels, contraste 64, IMU com giroscópio, CPU desenhando 10 quadros/s e dormindo entre eles (~4 mA), BLE a 50 ms;
- **2% rajada**: botão apertado, troca de dados, CPU a toda (~25 mA), BLE a 15 ms.

Média = 0,88 × ocioso + 0,10 × HUD + 0,02 × rajada. Horas = (capacidade real × 0,85) ÷ média.

| Cenário | Ocioso | HUD | Rajada | **Média** | 401730 real (150 mAh) | 501230 (140) | 2× 501230 (280) | 301230 (80) |
|---|---|---|---|---|---|---|---|---|
| A. Arduino padrão, sem sono, MPU-6050 com giro e LED sempre ligados | 39 mA | 49 mA | 71 mA | **40,7 mA** | **3,1 h** | 2,9 h | 5,8 h | 1,7 h |
| B. Light-sleep automático, **sem** cristal 32 kHz | 4,1 mA | 11 mA | 32 mA | **5,4 mA** | **24 h** | 22 h | 44 h | 13 h |
| C. Light-sleep **com** cristal 32 kHz, BLE 100 ms | 0,98 mA | 7,8 mA | 32 mA | **2,3 mA** | **56 h** | 52 h | 104 h | 30 h |
| D. Igual C + latência 9 quando ocioso (acorda 1×/s) | 0,26 mA | 7,8 mA | 32 mA | **1,65 mA** | **77 h** | 72 h | 144 h | 41 h |

Outros números úteis (cenário C/D):
- **HUD ligado o tempo todo**: 7,8 mA → 150×0,85/7,8 ≈ **16 h**.
- Dia real: 16 h de uso (cenário D) + 8 h em deep-sleep na mesa: 16×1,65 + 8×0,015 ≈ **26,6 mAh por dia** → **~4,8 dias** por carga com 150 mAh.
- Guardado em deep-sleep (15 µA): 150×0,85/0,015 ≈ 8500 h ≈ **~350 dias** (na prática a autodescarga da bateria e da proteção encurta para alguns meses).
- Se a placa ainda for "401730 de 200 mAh" de verdade, multiplique as horas por 1,33.

Por que 85%? Juntando: capacidade de anúncio otimista, o regulador para de funcionar quando a bateria cai para ~3,3–3,4 V (sobra um pouco de carga), e frio reduz a capacidade. Depois de ~300 ciclos (um ano de uso diário) conte com **~80% disso**, ou seja, uns 70% do valor de etiqueta.

### 3.4 Calor do carregador (perto da cabeça!)

Carregador linear: calor = (5 V − tensão da bateria) × corrente.
- Bateria vazia (3,0 V): (5 − 3,0) × 0,12 = **0,24 W**
- No meio (3,7 V): **0,16 W**
- Quase cheia (4,1 V): 0,11 W

Numa caixinha de PETG fechada, a resistência térmica fica na ordem de 60–100 °C por watt (estimativa minha). 0,16–0,24 W → **sobe 10 a 24 °C**. Num dia de 30 °C no Brasil, o canto da haste pode passar de **45 °C**: acima do limite de carga da bateria e quente demais para a pele (queimadura leve acontece com contato longo acima de ~43 °C). **Por isso: nunca carregue usando.**

Usando (sem carregar): 3,7 V × 2 mA ≈ 7 mW. Isso esquenta menos de 1 °C. Sem problema.

Carga rápida demais: 120 mA numa 301230 (80 mAh) = 1,5C. Acima do 1C que a maioria das células pequenas aceita. Com 150 mAh = 0,8C (ok). Com duas células em paralelo (280 mAh) = 0,43C (ótimo, menos calor na bateria).

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### Agora (grátis ou ≤ R$100)

1. **Ligar o light-sleep automático no firmware** (grátis). Ganho: de ~3 h para ~24 h (8×). No ESP-IDF: `esp_pm_configure` com `light_sleep_enable = true`, `max_freq_mhz = 80` ou 160, `min_freq_mhz = 10–40`, e ligar "BT sleep" e "Power down flash in light sleep" no menuconfig. No Arduino é mais difícil: o recomendado é compilar com ESP-IDF ou PlatformIO (framework espidf).
2. **Soldar um cristal de 32,768 kHz + 2 capacitores** nos furos D0/D1 da XIAO (cristal ESR ≤ 70 kΩ, capacitores conforme o cristal, ~R$3–5). Configurar o relógio BLE para "External 32 kHz crystal" e conferir no log que **não** voltou para o cristal principal. Ganho: de 24 h para ~56 h (mais 2,3×). Risco: perde D0/D1 como pinos; fios curtos e bem soldados. Se não der certo, teste o RC interno de 136 kHz sabendo que pode cair a conexão às vezes.
3. **Pedir ao celular um intervalo de 100 ms e latência 4–9 quando ocioso**; pedir 15–30 ms só por alguns segundos quando o botão é apertado e voltar depois. Ganho: de 56 h para ~77 h.
4. **Tela**: contraste 32–64 dentro de casa (subir só se tiver sol), fundo preto, texto fino, **display OFF** sempre que o HUD apaga (não só "tela preta"). Ganho: até ~13 mA a menos quando o HUD está aceso.
5. **IMU**: tirar o LED do módulo; deixar só o acelerômetro em 1–5 Hz com wake-on-motion; ligar o giroscópio **só com o HUD aceso**. Ganho: ~4–6 mA no cenário ruim. Se ainda for comprar, prefira BMI270/LSM6DS3TR-C/ICM-42670-P ao MPU-6050.
6. **Desligar o que não usa**: Wi-Fi nunca ligado (o projeto não precisa), LED de status apagado, pinos sem uso com pull-up/pull-down definidos (evita o "deep-sleep que gasta bateria").
7. **Deep-sleep quando tirar o óculos**: 2–5 min sem movimento → deep-sleep (15 µA), Bluetooth cai. Acorda com botão ou movimento. Atenção: se D0/D1 forem para o cristal, só sobra o **D2 (GPIO2)** para acordar do deep-sleep — ligue botão e pino de interrupção do IMU no D2 juntos (os dois "puxando para o terra", com resistor de pull-up). O PWA tem que reconectar sozinho. Ganho: o óculos na mesa dura meses.
8. **Medir a bateria** pelo pino de leitura (divisor de tensão) e mostrar % no PWA; avisar em 3,5 V e desligar em 3,3 V. Leia só de vez em quando (1×/min).

### Regras de firmware (o que dormir quando)

| Situação | CPU | BLE | Tela | IMU |
|---|---|---|---|---|
| No rosto, sem uso | light-sleep automático | 100 ms + latência 9 | OFF | acelerômetro 1–5 Hz, wake-on-motion |
| HUD aceso | 80 MHz, dorme entre quadros, 5–10 quadros/s, só manda a parte da tela que mudou | 50 ms | ON, contraste 32–64 | acel + giro |
| Botão da IA apertado | 160 MHz por poucos segundos | 15–30 ms por ≤10 s | o necessário | igual |
| Parado 2–5 min (fora do rosto) | deep-sleep | desconectado | OFF | só wake-on-motion |
| Bateria < 3,5 V | avisa no HUD e no celular | 100 ms + latência | contraste mínimo | — |
| Bateria < 3,3 V | deep-sleep até carregar | — | OFF | — |
| Ligado no USB | não deixa usar no rosto (avisa "carregando") | — | — | — |

### Depois (upgrade barato)

1. **Duas baterias 501230 (uma em cada haste)**, ~R$40–70 o par. Ganho: ~2× horas (~140 h no cenário D) e peso equilibrado. Como fazer com segurança: as duas iguais (mesmo modelo e lote), **cada uma com sua proteção**, ligar em paralelo só quando estiverem **com a mesma tensão** (diferença < 0,05 V), fio flexível de silicone bem fino com laço de folga na dobradiça (o fio quebra se ficar esticado). Alternativa mais simples: bateria numa haste e eletrônica na outra (também equilibra o peso).
2. **Sensor de temperatura (NTC 10k) colado na bateria**, lido pelo ESP32: o firmware avisa e desliga o HUD acima de 45 °C, e o PWA mostra "não carregue agora" se estiver quente. Custo ~R$2. O carregador da XIAO não tem esse sensor.
3. **Medir de verdade** com um medidor de corrente barato (INA219, ~R$15–25). Assim você troca minhas estimativas (80 µC por evento, 4 mA no HUD) por números reais do seu óculos.

### Não vale a pena

- **Bateria maior que 401730 dentro da haste**: passa do limite de +2 cm ou fica pesada na orelha.
- **Carregamento sem fio (Qi)**: bobina e circuito ocupam espaço, esquentam mais e perdem ~30–50% da energia. Para 150 mAh não compensa.
- **Painel solar na haste**: área de ~1 cm² dá ~1 mW no sol forte e quase nada dentro de casa. Não cobre nem o modo ocioso de forma confiável.
- **Trocar a XIAO agora por outra placa** (por exemplo nRF52840, que dorme melhor com BLE): ganharia horas, mas obriga a refazer firmware. Só pense nisso na versão 2, e só se o cenário D medido não bastar.

## 5) O que é ficção ou caro demais, e por quê

- **"Bateria que dura para sempre" / mini-reator como o do Tony Stark**: não existe. Fonte nuclear perto da cabeça está fora de cogitação por segurança e lei (e não ajudo a construir nada radioativo). Baterias de "betavoltaico" de verdade dão microwatts e são controladas.
- **Óculos com câmera e tela colorida ligada o dia todo com 150 mAh**: óculos comerciais com câmera usam baterias bem maiores e duram poucas horas de uso pesado. Com 150 mAh, tela grande colorida ou câmera ligada direto dariam pouco mais de 1 hora.
- **Carregar em 5 minutos**: célula pequena aceita no máximo ~1C (1 hora). Forçar mais esquenta e estraga a bateria — e ela fica perto do olho.
- **Tirar energia do calor do corpo ou do movimento da cabeça**: rende microwatts. Real em laboratório, inútil para o HUD.
- **Usar bateria de vape/celular velho desmontada**: formato errado, estado desconhecido, perigoso de cortar e soldar. Não faça.

### Regras de segurança da bateria (obrigatórias)

1. Só bateria **com placa de proteção** (sobrecarga, descarga funda, curto). Não solde direto nos terminais da célula com ferro quente por muito tempo; prefira célula que já vem com fio.
2. **Nunca carregue com o óculos no rosto.** Carregue sobre superfície que não pega fogo (prato de cerâmica), longe da cama, à vista.
3. Carregue só entre ~10 e 40 °C de ambiente. Não deixe no carro no sol.
4. **Nunca fure, corte, dobre ou amasse** a bateria. Na impressão 3D, deixe uma "cama" com 0,5 mm de folga em volta (a célula incha um pouco com o tempo) e nada pontudo encostando.
5. Proteja os fios na dobradiça e isole tudo com fita Kapton. Curto numa LiPo pequena já esquenta muito.
6. Se a bateria **inchar, cheirar estranho ou esquentar sem motivo**: pare de usar, deixe num lugar aberto e descarte em ponto de coleta de pilhas e baterias (lojas de eletrônicos e supermercados recebem). Nunca no lixo comum.
7. Duas células em paralelo: mesmo modelo, mesma tensão antes de ligar, cada uma com proteção.
8. Depois de ~1 ano ou ~300 ciclos, se durar menos de 70% do começo, troque.

Privacidade: este tema não envolve gravar ninguém. Se no futuro o óculos ganhar microfone ou câmera, a economia de energia nunca deve virar "gravar escondido" — a LGPD exige transparência.

## 6) Fontes (URLs)

- Datasheet ESP32-C6 (Espressif, v1.6): https://www.espressif.com/sites/default/files/documentation/esp32-c6_datasheet_en.pdf
- Datasheet módulo ESP32-C6-WROOM-1 (tabela de modem-sleep): https://documentation.espressif.com/esp32-c6-wroom-1_wroom-1u_datasheet_en.pdf
- ESP-IDF, baixo consumo em BLE no ESP32-C6 (relógio de sono, 500 ppm, volta para cristal principal): https://docs.espressif.com/projects/esp-idf/en/stable/esp32c6/api-guides/low-power-mode/low-power-mode-ble.html
- ESP-IDF, exemplo NimBLE power_save (3,3 mA vs 34 µA): https://github.com/espressif/esp-idf/tree/v5.2.1/examples/bluetooth/nimble/power_save
- ESP-IDF, modos de sono do ESP32-C6: https://docs.espressif.com/projects/esp-idf/en/stable/esp32c6/api-reference/system/sleep_modes.html
- Errata ESP32-C6 (RC de 32 kHz interno pode falhar; usar o de 136 kHz): https://docs.espressif.com/projects/esp-chip-errata/en/latest/esp32c6/03-errata-description/esp32c6/clock-rc32k-not-oscillate.html
- Guia de hardware ESP32-C6 (cristal 32 kHz): https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32c6/schematic-checklist.html
- Seeed XIAO ESP32-C6 (wiki: deep-sleep 15 µA, carga 100 mA, pinos): https://wiki.seeedstudio.com/xiao_esp32c6_getting_started
- Esquema da XIAO ESP32-C6: https://cdn.robotshop.com/media/S/See/RB-See-1171/pdf/seeedstudio-xiao-esp32c6-3pcs-schematics.pdf
- Resumo da placa (sem cristal 32 kHz, SGM40567, 120 mA): https://deepbluembedded.com/xiao-esp32c6-pinout-datasheet-schematic/
- Fórum Seeed, comparação de correntes de sono: https://forum.seeedstudio.com/t/comparison-of-sleep-currents-for-xiao-esp32c6-s3-and-c3/276444
- Fórum Seeed, 15 µA medidos com PPK2: https://forum.seeedstudio.com/t/15ua-with-xiao-esp32c6-with-ppk2-while-sleeping-basic-example/276412
- Fórum Arduino, deep-sleep que gasta bateria: https://forum.arduino.cc/t/esp32-c6-deep-sleep-drains-battery/1327986
- PlatformIO, 32 kHz externo no GPIO0 não reconhecido: https://community.platformio.org/t/how-can-i-use-an-external-32-768-khz-square-wave-rtc-fout-on-gpio0-for-ble-light-sleep-on-esp32-c6-without-nimble-downgrading-to-legacy-advertising-due-to-low-clock-accuracy/54330
- Silicon Labs, consumo em BLE (latência 5: 230 → 140 µA): https://docs.silabs.com/bluetooth/9.1.0/bluetooth-fundamentals-system-performance/current-consumption
- TI, medição de consumo BLE: https://ti.com/lit/swra347
- Medições de OLED 0,96" (TTN): https://www.thethingsnetwork.org/forum/t/big-esp32-sx127x-topic-part-2/11973/646
- OLED, pixels acesos x corrente (Bitbank): https://bitbanksoftware.blogspot.com/2019/06/how-much-current-do-oled-displays-use.html
- SSD1306 medido (Preamp.org): https://preamp.org/static/ssd1306-oled-current-consumption/index.html
- Datasheet SSD1306: https://academy.cba.mit.edu/classes/output_devices/OLED/SSD1306.pdf
- Winstar WEA006432A: https://www.beck-elektronik.de/fileadmin/user_upload/Produkte/BECK_Elektronik/Displays/Downloads/OLED/Winstar/WEA006432A.pdf
- Waveshare 0,49" (SSD1315): https://www.waveshare.com/0.49inch-OLED-Module.htm
- MPU-6050 (TDK, fim de vida, correntes): https://invensense.tdk.com/?p=559
- BMI270 datasheet: https://cdn.sparkfun.com/assets/5/c/0/0/d/bst-bmi270-ds000.pdf
- LSM6DS3TR-C (ST): https://st.com/en/mems-and-sensors/lsm6ds3tr-c.html
- EEMB LP401730 (150 mAh): https://www.eemb.com/product-125
- EEMB LP501230 (140 mAh): https://www.eemb.com/product-122
- uFine 501230 (130 mAh): https://www.ufinebattery.com/products/3-7-v-130mah-lithium-ion-battery-501230
- Olimex JA301730 (110 mAh): https://www.olimex.com/Products/Power/BATTERY-LiPo110mAh/resources/JA301730P-Data-Sheet-3.7V-110mAh--170112.pdf
- DW01A (proteção): https://components101.com/ics/dw01a-battery-protection-ic
- SGM40567 (carregador): https://www.sg-micro.com/product/SGM40567
- TI, carga JEITA por temperatura: https://ti.com/lit/pdf/slyt365
- Exemplo de faixa de carga 0–45 °C (datasheet de célula): https://cdn.sparkfun.com/assets/2/7/5/9/0/LP783450-IEC62133.pdf
