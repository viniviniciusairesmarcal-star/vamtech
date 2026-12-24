# 24 — Firmware que não trava e atualiza com segurança (ESP32-C6)

> Pesquisa feita em dez/2026. Placa: Seeed XIAO ESP32-C6 (512 KB de RAM, 4 MB de flash, BLE 5.3).
> Tudo aqui é software grátis. O único gasto opcional é uma 2ª placa para testes e um adaptador OTG.

## 1) Resumo em 5 linhas

1. "Nunca travar" não existe. O que existe é **travar e voltar sozinho em 1 segundo**, sem perder nada. Quem faz isso são os watchdogs (cães de guarda), o detector de bateria fraca e um "modo seguro".
2. A atualização segura sem Wi‑Fi já existe: **duas gavetas de firmware (A/B) + volta automática (rollback)**. Se a versão nova falhar, o óculos volta sozinho para a versão velha.
3. O PWA atual consegue mandar o firmware pelo **Web Bluetooth**, sem instalar nada. Calculei de **25 s a 2,5 min** por atualização, gastando cerca de **1% da bateria**.
4. Recomendação: **Arduino core 3.x + NimBLE** agora. Ele já vem com rollback, core dump e watchdog ligados por padrão. ESP‑IDF puro fica para depois. Zephyr não vale a pena agora.
5. Rede de segurança final: o chip tem um gravador na ROM, e a ROM **não pode ser apagada**. Com o botão BOOT e um cabo USB, o óculos sempre pode ser recuperado. Não dá para "matar" a placa com uma atualização ruim.

## 2) O que existe de verdade (com números)

### 2.1 A placa
- XIAO ESP32-C6: processador RISC‑V de 160 MHz, mais um núcleo de baixo consumo de 20 MHz. Tem 512 KB de SRAM, mais 16 KB de RAM de baixo consumo, e 4 MB de flash dentro do chip.
- Ela tem os botões **BOOT** e **RESET**. Segurar BOOT e apertar RESET liga o gravador da ROM, que fica gravado de fábrica e não pode ser apagado.
- Preço: US$ 5,20 na Seeed/Hackster (2024–2026). Para o Brasil, veja o cálculo 3.8.

### 2.2 As quatro formas de programar

| Opção | Bluetooth | Rollback A/B | Facilidade | Situação no C6 |
|---|---|---|---|---|
| **Arduino core 3.x** (é o ESP‑IDF por baixo) | NimBLE é o padrão nas bibliotecas atuais. A biblioteca BLE ganhou NimBLE na versão 3.3 (jun/2025) | **Já vem ligado.** Usa as funções `verifyOta()` e `verifyRollbackLater()` | Fácil | Maduro |
| **ESP‑IDF puro** | NimBLE ou Bluedroid | Ligado por padrão no IDF 6.2, com escolha "confirmar no início" ou "o app confirma" | Médio/difícil | O mais maduro |
| **Zephyr** | Driver BT para ESP32 existe | MCUboot + mcumgr (muito bom) | Difícil | Na placa XIAO C6, os testes automáticos do Zephyr **ignoram Bluetooth**. Ou seja, o BLE é menos testado |
| **NimBLE** (não é uma plataforma, é só a parte Bluetooth) | — | — | — | Gasta menos flash que o Bluedroid |

Números de memória do NimBLE, de fontes reais:
- A Espressif só diz que o NimBLE "precisa de menos heap e flash", sem dar números.
- Em fórum, uma pessoa mediu **−167 KB de flash** e −8,5 KB de heap ao trocar Bluedroid por NimBLE ajustado. Outra viu o NimBLE usar ~88 KB de heap com a configuração padrão.
- A biblioteca NimBLE‑Arduino (h2zero) diz gastar quase 50% menos flash e ~100 KB menos RAM que a biblioteca BLE antiga.
- No PR que pôs NimBLE na biblioteca BLE do Arduino, o ESP32‑C6 caiu cerca de **1,8 KB de RAM**.
- O C6 tem 512 KB de RAM. Então, com NimBLE, sobram centenas de KB para a tela, o IMU e as filas.

