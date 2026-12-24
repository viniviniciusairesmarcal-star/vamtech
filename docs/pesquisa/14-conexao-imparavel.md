# 14 — Conexão "imparável" entre o óculos VAMTECH e o celular

Pesquisa feita em dezembro de 2026. Tema: como fazer o óculos e a VAMIA (no celular Android) não perderem o contato. E, quando perderem, como o óculos continua útil sozinho.

## 1) Resumo em 5 linhas

1. O rádio quase nunca é o problema: o óculos fica a ~1 m do celular, e sobra muita margem de sinal mesmo com o corpo no meio (veja os cálculos).
2. O maior problema é o **Chrome do Android "congelar" a VAMIA** quando a tela apaga. No código atual do Chromium isso acontece **cerca de 1 minuto** depois que a página some (antes eram 5 min). A ligação Bluetooth pode continuar de pé, mas o JavaScript para de ouvir.
3. Se o Android fechar a aba, reconectar sozinho exige `getDevices()`, que **ainda está atrás de uma flag** do Chrome. Sem a flag, é preciso tocar num botão "Reconectar".
4. Solução de engenharia: um **protocolo com batimento (heartbeat), número de sequência, confirmação (ACK) e fila**, e um óculos que **funciona sozinho** (relógio, cronômetro, próximos passos da rota, notas guardadas na flash).
5. A conexão "imparável de verdade" com tela apagada só vem com um **app Android nativo com serviço em primeiro plano**, como fazem os óculos comerciais. Dá para fazer de graça depois, mas muda a arquitetura.

## 2) O que existe de verdade (com números)

### 2.1 Web Bluetooth no Chrome Android: o que acontece com a tela apagada

Fui direto às fontes primárias: a especificação oficial e o código do Chrome (Chromium).

- **A especificação** diz que, quando a página fica escondida, só a "escuta de anúncios" (`watchAdvertisements`, procurar aparelhos) é cancelada. **A especificação não manda derrubar a conexão GATT.**
- **O código do Chromium faz o mesmo**: quando a página fica escondida (`HIDDEN` ou `OCCLUDED`), ele só chama `ClearAdvertisementClients()`. As conexões só são fechadas quando a página é destruída: aba fechada, recarregada ou descartada pelo sistema.
- **Mas existe o congelamento.** No Android, o recurso `stop-in-background` vem **ligado por padrão**. O atraso padrão no código atual é **1 minuto**. Depois disso, as filas de tarefas da página param. Os eventos do Bluetooth no Blink usam a fila `kMiscPlatformAPI`, e essa fila **pode ser congelada**. Na prática:
  - a ligação de rádio continua (quem cuida dela é o próprio Android);
  - mas o `characteristicvaluechanged` (dados chegando do óculos) e os `setTimeout` da VAMIA **param de rodar** até a página voltar a ficar visível.
- **Uma exceção no código:** uma página que está **tocando áudio** não é considerada "em segundo plano" e não congela. Isso é uma brecha, não uma garantia (veja a seção 4).
- **Notificação push sem servidor não existe:** o Push da web precisa do serviço de push do Google, ou seja, de um servidor. Isso quebra a regra "sem servidor". E Bluetooth dentro de Service Worker não existe.
- **Fora do Chrome:** com a tela apagada, o modo Doze do Android também limita CPU e rede dos apps. Um post de maio de 2025 no grupo oficial do Web Bluetooth diz que manter um serviço Bluetooth de PWA rodando em segundo plano "não é possível hoje em nenhuma plataforma".

### 2.2 Reconexão

| Recurso | Situação (dados do MDN browser-compat-data, versão atual) |
|---|---|
| `requestDevice()` | Funciona desde o Chrome 56, mas **precisa de um toque do usuário** |
| `gattserverdisconnected` + `gatt.connect()` de novo | Funciona sem toque, **se a página ainda estiver viva** (o Google tem um exemplo com espera exponencial) |
| `getDevices()` (lista aparelhos já autorizados) | Chrome 85, **só com a flag** `#enable-experimental-web-platform-features` |
| `watchAdvertisements()` | Chrome 85, **só com a flag**. É cancelado quando a página some |
| Permissão persistente entre visitas | Atrás da flag `#enable-web-bluetooth-new-permissions-backend`. Estava no plano do Chrome para 2025, mas não achei confirmação de lançamento |
| `forget()` | Chrome 101, com flag |

