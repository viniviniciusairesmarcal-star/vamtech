# 06 — Casa e oficina do Stark: como a VAMIA pode controlar a casa sem servidor e sem nuvem

> Pesquisa feita em 23/12/2026. Preços mudam rápido: confira antes de comprar.
> Observação: algumas páginas oficiais (Chrome e Espressif) não puderam ser abertas por inteiro nesta sessão; os dados delas vieram de resumos de busca. Onde há dúvida, está escrito "testar".

## 1) Resumo em 5 linhas

1. Dá, sim, para a VAMIA ligar luzes, TV e ar-condicionado **sem servidor e sem nuvem**, só com o celular e placas ESP32 baratas (≈ R$ 35 cada).
2. O caminho mais seguro e simples: **celular → Bluetooth (Web Bluetooth) → uma "Central" ESP32 em casa → ESP-NOW → nós (luz, IR, braço)**.
3. Controle de TV e ar-condicionado por **infravermelho** é o melhor custo-benefício: um LED IR de R$ 2 alcança ~10–16 m (cálculo abaixo) e não mexe na rede elétrica.
4. Para ligar coisas na tomada, use **tomada inteligente pronta e certificada** (Anatel + plugue NBR 14136). Nada de ligar relé em 127/220 V com as próprias mãos.
5. Matter/Thread e tomadas "Tuya" comuns **não são alcançáveis pelo navegador**; o "Dum-E" de verdade custa caro, mas um braço pequeno de 4 servos (≈ R$ 120–200) é um bom brinquedo de oficina.

## 2) O que existe de verdade (com números)

### 2.1 O que o navegador do Android consegue fazer (a PWA da VAMIA)

| Tecnologia | Funciona no Chrome Android? | Para que serve aqui | Limites |
|---|---|---|---|
| **Web Bluetooth** (BLE) | Sim (Chrome Android) | Falar com a Central ESP32 e com o óculos | Precisa de um toque do usuário para escolher o aparelho na 1ª vez; operações não podem ser feitas em paralelo (dá erro "em andamento"); Android trava por volta de **~7 conexões BLE** simultâneas (relato de fórum, não oficial). Para de funcionar com a tela/app em segundo plano. |
| **Web Serial** | Chegou ao Android no **Chrome 148 (beta, abril/2026)**, mas **cabo USB quase sempre volta lista vazia**; funciona por Bluetooth clássico (RFCOMM) | Configurar e "parear" placas pelo cabo, no PC | No celular, não conte com o cabo USB. No PC (Chrome/Edge) funciona bem. |
| **fetch() para IP da casa** (HTTP local) | Sim, desde o **Chrome 142** com a permissão **"Acesso à rede local" (LNA)** | Falar com tomadas Tasmota/ESPHome no Wi-Fi | Aparece um pedido de permissão. Com a permissão, o Chrome **libera o "conteúdo misto"** (página HTTPS chamando aparelho HTTP) se o endereço for IP privado (192.168.x.x), nome `.local`, ou se o código usar `targetAddressSpace: "local"`. O aparelho ainda precisa mandar **cabeçalhos CORS**, senão a resposta é bloqueada. WebSocket `ws://` local: liberação veio depois e ainda é incerta → testar. |
| **UDP / TCP cru** | **Não** | — | Navegador não abre UDP nem TCP direto. Por isso Matter e tomadas Tuya ficam de fora. |
| **IR do celular** (Xiaomi etc.) | **Não** pela web | — | Só app nativo acessa o emissor IR do telefone. |
| **Web Crypto (HMAC, AES)** | Sim (só em HTTPS, que a PWA já usa) | Assinar comandos para ninguém falsificar | — |

### 2.2 Rádios entre placas