**Configuração padrão do Arduino 3.x** (arquivo `defconfig.common` do gerador de bibliotecas, ramo master, dez/2026). Já vem ligado:
- `BOOTLOADER_APP_ROLLBACK_ENABLE=y` (volta automática)
- NimBLE ligado, Bluedroid desligado
- `ESP_TASK_WDT_PANIC=y` (se uma tarefa travar, a placa reinicia)
- `ESP_COREDUMP_ENABLE_TO_FLASH=y` (relatório do travamento salvo na flash)
- A tabela de partições padrão já tem `app0` e `app1` de 1,25 MB cada e um `coredump` de 64 KB.

**Conclusão:** quase tudo que este tema pede já vem pronto no Arduino. Só falta *usar*.

### 2.3 Watchdogs (os "cães de guarda")
- **Watchdog de interrupção:** 300 ms por padrão. Pega o caso em que o chip fica preso com as interrupções desligadas.
- **Watchdog de tarefas (TWDT):** 5 s por padrão (pode ir de 1 a 60 s). Ele vigia a tarefa "ociosa" (idle). Você também pode inscrever as suas tarefas com `esp_task_wdt_add()` e "dar comida" a elas com `esp_task_wdt_reset()`. No ESP‑IDF puro ele só avisa. No Arduino ele reinicia a placa (opção PANIC).
- **Watchdog RTC:** vigia o tempo de partida do chip, do boot até o `main`.
- Cuidado: apagar uma área grande da flash (por exemplo, no começo de uma OTA) pode demorar mais que 5 s e disparar o TWDT. A própria documentação avisa disso.

### 2.4 Detector de bateria fraca (brownout)
- O C6 tem níveis fixos: **2,51 V** (padrão), 2,64 V, 2,76 V, 2,92 V, 3,10 V e 3,27 V. Abaixo do nível escolhido, ele reinicia o chip para não gravar lixo na flash.
- Isso é medido no 3,3 V do chip, não na bateria. Por isso o firmware **também** precisa medir a bateria e desligar com calma antes de chegar lá.
- A biblioteca de configurações (NVS) tem uma opção para energia instável, `NVS_FLASH_VERIFY_ERASE`: ela confere se cada apagamento deu certo. A documentação também recomenda guardar os dados de fábrica numa partição só de leitura.

### 2.5 OTA com A/B e rollback (como funciona de verdade)
- O firmware novo é gravado na gaveta que **não** está em uso. A gaveta atual não é tocada. Se a energia cair no meio, o óculos continua ligando na versão velha (o "modo seguro" da Espressif).
- A partição `otadata` tem 2 setores, de propósito: se a energia cair enquanto ela é escrita, um contador diz qual cópia é a válida.
- Os estados da versão nova:
  - `NEW`: acabou de ser gravada.
  - `PENDING_VERIFY`: está ligando pela 1ª vez.
  - `VALID`: confirmada.
  - `INVALID` ou `ABORTED`: rejeitada, volta para a velha.
- Se a versão nova **reiniciar, travar ou perder energia antes de ser confirmada**, o bootloader volta para a versão anterior no próximo boot. Ela tem **uma única chance**.
- Ponto fraco: se a versão nova liga, não trava, mas também **nunca confirma**, ela fica rodando "pendente". Por isso é preciso um temporizador nosso, explicado no item 4.
- "Anti‑rollback" (impedir voltar a versões velhas) gasta eFuses: são 16 bits no C6, no máximo 16 usos, e é irreversível. **Não usar.**

### 2.6 OTA por Bluetooth: o que já existe pronto
- **Espressif `ble_ota`** (esp-iot-solution): suporta o C6 desde a v0.1.8 e tem modo NimBLE. O protocolo é simples:
  - O app manda a imagem em blocos de 4 KB, cada um com CRC16.
  - O chip responde "ok" ou "erro, mande de novo o setor X".
  - Para mais velocidade, a Espressif recomenda MTU de 517.
  - Tem também OTA **delta** (só a diferença entre versões). Num projeto da comunidade com Wi‑Fi, o patch ficou com 7–25% do tamanho da imagem.