Conclusão: no celular do dono **dá para ligar as flags** em `chrome://flags` (é o aparelho dele). Mas uma flag pode mudar ou sumir em qualquer versão. Por isso, sempre mantenha o botão grande "Reconectar" como plano B.

### 2.3 MTU, velocidade e atraso

- O Chrome Android **pede sozinho MTU 517** logo depois de conectar. Ele conecta com `autoConnect=false` e transporte LE. Isso está no `ChromeBluetoothDevice.java`. A Web Bluetooth **não informa** qual MTU foi aceita (é um pedido antigo, ainda aberto na especificação). Por isso o protocolo precisa funcionar também com pacotes pequenos de 20 bytes.
- Uma escrita pode ter no máximo **512 bytes** (limite do ATT). Use `writeValueWithoutResponse` (Chrome 85+) para mensagens rápidas.
- O Chrome **não pede prioridade de conexão**, então vale o padrão do Android. O modo "balanced" usa intervalo de **30–50 ms**. O modo "high" usa **11,25–15 ms**. O óculos pode *pedir* outro intervalo, mas **quem decide é o celular**, e cada marca de celular faz de um jeito.
- Tempo para perceber que caiu (supervision timeout): no Android antigo o padrão era **20 s** (`BTM_BLE_CONN_TIMEOUT_DEF 2000` × 10 ms). Em testes de fóruns, os aparelhos variam de 1 a 20 s. Por isso precisamos de um heartbeat próprio.
- Não achei medições publicadas de velocidade da Web Bluetooth no Android. Os números da seção 3 são calculados e precisam ser medidos no teste T4.

### 2.4 ESP32-C6 (XIAO): o que o chip oferece

- **BLE 5:** a documentação da Espressif (ESP-IDF, host NimBLE) marca como suportados o **2M PHY** (mais rápido), o **Coded PHY S2/S8** (longo alcance) e o **Data Length Extension** (pacotes de até 251 bytes).
- Sensibilidade a 125 kbps (Coded S8): **-106 dBm**. Potência de transmissão de até **+20 dBm** (fonte: ficha técnica do ESP32-C6).
- **Coded PHY com celular:** o caminho conhecido é **conectar em 1M e depois pedir a troca para Coded**. Muitos celulares aceitam a troca, mas não conseguem conectar direto em Coded (dica de engenheiros da Nordic). O Chrome não tem opção de PHY. A troca é feita pelo rádio, então **pode funcionar sem a Web Bluetooth saber**, mas isso precisa ser testado em cada celular.
- **Ganho real do Coded:** na teoria, ~12 dB a mais, ou seja, 4× o alcance. Ao ar livre, a Nordic mediu **655 m (1M) contra 1.300 m (Coded)** a 0 dBm. **Dentro de casa**, usuários da TI e da Nordic mediram **quase o mesmo alcance** (8–10 m) com as duas opções. A diferença é que o Coded perde menos pacotes quando o sinal fica fraco.
- **Antena do XIAO ESP32-C6 (achado importante e grátis):** a placa tem uma chave de antena. **O GPIO3 precisa ficar em nível baixo (LOW) para alimentar a chave.** Depois, o GPIO14 escolhe a antena: LOW = antena de cerâmica da placa, HIGH = conector U.FL. Num teste de fórum, com a chave sem energia a antena da placa perdia muito sinal. Com a antena externa, o ganho foi de ~10 dB.
- **Wi-Fi 6 (2,4 GHz):** gasta muito mais energia. Uma placa ESP32-C6 parada com Wi-Fi ligado mediu **41 mA** num relato de fórum. Com o Wi-Fi recebendo, o consumo sobe para dezenas de mA (não consegui abrir a tabela oficial). Com uma bateria de 200 mAh, isso dura **poucas horas**.
- **802.15.4 / Thread / Zigbee:** os celulares **não têm esse rádio**. Não serve para falar com o celular.
- **ESP-NOW:** é um protocolo só da Espressif. **O celular não fala ESP-NOW.** Só serve para conversar com **outro ESP32** (por exemplo, um botão de pulso feito por você).