- **ESP-NOW** (da Espressif): mensagem direta entre ESP32, **sem roteador**. Versão 1: até **250 bytes** por pacote; versão 2 (ESP-IDF 5.4+): até **1470 bytes**. Taxa padrão 1 Mbps. Teste da Espressif com ESP32-C6: latência **< 20 ms até 300 m** em campo aberto; modo Long Range chega a ~1 km (dentro de casa, paredes reduzem muito). Entrega **não é garantida** — por isso o protocolo abaixo tem confirmação (ACK). Tem criptografia própria, mas com poucos pares cifrados (padrão ~7).
- **BLE**: alcance típico de 10–30 m dentro de casa. Bom entre celular e Central.
- **Wi-Fi + HTTP**: usa o roteador. Bom para tomadas prontas (Tasmota/ESPHome).
- **Thread/Matter**: o ESP32-C6 (o mesmo chip do óculos!) tem rádio 802.15.4 para Thread. Mas: Matter usa IPv6/UDP (navegador não faz), exige certificados e um "controlador" (Google Home, chip-tool, ou firmware esp-matter controller). **O celular não tem rádio Thread**; precisaria de um "border router".

### 2.3 Firmwares prontos para tomadas e relés (locais, sem nuvem)

- **Tasmota**: liga/desliga por URL: `http://IP/cm?cmnd=Power%20TOGGLE` → responde `{"POWER":"ON"}`. Tem o comando **`Cors <domínio>`** para liberar só o site da VAMIA (não use `Cors *`, que libera qualquer site). Pode ter senha (mas vai em texto puro na URL).
- **ESPHome**: `POST /switch/<nome>/turn_on`. Desde a versão **2026.7.0** bloqueia outros sites por padrão; é preciso listar o site da VAMIA em `allowed_origins`. Tem componente **ESP-NOW** oficial.
- **Athom PG05-BR16A**: tomada **com plugue brasileiro, 16 A, que já vem com Tasmota** (vendida no AliExpress). Não achei prova de certificação Inmetro/Anatel → verifique o anúncio.
- **Sonoff Mini R4**: tem "modo DIY"/LAN (HTTP porta 8081, descoberta mDNS `_ewelink._tcp`), R$ 48–85 no Brasil. O modo DIY usa JSON por POST e provavelmente não manda CORS → do navegador deve falhar; testar. Atenção: o Mini R4 é **ligado dentro da caixa de parede** → instalação por eletricista.
- **Tomadas "Tuya" de loja** (Positivo, Intelbras, Elgin...): R$ 55–145. São boas e certificadas, **mas dependem de nuvem**. O controle local delas é TCP criptografado na porta 6668 com uma chave que só se pega pela conta da nuvem → **o navegador não alcança**. Regravar com OpenBeken (via "tuya-cloudcutter") só funciona em alguns modelos e exige cuidado.

### 2.4 Infravermelho (TV, ar, ventilador, som)

- A biblioteca **IRremoteESP8266** (também usada por Tasmota e ESPHome) suporta **mais de 100 protocolos**, incluindo ar-condicionado de marcas como Gree, Midea (Springer), Daikin, Samsung e outras. LG é a marca mais vendida de ar no Brasil (≈22% segundo GfK, dado da própria LG).
- LED **TSAL6200** (940 nm, 100 mA, 40 mW/sr, feixe 34°). Receptor **TSOP382**: sensibilidade mínima 0,15–0,35 mW/m²; a Vishay mediu **45 m** com esse LED a 250 mA.
- O ESP32 tem um periférico próprio (RMT) para gerar o sinal de 38 kHz.

### 2.5 Braços robóticos baratos ("Dum-E")

| Opção | Preço | O que faz |
|---|---|---|
| Braço de acrílico/MDF com 4 servos SG90/MG90S | ≈ R$ 120–200 (servos 4× ≈ R$ 49; kit europeu €31,50) | Pega coisas leves (≈ 60 g com folga). Brinquedo/estudo. |
| Imprimir na sua impressora 3D (MeArm) + 4 SG90 | ≈ R$ 60–80 | Mesmo resultado, mais barato. |
| **SO-101 (LeRobot)** 6 servos STS3215 | US$ 120–230 faça-você-mesmo; US$ 299 montado (+ impostos) | Braço "de IA" de verdade, aprende por imitação. Caro para agora. |