- **ArduinoBleOTA** (vovagorodok, v2.0.11 de mai/2026) e **gb88/bleota**: bibliotecas Arduino com página web ou app.
- **Zephyr:** MCUboot + mcumgr + a página **mcumgr-web**, que atualiza pelo Web Bluetooth no navegador. É o caminho mais "pronto", mas obriga a usar Zephyr.
- Velocidades relatadas em fóruns: ~950 KB em menos de 30 s com MTU 512; "mais de 1 MB por minuto"; e também casos de 7 minutos (MTU baixo, app ruim). **Não achei nenhuma medição publicada de Web Bluetooth no Android.** Por isso fiz o cálculo em 3.1.

### 2.7 Atualizar por cabo, pela página web
- O **esptool-js** (oficial da Espressif) grava ESP32 pelo navegador, com Web Serial, no Chrome ou Edge do PC. No Android funciona pelo *web-serial-polyfill*, que usa WebUSB com um adaptador OTG. Já tem o arquivo de suporte do ESP32‑C6.
- O Web Serial nativo chegou ao Chrome Android 148 (beta, abr/2026). Mas ele só lista portas se o Android expuser porta serial com fio. Hoje, na prática, **o caminho no celular é WebUSB + OTG**. Teste no seu aparelho.

### 2.8 Testes
- **ESP‑IDF no Linux:** dá para compilar partes do código para rodar no PC, com Unity e CMock. Ainda é marcado como "experimental".
- **Wokwi:** simula o ESP32‑C6. A tabela de recursos do Wokwi marca o Wi‑Fi como suportado, mas **não confirma Bluetooth**. Assuma que BLE **não** é simulado. O plano grátis de CI dá cerca de **5 minutos de simulação a cada 30 dias**.

## 3) Cálculos

### 3.1 Velocidade da atualização pelo Web Bluetooth
- Com MTU 517, cada pacote do protocolo `ble_ota` leva 517 − 7 = **510 bytes** úteis.
- Um setor de 4096 bytes precisa de ⌈4096 / 510⌉ = **9 pacotes**. Depois vem 1 "ok" do chip, o que custa cerca de 2 intervalos de conexão.

| Cenário | Intervalo | Pacotes por intervalo | Intervalos por setor | Tempo por setor | Velocidade |
|---|---|---|---|---|---|
| Bom | 15 ms | 4 | ⌈9/4⌉ + 2 = 5 | 75 ms | **53 KB/s** |
| Médio (comum no Android) | 45 ms | 4 | 5 | 225 ms | **18 KB/s** |
| Ruim | 45 ms | 1 | 9 + 2 = 11 | 495 ms | **8 KB/s** |

### 3.2 Tempo total
- Imagem de 800 KB (ESP‑IDF enxuto): 16 s (bom), 44 s (médio), 100 s (ruim).
- Imagem de 1200 KB (Arduino com BLE): 24 s, 67 s, 150 s.
- **Conclusão:** de meio minuto a 2,5 minutos. Dá para fazer, sem Wi‑Fi.

### 3.3 Bateria gasta numa atualização
- Pior caso: 4 min a ~40 mA (rádio + gravação na flash; valor estimado, meça o seu).
- 40 × 4 / 60 = **2,7 mAh**, ou seja, 2,7 / 200 = **1,3% da bateria**.
- Regra: só atualizar com bateria ≥ 40%. Não é por falta de energia. É para nunca chegar perto do brownout no meio.

### 3.4 Desgaste da flash
- A flash interna aguenta **≥100.000 apagamentos por setor** e guarda os dados por 20 anos (datasheets do ESP32/S3 e equipe da Espressif).
- **OTA:** cada atualização apaga cada setor da gaveta 1 vez. Uma atualização por dia durante 10 anos dá 3.650 apagamentos, ou seja, **3,65%** da vida da flash. Não é problema.
- **Configurações (NVS):** uma página de 4 KB guarda 126 registros. Com 4 páginas úteis em rodízio, cada página é apagada a cada ~504 gravações.
  - 1 gravação por minuto → 525.600 por ano ÷ 504 = 1.043 apagamentos por página por ano. Isso dá **~96 anos** no ideal, ou **~24 anos** num caso realista (4× pior).
  - 1 gravação por **segundo** → 62.571 apagamentos por página por ano. A flash morre em **~1,6 ano**, ou **~5 meses** no caso realista.