### 2.5 Corpo humano no caminho

A 2,4 GHz, uma pessoa entre os rádios aumenta a perda em **~9,5–10 dB** em média, e chega a **20–25 dB** ou mais. Um estudo cita até ~45 dB de bloqueio pela cabeça (pior caso). Celular no bolso de trás com a antena do óculos do lado oposto é o pior cenário.

### 2.6 Como fazem os óculos comerciais

- **Even Realities G1:** são **dois aparelhos BLE separados** (haste esquerda e haste direita), com serviço no estilo "Nordic UART" e um app próprio no celular. No G2, a empresa tirou a ligação sem fio entre as hastes porque "gastava banda à toa". Engenharia reversa do G2 mostra pacotes com **CRC-16** e um **aperto de mão (handshake) de 7 pacotes**.
- **MentraOS (código aberto):** o SDK para Android roda como **foreground service** do tipo `connectedDevice` ou `dataSync`. No iPhone, usa o modo de fundo `bluetooth-central`.
- **Guia oficial do Android:** para manter uma conexão BLE viva por muito tempo, use **foreground service**, ou **CompanionDeviceService** com aviso de presença (o sistema acorda o app quando o óculos aparece por perto).
- Resumo: **nenhum óculos comercial confia numa página web** para ficar conectado com a tela apagada.

## 3) Cálculos

**C1. Sinal (link budget).** A perda no espaço livre a 2,44 GHz é FSPL = 20·log10(4π·d·f/c), o que dá **40,2 dB a 1 m**.
Suposições: óculos transmitindo a +6 dBm; antena pequena perto da cabeça com -3 dBi; celular com 0 dBi; sensibilidade do celular de -95 dBm em 1M e ~-103 dBm em Coded S8; margem de 10 dB para desvanecimento.
Perda máxima permitida = 6 − 3 + 95 − 10 = **88 dB** (1M, sem corpo no meio).

| Caso | Perda máx. | Alcance livre (n=2) | Dentro de casa (n=3) |
|---|---|---|---|
| 1M, sem corpo | 88 dB | ~246 m | ~39 m |
| 1M, corpo −10 dB | 78 dB | ~78 m | ~18 m |
| 1M, corpo −20 dB | 68 dB | ~25 m | ~8 m |
| Coded S8, corpo −20 dB | 76 dB | ~62 m | ~16 m |

O uso normal é óculos → bolso, **~1 m = 40 dB de perda**. Mesmo com 20 dB de corpo no meio, **sobram ~28 dB de folga**. Resultado: para o uso diário, **o rádio não é o gargalo**. O Coded só ajuda quando você deixa o celular na mesa e anda pela casa.

**C2. Velocidade.** Fórmula: pacotes por evento × bytes úteis ÷ intervalo.
- 1M sem pacote longo (20 B), 4 pacotes a cada 30 ms → **2,7 kB/s**
- 1M com pacote longo (244 B), 4 pacotes a cada 30 ms → **32,5 kB/s**
- 2M com 6 pacotes a cada 30 ms → **48,8 kB/s** (teórico; o JavaScript deve baixar isso)

O que a VAMIA precisa: uma tela inteira de 64×32 pixels monocromática = 64·32/8 = **256 bytes**. A 10 telas por segundo, são **2,56 kB/s**. Mesmo no pior caso (2,7 kB/s), cabe. Mandar **texto e comandos** em vez de imagem fica cerca de 10× mais leve.

**C3. Atraso.** Uma mensagem espera, em média, meio intervalo, mais ~2 ms de processamento.
- Intervalo de 30 ms → média de **~17 ms**, pior caso de ~32 ms.
- Intervalo de 50 ms → média de ~27 ms, pior caso de ~52 ms.