- SG90: torque **1,2–1,8 kg·cm** (varia por fabricante); pico de corrente 0,5–0,8 A cada.
- MG996R: 9,4–11 kg·cm, pico **2,5 A** → precisa fonte própria.

### 2.6 Segurança elétrica no Brasil

- Tensões: **127 V ou 220 V** conforme a cidade. Norma de instalação: **ABNT NBR 5410:2004** (revisão nova em consulta pública, ainda não publicada; propõe DR em todos os circuitos). A **NR-10** foi revisada em maio/2026 (Portaria 737).
- Plugues/tomadas: padrão **NBR 14136** (10 A e 20 A). Aparelho de rádio vendido no Brasil precisa de **homologação Anatel** (ex.: Intelbras ETW 1001 tem número Anatel no datasheet).
- **Abracopel**: 674 mortes por choque em 2023 e 725 em 2025 (anuário 2026); casas são um dos principais locais.
- Conclusão: **nada de mexer em fio de 127/220 V**. Use tomada inteligente pronta e certificada, e para interruptor de parede chame um eletricista.

## 3) Cálculos

### 3.1 Alcance do LED infravermelho
Fórmula da Vishay: distância máxima = √(intensidade do LED ÷ sensibilidade do receptor).
- LED a 100 mA: 40 mW/sr. Receptor pior caso: 0,35 mW/m².
- √(40 ÷ 0,35) = √114 ≈ **10,7 m** (pior caso). Com 0,15 mW/m²: √267 ≈ **16,3 m**.
- Conclusão: um LED só cobre um quarto ou sala. Use 2–3 LEDs em ângulos diferentes para não precisar mirar.

Resistor do LED (fonte 5 V, transistor perde ~0,2 V): R = (5 − 1,35 − 0,2) ÷ 0,1 A = **34,5 Ω → use 33 Ω, 1/2 W**. Potência de pico no resistor: 0,1² × 33 = 0,33 W, mas o LED pisca (38 kHz, cerca de 1/3 do tempo ligado) → média bem menor. **Nunca ligue o LED direto no pino do ESP32** (o pino aguenta ~20–40 mA).

### 3.2 Custo de bateria do óculos mandar ESP-NOW direto
- Mensagem de 32 bytes + ~60 bytes de cabeçalho = 736 bits ÷ 1 Mbps = 0,74 ms + 0,19 ms de preâmbulo ≈ **0,93 ms no ar** (~1,3 ms com confirmação).
- Corrente de pico do ESP32-C6 transmitindo no máximo: **~382 mA**. Energia: 0,38 A × 1,3 ms ≈ 0,0005 mA·s. Somando 50 ms acordando o rádio a ~100 mA: ≈ 0,0015 mAh por comando.
- 100 comandos por dia ≈ 0,15 mAh = **0,08 % da bateria de 200 mAh**. Desprezível.
- MAS: se o óculos deixar o Wi-Fi **escutando o tempo todo** (~80 mA), a bateria dura só ~2 h. Regra: o óculos **só transmite e volta a dormir**; quem escuta é a Central na tomada.

### 3.3 Atraso total "falei → luz acendeu"
- Reconhecimento de voz da VAMIA: ~0,5–1,5 s (o maior atraso).
- BLE celular → Central: 1–2 intervalos de conexão de 30–50 ms ≈ **30–100 ms**.
- ESP-NOW Central → nó: **< 20 ms**. Relé fecha: ~10 ms.
- Total do rádio: **< 0,15 s**. Ou seja: o gargalo é a voz, não a casa. Um botão no óculos é praticamente instantâneo.