- **Regra de ouro:** nunca gravar a cada segundo. Junte as mudanças na RAM e grave só quando algo mudar, no máximo 1 vez a cada 5 minutos, e ao desligar. Contadores que só precisam sobreviver a um reinício vão na RAM RTC (`RTC_NOINIT_ATTR`), que tem desgaste zero.

### 3.5 Tamanho do relatório de travamento (core dump)
- A fórmula da Espressif: 20 + N × (12 + TCB + maior pilha).
- Com 9 tarefas, TCB de ~400 B e maior pilha de 5 KB: 20 + 9 × (12 + 400 + 5120) = **49.808 bytes, cerca de 49 KB**. A partição de 64 KB serve.

### 3.6 Mapa da flash de 4 MB que eu proponho
| Partição | Endereço | Tamanho |
|---|---|---|
| bootloader + tabela | 0x0 a 0x8FFF | — |
| nvs | 0x9000 | 20 KB |
| otadata | 0xE000 | 8 KB |
| ota_0 (gaveta A) | 0x10000 | 1,5 MB |
| ota_1 (gaveta B) | 0x190000 | 1,5 MB |
| coredump | 0x310000 | 64 KB |
| storage (LittleFS: ícones, fontes) | 0x320000 | **896 KB** |

Conta: 0x10000 + 2 × 0x180000 + 0x10000 = 0x320000. Sobram 4 MB − 3,125 MB = 896 KB.

### 3.7 Tempo para confirmar a versão nova
- O auto‑teste (tela, IMU, BLE anunciando) leva menos de 2 s.
- Depois, esperamos o PWA reconectar e mandar "confirmo". Damos **90 s**.
- Se ninguém confirmar, o firmware se marca inválido e reinicia, voltando para a versão velha. Assim, um firmware que "liga mas não conversa com o celular" nunca fica preso no óculos.

### 3.8 Preço de uma 2ª placa para testes (estimativa, dez/2026)
- US$ 5,20 × R$ 5,50 (câmbio suposto, confira o do dia) = R$ 28,60.
- \+ 20% de imposto de importação (Remessa Conforme, até US$ 50) = R$ 34,30.
- \+ ICMS de ~17% "por dentro" = 34,30 / 0,83 ≈ **R$ 41**, mais o frete.
- Em loja brasileira, deve ficar entre R$ 60 e 90 (não achei preço confirmado). Adaptador USB‑C OTG: ~R$ 10–20.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis), em ordem de ganho
1. **Usar Arduino core 3.x + NimBLE.** Se usar PlatformIO, ele precisa do fork *pioarduino*, porque o PlatformIO oficial não tem o core 3.x.
   - Ganho: rollback, core dump e watchdog já vêm prontos, e sobra RAM.
2. **Confirmação manual da versão nova.** No sketch:
   - `bool verifyRollbackLater(){ return true; }` faz o Arduino não confirmar sozinho.
   - Depois do auto‑teste **e** do "confirmo" do PWA, chame `esp_ota_mark_app_valid_cancel_rollback()`.
   - Se der 90 s sem confirmação, chame `esp_ota_mark_app_invalid_rollback_and_reboot()`.
   - Ganho: uma atualização ruim nunca "mata" o óculos.
3. **Modo seguro contra boot em laço.**
   - Guarde um contador de boots na RAM RTC. Se a placa reiniciar 3 vezes em menos de 60 s por pânico ou watchdog (`esp_reset_reason()`), ela liga em **modo seguro**: só BLE e OTA, sem animações e sem IMU.
   - O HUD mostra "MODO SEGURO".
   - Ganho: dá para consertar pelo celular mesmo com um bug grave.
4. **Watchdog em todas as tarefas.**
   - Cada tarefa (tela, IMU, BLE, botões) se inscreve no TWDT e "dá comida" a ele no seu laço. Timeout de 5 s.
   - Antes de apagar flash grande, aumente o timeout para 30 s.
   - Nada de `delay()` longo nem laço infinito sem `vTaskDelay`.