Botão → celular → resposta no HUD: ~2 viagens + o tempo da VAMIA pensar. O rádio gasta menos de 0,1 s. Se o óculos usar "peripheral latency" 4 para economizar bateria, o pior caso no sentido celular → óculos sobe para ~150–250 ms. Ainda é aceitável para um HUD.

**C4. Energia.** Estimativa: cada evento de conexão ≈ 1,5 ms a ~20 mA ≈ 0,03 mA·s.
- Intervalo de 30 ms → **~1,0 mA** de média só no rádio
- 100 ms → ~0,3 mA
- 250 ms → ~0,12 mA

Um heartbeat de 12 bytes por segundo = 43 kB por hora, ou seja, quase nada. Bateria de 200 mAh: com BLE (~1 mA) + OLED (~8 mA) + resto (~1 mA), dá **~20 h**. Com Wi-Fi ativo (~80 mA, estimativa), dá **~2,5 h**. **Por isso o BLE é o caminho principal e o Wi-Fi fica só para tarefas raras.**

**C5. Desgaste da flash (notas e rota offline).** Gravando 64 bytes por minuto numa área NVS de 6 páginas de 4 kB: uma página enche em 64 min, e cada página é apagada a cada ~6,4 h. Com 100 mil apagamentos por página, isso dá **~73 anos**. Pode gravar sem medo. Só não grave a cada segundo.

**C6. Relógio offline.** O cristal principal tem erro de ±10 ppm, ou seja, **~0,9 s por dia**: ótimo. Se o chip dormir usando o oscilador interno RC (erro de ~1%), o atraso chega a **~14 min por dia**: ruim. Regra: ressincronizar a hora a cada reconexão e, de preferência, usar uma fonte de relógio calibrada.

**C7. Detecção de queda.** Com heartbeat a cada 1 s e queda declarada após 3 faltas, o óculos percebe em **3 s**, em vez de até 20 s pelo padrão do Android.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis ou ≤ R$100)

1. **Óculos que funciona sozinho (modo autônomo).** É o maior ganho. Guardar na flash: relógio (hora da última sincronização + contagem do cristal), cronômetro e timer, **os próximos 10–20 passos da rota**, até ~32 notas curtas e lembretes com horário. O ícone de ligação mostra três estados: cheio = ligado, meio = fraco, vazio = sozinho.
   *Ganho:* o óculos nunca fica "morto" quando a ligação cai.

2. **"Mandar o futuro antes de dormir."** No evento `visibilitychange` → `hidden` (e no evento `freeze`), a VAMIA envia na hora um **pacote de adiantamento**: próximos passos da rota, próximos lembretes, a hora certa e o aviso "celular dormindo". Ela tem ~1 minuto antes de congelar, e isso é tempo de sobra (C2).
   *Ganho:* rota e lembretes continuam com a tela apagada.

3. **Protocolo robusto (detalhes abaixo).**
   *Ganho:* nada se perde e nada se repete. Quedas viram um "soluço" de 1–3 s.

4. **Ligar a chave de antena do XIAO (GPIO3 LOW, GPIO14 LOW para a antena interna).** Uma linha de código.
   *Ganho:* até ~10 dB de sinal, segundo relatos.

5. **Reconexão em camadas.** (a) Se a página está viva: `gatt.connect()` com espera de 0,5 s, 1 s, 2 s, 4 s… até no máximo 30 s. (b) Se a página recarregou: `getDevices()` com a flag ligada. (c) Se nada funcionar: botão grande "Reconectar".
   No óculos: anunciar rápido (a cada ~30 ms) nos primeiros 30 s depois de cair, depois a cada 200 ms, e depois a cada 1 s, para poupar bateria.

6. **Exigir pareamento seguro (LE Secure Connections / bonding).** Marque as características como "precisa de criptografia". O Android pede o pareamento sozinho.
   *Ganho:* um estranho não consegue mandar texto para o seu HUD nem ler suas notas. Isso combina com a LGPD: dados pessoais guardados com cuidado e só no seu aparelho.