### 3.4 Consumo dos nós da casa
- Um nó ESP32 + relé gasta ~0,5 W ligado o tempo todo. Por ano: 0,5 W × 8.760 h = 4,4 kWh × R$ 0,85/kWh ≈ **R$ 3,70 por ano**. Barato.

### 3.5 Quanto uma tomada de 10 A aguenta
- 10 A × 127 V = 1.270 W; 10 A × 220 V = 2.200 W. Os fabricantes avisam menos (ex.: Positivo 10 A = **1.000 W**). Respeite o valor da caixa.
- Chuveiro de 5.500 W em 127 V puxa 43 A; de 7.500 W em 220 V, 34 A → **jamais** em tomada inteligente. Ferro, aquecedor e ar-condicionado também não: para o ar, use **IR**.

### 3.6 O que o braço de SG90 levanta
- Torque 1,8 kg·cm; braço de 12 cm. O próprio braço (≈40 g no meio, 6 cm) já gasta 0,24 kg·cm.
- Sobra 1,56 kg·cm ÷ 12 cm = **130 g na ponta (teórico)**; com folga de 2× ≈ **60 g** (uma caneta, um dado, um pote pequeno).
- 4 servos × 0,7 A = **2,8 A de pico** → fonte 5 V 3 A separada, nunca pela USB do ESP32.

### 3.7 Segurança da mensagem assinada
- Etiqueta HMAC de 64 bits: chance de acertar por sorte = 1 em 2⁶⁴ ≈ 5 × 10⁻²⁰. A 100 tentativas por segundo, levaria ~3 bilhões de anos. O contador impede "gravar e repetir" um comando antigo.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### Arquitetura recomendada ("Casa JARVIS local")

```
[VAMIA no celular, PWA] --Web Bluetooth--> [CENTRAL ESP32 na tomada USB]
        |                                          |  ESP-NOW (sem roteador)
        |  (opcional) fetch com permissão LNA      +--> Nó IR (TV, ar, ventilador)
        +--> Tomada Tasmota/ESPHome no Wi-Fi        +--> Nó Relé de BAIXA tensão (fita LED 12 V, ventoinha 5 V)
                                                    +--> Braço robótico (oficina)
[Óculos VAMTECH, ESP32-C6] --ESP-NOW direto (modo sem celular, opcional)--> CENTRAL
```

Por que uma Central e não um BLE para cada aparelho? O Web Bluetooth pede escolha manual de cada aparelho, o Android trava perto de 7 conexões, e a PWA já usa uma conexão com o óculos. Com uma Central, a VAMIA fala com **uma** placa e ela distribui por ESP-NOW. A Central também pode já ser o **emissor IR** da sala (economiza uma placa).

### Protocolo "VAMIA-Casa v1" (proposta)

Quadro binário de **20 bytes** (cabe num pacote BLE padrão, sem negociar MTU, e num pacote ESP-NOW):

| Byte | Campo | Exemplo |
|---|---|---|
| 0 | versão (4 bits) + tipo (4 bits): 1=COMANDO, 2=ACK, 3=ESTADO, 4=EVENTO, 5=PAREAR | 0x11 |
| 1 | nó destino (0 = central, 255 = todos) | 3 = "sala" |
| 2 | canal/ponto do nó | 0 = luz, 1 = IR |
| 3 | operação: 1=LIGAR, 2=DESLIGAR, 3=ALTERNAR, 4=VALOR, 5=CENA, 6=IR_ENVIAR, 7=MOVER, 8=LER, 0xFF=PARAR TUDO | 3 |
| 4–5 | valor (inteiro 16 bits): brilho, temperatura, código IR salvo, ângulo | 23 (°C) |
| 6–9 | contador (32 bits, sempre crescente) — antirrepetição | 1042 |
| 10–11 | extra (ex.: id da resposta / tempo) | 0 |
| 12–19 | etiqueta HMAC-SHA256 (8 primeiros bytes) dos bytes 0–11 com chave secreta | — |