5. **Bateria: desligar com calma.**
   - Meça a bateria com um divisor de 2 resistores de 220 kΩ num pino ADC (~R$ 1).
   - Abaixo de 3,45 V: salve as configurações, apague a tela e entre em deep sleep.
   - Recuse OTA abaixo de 3,75 V (~40%).
   - Deixe o brownout em 2,64–2,76 V, como última barreira.
6. **Protocolo com aperto de mão de versão.** Uma característica BLE "Info" de leitura devolve um pacote pequeno, por exemplo: `{proto:3, fw:"0.5.0", hw:"v0.4", build:"a1b2c3", minApp:2, features:0b1011}`.
   - O PWA sabe falar `proto` de 2 a 4. Se o firmware for mais velho, ele oferece atualizar. Se for mais novo, ele pede para recarregar a página.
   - Campos desconhecidos são **ignorados**, nunca dão erro.
   - O PWA e o `.bin` ficam **no mesmo repositório do GitHub Pages**, com um `firmware/manifest.json` (versão, tamanho, SHA‑256, proto). Assim o par app+firmware sempre combina, e o service worker guarda os dois para uso offline.
7. **Relatório de travamento para o PWA.**
   - Ao ligar, se `esp_core_dump_image_get()` achar um dump, o firmware manda pelo BLE um resumo: o motivo do pânico (`esp_core_dump_get_panic_reason`) e o endereço do erro.
   - O PWA mostra o resumo e guarda no próprio celular. Depois o dump é apagado.
   - Fica tudo local, sem servidor. O dump pode conter pedaços de frases da VAMIA que estavam na RAM, então ele não sai do celular. Isso combina com a LGPD e com a regra do projeto.
8. **Testes em 3 níveis.**
   - (a) **No PC:** toda a lógica que não depende do hardware (o parser do protocolo, a máquina de estados da OTA, o cálculo da bateria) fica em arquivos `.c/.cpp` puros, testados com Unity em segundos (PlatformIO `native`).
   - (b) **No Wokwi:** tela OLED, botões e IMU, sem BLE.
   - (c) **Com o hardware:** uma página de teste no PWA que conecta, atualiza, desliga o óculos no meio da OTA, reconecta e confere se ele voltou para a versão velha. Rode **10 atualizações seguidas** antes de usar uma versão no rosto.

**Fluxo de atualização que você vai usar (sem instalar nada):**
1. Abra o PWA. Ele já baixou o `manifest.json` e o `.bin` novos do GitHub Pages.
2. Conecte o óculos. O PWA lê a "Info" e compara as versões.
3. Aparece "Atualização 0.5.0 disponível". O PWA checa a bateria do óculos (≥ 40%) e a do celular.
4. **Segure o botão direito por 2 s.** É uma confirmação física, para ninguém por perto conseguir atualizar seu óculos sem você.
5. O óculos para as animações e mostra "ATUALIZANDO 37%". O PWA manda o cabeçalho: tamanho, SHA‑256 e versão.
6. O PWA manda blocos de 4 KB com CRC. Se a conexão cair, ele reconecta e **continua do último bloco bom**.
7. No fim, o óculos confere o SHA‑256 da gaveta inteira. Opcional: também confere uma assinatura Ed25519 sua, assim só firmware assinado por você é aceito. Depois ele muda a gaveta de boot e reinicia.
8. A versão nova faz o auto‑teste e espera o "confirmo" do PWA por até 90 s. Sem confirmação, volta sozinha para a velha.
9. O PWA mostra "Atualizado para 0.5.0 ✔".

**Plano B (cabo):** uma página "Recuperar" no mesmo PWA, com esptool-js.
- No PC: Chrome + cabo USB‑C.
- No celular: Chrome + adaptador OTG (WebUSB). Teste no seu aparelho.
- Segure BOOT, aperte RESET e grave a imagem completa.

Segurança do Bluetooth: use pareamento BLE com "LE Secure Connections" e exija o botão físico para entrar em OTA. Isso protege **o seu** óculos. Não é nada contra aparelhos de outras pessoas.