7. **Wake Lock de tela (opcional) no "modo navegação".** A API Screen Wake Lock mantém a tela ligada, então a página continua visível e não congela.
   *Custo:* bateria do celular, e toques acidentais no bolso. Use só durante a rota, com tela preta.

### O protocolo recomendado (versão 1)

- **Serviço GATT único** com 3 características:
  - `RX`: celular → óculos, escrita sem resposta;
  - `TX`: óculos → celular, notificação;
  - `ESTADO`: leitura, com um resumo para ressincronizar rápido.
- **Quadro (cabe em 20 bytes e cresce até 244):** `[tipo 1B][seq 2B][ack 2B][flags 1B][tamanho 1B][dados][CRC-16 2B]`. Se a MTU for pequena, uma flag "continua" quebra a mensagem em pedaços.
- **Três tipos de mensagem:**
  - **Estado** (hora, texto do HUD, passo da rota): só vale a última. Sem fila: se perder, manda a mais nova.
  - **Evento** (botão, nota salva, pedido de SOS): **precisa chegar**. Vai para a fila, com número de sequência, ACK e reenvio a cada 300 ms até 5 vezes. O receptor descarta repetidos pelo `seq`.
  - **Fluxo** (cabeça/IMU): pode perder, manda só o mais recente, no máximo 10–20 por segundo.
- **Heartbeat:** cada lado manda um "ping" a cada 1 s. O do óculos leva bateria, `boot_id` e último ACK. O do celular leva a hora certa (época em ms). 3 s sem ping = "fraco". 10 s = modo autônomo.
- **Ao reconectar:** o óculos manda `HELLO(boot_id, último seq recebido)`. O celular reenvia o que faltou e uma **foto completa do estado** (rota, notas, hora).
- **Filas:**
  - no óculos: fila circular de 32 eventos na RAM, e SOS e notas também na flash;
  - no celular: fila em IndexedDB, que sobrevive se a aba recarregar.
- **SOS, com honestidade:** o óculos **não liga para ninguém**. Quem faz isso é o celular. Se estiver offline, o óculos mostra "SOS NÃO ENVIADO – pegue o celular" e reenvia o pedido assim que reconectar. Nunca mostre "enviado" sem receber o ACK.

### DEPOIS (upgrade barato)

8. **App "ponte" Android nativo (grátis: Android Studio + APK instalado à mão, sem loja).** Ele roda um **foreground service do tipo `connectedDevice`** e usa o **CompanionDeviceManager**, para o Android acordar o app quando o óculos aparecer. A VAMIA pode continuar sendo a mesma página: dentro de um WebView do app, ou falando com o app pelo endereço local do próprio celular. Tudo continua **sem servidor** e no aparelho.
   *Ganho:* a ligação continua com a tela apagada por horas. É o que os comerciais fazem.
   *Custo:* aprender Kotlin e manter dois códigos.

9. **Testar o Coded PHY** (pedir a troca depois de conectar).
   *Ganho:* só quando o celular fica longe (outro cômodo). No bolso, quase nada.

10. **Antena externa pequena no U.FL** (estimativa de ~R$10–25 em lojas nacionais; não verifiquei preços hoje).
    *Ganho:* ~10 dB, mas ocupa espaço na haste. Avaliar contra a regra de "+2 cm no máximo".

11. **Wi-Fi só para coisas grandes** (atualizar o firmware, mandar um pacote de mapas): o celular liga o roteador, o óculos entra, transfere e desliga. Desde o Chrome 142, uma página https pode falar com um aparelho `http` da rede local se o código declarar `targetAddressSpace: 'local'` e o usuário permitir.

### Brecha experimental (não é base do projeto)

- **Áudio tocando impede o congelamento** (está no código do Chromium). Um "som de navegação" tocando de verdade manteria a VAMIA acordada. Mas isso gasta bateria, pode mudar em qualquer versão e precisa ser **áudio audível**: um som mudo provavelmente não conta. Teste, mas não dependa disso.