Regras:
1. Todo COMANDO recebe **ACK** com o mesmo contador e o resultado (ok/erro). Sem ACK em 300 ms → reenviar até 3 vezes (ESP-NOW não garante entrega).
2. O nó guarda o último contador aceito; contador menor ou igual = descarta (impede repetição).
3. **Chave** gerada no pareamento: a placa é ligada no PC pelo cabo e a VAMIA grava a chave via Web Serial (ou a placa mostra um código que você digita). A chave fica só no celular (IndexedDB) e na placa. Nada vai para servidor.
4. **PARAR TUDO (0xFF)** sempre aceito por todos os nós, desliga relés e solta o braço — botão de pânico.
5. Modo texto para depuração no cabo: `CMD sala.luz ALTERNAR` → útil para testar sem a VAMIA.
6. Do lado da VAMIA: a IA só precisa traduzir a frase para (nó, canal, operação, valor). Ex.: "VAMIA, deixa o ar em 23" → (sala, IR, VALOR, 23). Isso casa bem com as redes pequenas de comando que ela já tem: são poucas dezenas de intenções.

### Ordem de valor

**AGORA (≤ R$ 100 ou grátis)**

1. **Central ESP32 + emissor IR para TV e ar** — ganho: maior "efeito Jarvis" por real gasto, zero risco elétrico.
   - ESP32-C3 SuperMini ≈ R$ 35–37 (Mercado Livre); 2–3 LEDs IR 940 nm + transistor 2N2222/BC337 + resistores ≈ R$ 10; receptor IR (VS1838B/TSOP) para "aprender" o controle remoto ≈ R$ 5; fonte USB que você já tem. **Total ≈ R$ 50–55.**
   - Firmware: ESPHome ou código próprio com IRremoteESP8266.
2. **Protocolo VAMIA-Casa na PWA** (grátis, só código) — Web Bluetooth + HMAC com Web Crypto + tela "Casa" no HUD (ícone da luz/ar).
3. **Relé só para BAIXA tensão** (fita de LED 12 V, ventoinha 5 V, luz de bancada USB) — módulo relé 5 V ≈ R$ 11–18. Ganho: "luzes da oficina" sem perigo. Com R$ 30–45 a mais: segunda placa ESP32 como nó.
4. **Botão do óculos como atalho**: segurar o botão direito + mexer a cabeça (IMU) = alternar a luz/cena. Funciona mesmo com a voz errando. Grátis.

**DEPOIS (upgrade barato)**

5. **Tomada inteligente para abajur/ventilador** (R$ 55–145). Duas rotas:
   - Rota sem nuvem: Athom PG05-BR16A (já vem com Tasmota, plugue BR) + `Cors https://SEU-USUARIO.github.io` + permissão "rede local" no Chrome. Confirmar se o anúncio mostra certificação.
   - Rota mais segura: tomada certificada vendida no Brasil (Anatel + NBR 14136). Ela fica no app do fabricante; a VAMIA não controla direto. Aceitável se você aceitar a nuvem só para isso.
6. **Modo sem celular**: o óculos manda ESP-NOW direto para a Central (gasto de bateria desprezível, cálculo 3.2). Atenção: o ESP32-C6 divide o rádio entre BLE e Wi-Fi; testar estabilidade.
7. **Sensores na Central** (temperatura/umidade ≈ R$ 10–20) → a VAMIA mostra no HUD e sugere ligar o ar.
8. **Braço de 4 servos impresso (MeArm) ≈ R$ 60–80** — o "Dum-E" de mesa, só para brincar/ensinar. Fonte 5 V 3 A separada, grampos baixos, longe do rosto.

**NÃO VALE A PENA (agora)**

- Matter/Thread pela PWA: impossível no navegador; pelo ESP32-C6 como controlador é trabalho de semanas para pouco ganho.
- Regravar tomadas Tuya (cloudcutter/solda): risco e frustração; muitos modelos não são suportados.
- Ligar relé em 127/220 V você mesmo ou abrir Sonoff para regravar: risco de choque e incêndio.
- SO-101 (US$ 120–300 + impostos): legal, mas muito acima do orçamento.