### DEPOIS (barato)
- **2ª placa XIAO C6 como "cobaia"** (~R$ 41–90). Toda versão nova roda nela primeiro. Ganho: zero risco no óculos.
- **OTA delta** (`esp_delta_ota` / `ble_ota`): manda só a diferença, cerca de 7–25% da imagem, e a OTA cai para poucos segundos. Exige guardar a versão base e mais ferramentas. Vale quando as atualizações ficarem frequentes.
- **Migrar para ESP‑IDF puro** (ou Arduino como componente do IDF), quando o projeto crescer. Ganho: mais controle pelo menuconfig e uma imagem menor (≈800 KB contra ≈1,2 MB, ou seja, OTA cerca de 30% mais rápida).

### NÃO VALE A PENA (agora)
- **Zephyr + MCUboot:** é ótimo e tem atualização web pronta, mas o BLE no XIAO C6 é pouco testado, tudo teria que ser reescrito e o aprendizado é lento.
- **Secure Boot / criptografia da flash por eFuse:** é irreversível. Um erro e a placa fica inútil. Para um projeto de hobby, a assinatura Ed25519 feita no próprio app já protege o suficiente.
- **Anti‑rollback por eFuse:** máximo de 16 usos e irreversível.
- **Atualizar o bootloader por OTA:** se a energia cair no meio, só o cabo salva. Deixe o bootloader fixo.
- **Wokwi pago só para CI:** os testes no PC + o teste com hardware cobrem quase tudo.

## 5) O que é ficção ou caro demais, e por quê
- **"Firmware que nunca trava" (tipo o Jarvis, que nunca cai):** é ficção. Até aviões e satélites travam. O que eles têm é **recuperação rápida e automática**: watchdogs, cópias redundantes, modo seguro. É exatamente o plano acima, em versão de bolso.
- **Atualização "instantânea" e invisível do Tony Stark:** com BLE, o limite físico fica em dezenas de KB/s. Uma imagem de 1 MB leva no mínimo ~20 s. Só o delta chega perto de "instantâneo".
- **Provar matematicamente que o código não tem bugs (verificação formal):** existe na indústria aeroespacial, mas custa meses de especialistas. Não cabe aqui.
- **Rodar a OTA em segundo plano, com o PWA fechado:** o Web Bluetooth precisa da página aberta. A reconexão sem a janela de escolha (`getDevices`) ainda está atrás de uma flag no Chrome Android. Então a OTA é sempre "com o PWA aberto na tela".
- **Simular o Bluetooth no Wokwi:** não confirmado. O BLE só se testa no hardware real.