## 5) O que é ficção ou caro demais, e por quê

- **"Conexão universal, em qualquer lugar, como a do Jarvis":** precisa de infraestrutura (celular, satélite) e de servidores. Um modem LTE-M/NB-IoT no óculos custa mais de R$100, precisa de chip com plano mensal e gasta muito mais do que uma bateria de 200 mAh aguenta. Fora do orçamento e contra a regra "sem servidor".
- **Thread/Zigbee/ESP-NOW com o celular:** o celular não tem esses rádios. Só servem entre ESP32 e ESP32.
- **Wi-Fi o tempo todo:** a bateria acaba em ~2–3 h (C4).
- **PWA conectada para sempre com a tela apagada:** hoje o Chrome congela a página (~1 min) e não existe Bluetooth em segundo plano para a web. Não é questão de programar melhor: é uma regra do navegador.
- **Push sem servidor:** não existe. O Push da web passa pelo servidor do Google.
- **Coded PHY "4× mais longe" dentro de casa:** na prática, os testes mostram pouco ganho em ambientes fechados.
- **Limites de segurança:** nada de "rastrear" outras pessoas pelo Bluetooth, nem de escanear aparelhos alheios para identificar donos, nem de se conectar ao aparelho de outra pessoa. A procura de dispositivos deve servir **só para achar o seu óculos**. Pela LGPD, guarde só os seus dados, de forma local e protegida.

## Plano de testes (fazer na ordem)

| # | Teste | Como | Meta |
|---|---|---|---|
| T1 | Congelamento | Apagar a tela. O óculos registra o horário da última mensagem do celular | Medir o atraso real (espera-se ~1–5 min) e conferir se o "pacote de adiantamento" chegou |
| T2 | Aba descartada | Usar `chrome://discards` (ou abrir muitos apps) e voltar | Reconectar em ≤ 5 s com a flag, ou com 1 toque sem ela |
| T3 | Corpo e bolso | Bolso da frente, de trás, mochila, mão. Registrar o RSSI | Zero quedas a ≤ 2 m |
| T4 | Velocidade e atraso | 10.000 pings com horário de envio e volta | Perda < 0,1% depois do reenvio; atraso médio < 60 ms |
| T5 | Volta depois de sair do alcance | Afastar até cair e voltar | Reconectar em < 3 s, sem eventos repetidos |
| T6 | Bateria | 1 h com heartbeat de 1 s e 1 h com 2 s | Comparar mA; meta > 10 h de uso |
| T7 | Interferência | Perto de micro-ondas e de muitas redes Wi-Fi | Sem travar; reenvios aparecem no log |
| T8 | Uso longo | 24 h ligado | Sem travamento; relógio com erro < 2 s |

Ferramentas grátis: o app **nRF Connect** (ver os serviços e o RSSI) e o **registro HCI do Android** (opções de desenvolvedor: mostra intervalo, MTU e PHY de verdade).

## 6) Fontes (URLs)