### Kit inicial mínimo (preços aproximados, dez/2026)

| Item | Qtd | Preço aprox. |
|---|---|---|
| ESP32-C3 SuperMini (Central + IR) | 1 | R$ 36 |
| LED IR 940 nm (tipo TSAL6200) | 3 | R$ 6 |
| Transistor NPN (2N2222/BC337) + resistores 33 Ω e 1 kΩ | 1 kit | R$ 5 |
| Receptor IR 38 kHz (VS1838B/TSOP382) | 1 | R$ 5 |
| Módulo relé 5 V (só baixa tensão) | 1 | R$ 11–18 |
| Protoboard pequena + fios | 1 | R$ 15 |
| **Total** | | **≈ R$ 78–85** |

Compras importadas até US$ 50 em lojas do "Remessa Conforme": imposto federal zerado desde maio/2026 (Lei 15.502/2026), mas o **ICMS de 17–20 % continua**. A segunda placa (nó) e a tomada ficam para depois.

## 5) O que é ficção ou caro demais, e por quê

- **JARVIS que "entende tudo" e controla qualquer aparelho**: na vida real, cada aparelho fala uma "língua" diferente (IR, Wi-Fi, Zigbee, Matter). Não existe acesso mágico. A VAMIA controla o que tiver uma Central/nó ou firmware aberto.
- **Controlar a casa de outra pessoa / aparelhos que não são seus**: invadir rede ou aparelho alheio é crime (Lei 12.737/2012) e está fora do projeto. Só aparelhos seus, na sua rede.
- **Câmeras que reconhecem quem entra**: reconhecimento facial de visitantes e gravação escondida envolvem dados pessoais (**LGPD**). Se usar sensor, prefira presença simples (sensor de movimento), sem gravar rostos.
- **Dum-E que ajuda na solda e passa ferramentas**: braços com força e precisão para isso custam milhares de reais e são perigosos perto do rosto. Um braço de SG90 levanta ~60 g.
- **Fechaduras e portas comandadas pela voz**: possível tecnicamente, mas uma falha (bateria, voz mal entendida com 18 % de erro) pode trancar ou abrir a casa. Só depois, com fechadura certificada e chave física de reserva.
- **Matter/Thread direto do navegador**: impossível hoje (sem UDP, sem rádio Thread no celular, exige certificados).
- **Ligar tudo em segundo plano com a tela apagada**: a PWA perde o Bluetooth em segundo plano. Para automações por horário ("às 22 h apaga"), quem guarda a regra é a **Central**, não o celular.

## 6) Fontes (URLs)

Navegador / Web APIs
- https://developer.chrome.com/blog/local-network-access (permissão LNA, Chrome 142, liberação de conteúdo misto)
- https://groups.google.com/a/chromium.org/g/blink-dev/c/cwu_RUmBpzY (Intent to Ship LNA)
- https://groups.google.com/a/chromium.org/g/blink-dev/c/lRnFRIfzDMU (targetAddressSpace)
- https://groups.google.com/a/chromium.org/g/Blink-dev/c/O6GMKt44Ups (LNA para WebSockets)
- https://openpwa.net/reference/capabilities/local-network-access/
- https://developer.chrome.com/docs/capabilities/bluetooth
- https://groups.google.com/a/chromium.org/g/web-bluetooth/c/QQP6ExsKHRI (operações em paralelo)
- https://forum.espruino.com/conversations/298636 (limite ~7 conexões BLE no Android)
- https://groups.google.com/a/chromium.org/g/blink-dev/c/HBJ-uYFvkpM (Web Serial no Android)
- https://www.notebookcheck.net/Chrome-148-Beta-for-Android-adds-Web-Serial-SharedWorker-support.1269721.0.html
- https://developer.chrome.com/blog/serial-over-bluetooth
- https://gafferongames.com/post/why_cant_i_send_udp_packets_from_a_browser/