## 6) Fontes (URLs)
- ESP‑IDF OTA, rollback, estados, otadata (fonte da documentação, master/6.x): https://raw.githubusercontent.com/espressif/esp-idf/master/docs/en/api-reference/system/ota.rst
- ESP‑IDF 6.2, rollback ligado por padrão: https://docs.espressif.com/projects/esp-idf/en/latest/esp32/migration-guides/release-6.x/6.2/system.html
- Watchdogs: https://raw.githubusercontent.com/espressif/esp-idf/master/docs/en/api-reference/system/wdts.rst
- Timeouts padrão (TWDT 5 s, IWDT 300 ms): https://raw.githubusercontent.com/espressif/esp-idf/master/components/esp_system/Kconfig
- Níveis de brownout do ESP32‑C6: https://raw.githubusercontent.com/espressif/esp-idf/master/components/esp_hw_support/port/esp32c6/Kconfig.hw_support
- Core dump: https://raw.githubusercontent.com/espressif/esp-idf/master/docs/en/api-guides/core_dump.rst
- Funções de core dump: https://sourcevu.sysprogs.com/espressif/esp-idf/files/components/espcoredump/include/esp_core_dump.h
- NVS (desgaste, energia instável): https://raw.githubusercontent.com/espressif/esp-idf/master/docs/en/api-reference/storage/nvs_flash.rst
- Tabelas de partição: https://raw.githubusercontent.com/espressif/esp-idf/master/docs/en/api-guides/partition-tables.rst
- NimBLE x Bluedroid: https://docs.espressif.com/projects/esp-idf/en/v5.5.1/esp32/api-guides/ble/overview.html e https://esp32.com/viewtopic.php?p=127978 e https://esp32.com/viewtopic.php?p=114383
- NimBLE‑Arduino: https://raw.githubusercontent.com/h2zero/NimBLE-Arduino/master/README.md
- NimBLE na biblioteca BLE do Arduino (3.3): https://github.com/espressif/arduino-esp32/pull/11424
- Ganchos de rollback do Arduino: https://raw.githubusercontent.com/espressif/arduino-esp32/master/cores/esp32/esp32-hal-misc.c
- Configuração padrão do Arduino: https://raw.githubusercontent.com/espressif/esp32-arduino-lib-builder/master/configs/defconfig.common
- Partições padrão do Arduino: https://raw.githubusercontent.com/espressif/arduino-esp32/master/tools/partitions/default.csv
- Espressif BLE OTA (protocolo, MTU 517, delta): https://raw.githubusercontent.com/espressif/esp-iot-solution/master/examples/bluetooth/ble_ota/README.md e https://components.espressif.com/components/espressif/ble_ota/versions/0.1.16/changelog
- esp_ota_service / ota_ble: https://components.espressif.com/components/espressif/esp_ota_service/examples/ota_ble
- OTA delta: https://components.espressif.com/components/espressif/esp_delta_ota e https://github.com/ESP32-Musings/esp32_compressed_delta_ota_update
- ArduinoBleOTA: https://www.arduinolibraries.info/libraries/vovagorodok_arduino-ble-ota ; bleota: https://github.com/gb88/bleota
- Velocidades de OTA em fórum: https://esp32.com/viewtopic.php?p=116298 e https://esp32.com/viewtopic.php?p=70700
- MTU no Android / Web Bluetooth: https://github.com/WebBluetoothCG/web-bluetooth/issues/383
- getDevices / reconexão: https://developer.mozilla.org/docs/Web/API/Bluetooth/getDevices e https://github.com/WebBluetoothCG/web-bluetooth/blob/158ebcbda139497849a41d826d5191fa4d9e61e7/implementation-status.md
- mcumgr‑web (Zephyr): https://github.com/boogie/mcumgr-web ; SMP do Zephyr: https://docs.zephyrproject.org/latest/services/device_mgmt/mcumgr.html
- Placa XIAO C6 no Zephyr (BT ignorado nos testes): https://raw.githubusercontent.com/zephyrproject-rtos/zephyr/main/boards/seeed/xiao_esp32c6/xiao_esp32c6_hpcore.yaml
- esptool-js (Android via polyfill): https://raw.githubusercontent.com/espressif/esptool-js/main/README.md ; WebSerial ESPTool: https://github.com/Jason2866/WebSerial_ESPTool
- Web Serial no Android: https://groups.google.com/a/chromium.org/g/blink-dev/c/HBJ-uYFvkpM e https://www.notebookcheck.net/Chrome-148-Beta-for-Android-adds-Web-Serial-SharedWorker-support.1269721.0.html
- Testes no Linux (ESP‑IDF): https://docs.espressif.com/projects/esp-idf/en/v5.0.7/esp32/api-guides/linux-host-testing.html
- Wokwi (chips simulados, CI): https://docs.wokwi.com/guides/esp32 e https://docs.wokwi.com/wokwi-ci/getting-started
- XIAO ESP32‑C6 (RAM/flash): https://wiki.seeedstudio.com/xiao_esp32c6_getting_started e https://www.cnx-software.com/2024/05/22/tiny-xiao-esp32c6-wifi-ble-and-802-15-4-iot-board-offers-up-to-16-gpio-pins/
- Preço: https://hackster.io/products/buy/110637 e https://linuxgizmos.com/seeed-studio-xiao-esp32c6-with-matter-support-starts-at-5-20/
- Endurance da flash: https://esp32.com/viewtopic.php?p=153811 e https://esp32.com/viewtopic.php?p=91717
- PlatformIO + pioarduino: https://community.platformio.org/t/how-to-flash-xiao-seeed-esp32-c6/44742/2 e https://github.com/platformio/platform-espressif32/issues/1694

> Observação: os sites docs.espressif.com, docs.zephyrproject.org e docs.wokwi.com estavam bloqueados para leitura direta nesta sessão. Li os mesmos textos pelos arquivos-fonte no GitHub (raw) ou pelos trechos da busca.