- Especificação Web Bluetooth (seções de visibilidade e atividade): https://github.com/WebBluetoothCG/web-bluetooth (arquivo index.bs) — https://webbluetoothcg.github.io/web-bluetooth/
- Status de implementação: https://github.com/WebBluetoothCG/web-bluetooth/blob/main/implementation-status.md
- Chromium, serviço Web Bluetooth: https://github.com/chromium/chromium/blob/main/content/browser/bluetooth/web_bluetooth_service_impl.cc
- Chromium, congelamento no Android (page scheduler): https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/scheduler/main_thread/page_scheduler_impl.cc e https://github.com/chromium/chromium/blob/main/third_party/blink/common/features.cc
- Chromium, filas de tarefas: https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/scheduler/main_thread/frame_scheduler_impl.cc
- Chromium Android BLE (MTU 517): https://github.com/chromium/chromium/blob/main/device/bluetooth/android/java/src/org/chromium/device/bluetooth/ChromeBluetoothDevice.java
- MDN browser-compat-data (flags): https://github.com/mdn/browser-compat-data/blob/main/api/Bluetooth.json e .../BluetoothDevice.json
- Intenção de lançamento getDevices/watchAdvertisements: https://groups.google.com/a/chromium.org/g/blink-dev/c/lqCQ63CTKEQ
- Congelamento em segundo plano no Android: https://groups.google.com/a/chromium.org/g/blink-dev/c/NKtuFxLsKgo — https://developer.chrome.com/docs/web-platform/page-lifecycle-api
- Exemplo de reconexão automática: https://googlechrome.github.io/samples/web-bluetooth/automatic-reconnect.html
- PWA sem Bluetooth em segundo plano (mai/2025): https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2025May/0007.html
- MTU não informada (pedido #383): https://github.com/WebBluetoothCG/web-bluetooth/issues/383
- Local Network Access (Chrome 142): https://developer.chrome.com/blog/local-network-access
- BLE em segundo plano no Android: https://developer.android.com/develop/connectivity/bluetooth/ble/background
- Companion Device: https://developer.android.com/develop/connectivity/bluetooth/companion-device-pairing — https://developer.android.com/reference/android/companion/CompanionDeviceManager
- Doze: https://developer.android.com/training/monitoring-device-state/doze-standby
- Intervalos do Android: https://devzone.nordicsemi.com/f/nordic-q-a/111864/android-ble-connection-interval — https://e2e.ti.com/support/wireless-connectivity/bluetooth-group/bluetooth/f/bluetooth-forum/626571
- Supervision timeout de 20 s: https://issuetracker.google.com/issues/37074926
- ESP-IDF, recursos BLE do ESP32-C6: https://docs.espressif.com/projects/esp-idf/en/v5.4.1/esp32c6/api-guides/ble/ble-feature-support-status.html
- Ficha técnica do ESP32-C6: https://documentation.espressif.com/esp32-c6_datasheet_en.pdf
- Coded PHY, conectar em 1M e depois trocar: https://devzone.nordicsemi.com/f/nordic-q-a/107610/specific-android-tablet-model-isn-t-able-to-reliably-connect
- Testes de alcance com Coded: https://devzone.nordicsemi.com/nordic/nordic-blog/b/blog/posts/testing-long-range-coded-phy-with-nordic-solution-it-simply-works-922075585 — https://e2e.ti.com/support/wireless-connectivity/bluetooth-group/bluetooth/f/bluetooth-forum/842285 — https://software-dl.ti.com/lprf/ble5stack-docs-latest/docs/ble5stack/ble_user_guide/html/ble-stack-5.x/phy-coded.html
- Antena do XIAO ESP32-C6: https://wiki.seeedstudio.com/xiao_esp32c6_getting_started — https://forum.seeedstudio.com/t/xiao-esp32c6-switching-between-builtin-and-external-antenna/276374
- Consumo do C6 (relato de fórum): https://community.sparkfun.com/t/sparkfun-esp32-c6-mini-power-consumption/59861
- Corpo humano a 2,4 GHz: https://pmc.ncbi.nlm.nih.gov/articles/PMC6211019/ — https://par.nsf.gov/servlets/purl/10417231
- Even Realities: https://github.com/even-realities/EvenDemoApp — https://github.com/i-soxi/even-g2-protocol — https://www.evenrealities.com/blogs/even-insider/how-we-rebuilt-g2-from-the-inside-out
- MentraOS Bluetooth SDK: https://unpkg.com/@mentra/bluetooth-sdk@3.3.0/README.md

**Observações de honestidade:**
- Alguns sites (developer.chrome.com, MDN, docs.espressif.com, lists.w3.org) não abriram neste ambiente. Os dados deles vieram de resumos de busca. Os dados do Chromium e do MDN foram lidos direto do código-fonte no GitHub.
- Não confirmei preços em R$ hoje. O consumo de Wi-Fi (~80 mA) é uma estimativa.
- O atraso de 1 minuto para congelar é o valor padrão no código atual. Cada celular ou versão pode ter outro valor: meça no teste T1.