ESP32 / ESP-NOW / Matter
- https://docs.espressif.com/projects/espressif-esp-faq/en/latest/application-solution/esp-now.html
- https://docs.espressif.com/projects/esp-idf/en/v5.5/esp32/api-reference/network/esp_now.html
- https://developer.espressif.com/blog/esp-now-for-outdoor-applications/
- https://docs.espressif.com/projects/esp-idf/en/v5.5.7/esp32c6/api-guides/wifi.html
- https://community.sparkfun.com/t/sparkfun-esp32-c6-mini-power-consumption/59861 (pico ~382 mA)
- https://docs.espressif.com/projects/esp-matter/en/latest/esp32/controller.html
- https://developer.espressif.com/blog/matter-security-model/
- https://esphome.io/components/espnow/

Firmwares e tomadas
- https://github.com/tasmota/docs/blob/master/docs/Commands.md
- https://tasmota.github.io/docs/changelogs/changelog-7.2/ (comando Cors)
- https://github.com/arendst/Tasmota/discussions/24625
- https://esphome.io/web-api/ e https://esphome.io/components/web_server/ (allowed_origins)
- https://templates.blakadder.com/athom_PG05-BR16A.html
- https://help.sonoff.tech/docs/DIY-MODE-API-PROTOCOL
- https://github.com/openshwprojects/OpenBK7231T_App/wiki/BK7231T
- https://olhardigital.com.br/2026/04/15/reviews/3-tomadas-inteligentes-em-oferta-automatize-sua-casa-sem-gastar-muito/
- https://backend.intelbras.com/sites/default/files/2026-03/ETW%201001%20-%20Datasheet%2008.10.pdf
- https://www.magazineluiza.com.br/busca/modulo+de+rele

Infravermelho
- https://github.com/crankyoldgit/IRremoteESP8266
- https://tasmota.github.io/docs/Tasmota-IR
- https://www.esphome.io/components/climate/climate_ir
- https://www.digikey.com.br/en/products/detail/vishay-semiconductor-opto-division/TSAL6200/1681339
- https://www.electrokit.com/upload/product/41004/41004439/tsop382.pdf
- https://www.vishay.com/docs/80073/general.pdf
- https://marcaspelomundo.com.br/anunciantes/lg-investe-em-maior-eficiencia-energetica-para-avancar-no-mercado/

Braços robóticos
- https://botnroll.com/en/mounting-kits/3939-acrylic-mechanics-4-dof-arm-robot-learning-kit-with-4-sg90-servos-blue.html
- https://eventos.udesc.br/ocs/index.php/inova/2021/paper/download/1681/1191
- https://roboticscenter.ai/wiki/so-101
- https://www.seeedstudio.com/SO-101-Assembled-Kit-Pro-p-6691.html
- https://www.yorku.ca/professor/drsmith/2026/06/03/microservotests/ (corrente real do SG90)
- https://robocraze.com/blogs/post/mg995-vs-mg996r-vs-sg90-servo-comparison

Segurança elétrica, normas e impostos (Brasil)
- https://sienge.com.br/o-que-e-nbr-5410/
- https://www.osetoreletrico.com.br/revisao-da-nbr-5410-avanca-com-ajustes-tecnicos-e-devera-passar-por-segunda-consulta-publica/
- https://canalsolar.com.br/brasil-recorde-mortes-acidentes-eletricos/
- https://www.itatiaia.com.br/suldeminas/brasil-registra-mais-de-2-mil-acidentes-eletricos-pelo-3o-ano-seguido/
- https://forbes.com.br/forbes-money/2026/09/taxa-das-blusinhas-veja-como-ficam-as-compras-internacionais/
- https://www12.senado.leg.br/noticias/materias/2026/05/13/medida-provisoria-zera-taxa-das-blusinhas-para-importacoes-de-ate-us-50
