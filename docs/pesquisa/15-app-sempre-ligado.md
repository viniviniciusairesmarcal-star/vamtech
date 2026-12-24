# 15 — VAMIA sempre ligada: como fazer o app não "dormir"

Pesquisa feita em dezembro de 2026. Tema: o maior limite prático de um "JARVIS no celular". Hoje a VAMIA para de funcionar quando o app não está aberto. Aqui está o que dá e o que não dá para resolver, de graça e sem servidor.

---

## 1) Resumo em 5 linhas

1. Uma PWA (app de site) no Android **não consegue** ficar ouvindo o microfone nem manter os óculos conectados por Bluetooth de forma confiável com a tela desligada. Isso é uma regra do Chrome e do Android, não um erro seu.
2. A saída grátis é um **app Android de verdade** (APK) com um "serviço em primeiro plano" (aquela notificação fixa). Ele mantém o Bluetooth dos óculos e o microfone vivos.
3. O caminho mais curto: **embrulhar a VAMIA atual com Capacitor** (grátis, código aberto) + 2 plugins (Bluetooth e serviço em primeiro plano). Quase todo o código JavaScript continua o mesmo.
4. Ficar **sempre ouvindo** uma palavra ("Ei VAMIA") gasta cerca de **3% a 25% da bateria por dia**, conforme o modelo. Usar o **botão dos óculos** para falar gasta só cerca de **1,5% por dia**. Comece pelo botão.
5. Distribuição: desde 30/09/2026 o Brasil exige desenvolvedor verificado nas lojas. Para uso próprio isso não atrapalha: instale pelo **cabo (ADB)** ou use a "distribuição limitada" (grátis, até 50 aparelhos).

---

## 2) O que existe de verdade (com números)

### 2.1 O que uma PWA consegue fazer em segundo plano no Android

| Recurso | Funciona com o app fechado ou a tela desligada? | Detalhe |
|---|---|---|
| **Service worker** | Só por poucos segundos, quando chega um evento (push, sync) | Não tem microfone nem Web Bluetooth. Não serve para ouvir você. |
| **Periodic Background Sync** | Só se a PWA estiver instalada, e o Chrome decide quando | A frequência depende do "engajamento" com o site. O exemplo do Google usa 1 vez por dia. Serve para atualizar dados, não para conversar. |
| **Push (notificação)** | Precisa de **servidor** | Quem envia o push é um servidor seu, passando pelo serviço do Google (FCM). Sem servidor não existe push. A ideia de "lembrete local agendado" (Notification Triggers) foi testada no Chrome e abandonada. |
| **Wake Lock** | Não | Só impede a **tela** de apagar. A trava cai sozinha quando a página sai da frente. |
| **Timers (setInterval)** | Muito lentos | Desde o Chrome 88, depois de 5 minutos escondida, a página só "acorda" cerca de 1 vez por minuto. Páginas com som tocando ou chamada (WebRTC) escapam dessa regra. |
| **Web Bluetooth** | Instável | Li o código atual do Chromium (arquivo `web_bluetooth_service_impl.cc`, dezembro/2026). Quando a aba fica escondida, o Chrome só desliga a "busca por anúncios". A conexão em si não é cortada de propósito. Mas a página pode ser congelada e o Android pode matar o Chrome para poupar memória. Aí os óculos desconectam. **Sem garantia.** |
| **Microfone (getUserMedia)** | Às vezes, por um tempo | O Chrome tem um aviso de "site usando o microfone" para abas em segundo plano. Mas não há promessa de que continue. O Android pode fechar o Chrome a qualquer hora. |
| **Truque de tocar áudio silencioso / Media Session** | Gambiarra | Às vezes mantém a aba "acordada", mas gasta bateria, pode quebrar a cada versão do Chrome e não protege contra os "matadores de apps" das marcas. |

**Conclusão:** uma PWA pura = VAMIA funcionando **só com o app aberto e a tela ligada**. Nenhuma API web resolve isso hoje.

### 2.2 O que um app Android nativo consegue

- **Serviço em primeiro plano** (em inglês, *foreground service*): o app mostra uma notificação fixa ("VAMIA ligada") e o Android passa a tratá-lo como "em uso". No Android 14 ou mais novo, é preciso declarar o tipo:
  - `connectedDevice`: para o Bluetooth dos óculos. Exige a permissão BLUETOOTH_CONNECT.
  - `microphone`: para ouvir. Exige a permissão RECORD_AUDIO.
- **Regra importante do microfone:** o serviço de microfone **só pode ser criado com o app visível na tela**. Também vale se você tocar na notificação ou num widget. Depois de criado, ele continua funcionando com a tela desligada. Se o sistema matar o app, ele **não pode** religar o microfone sozinho. Você precisa tocar na notificação, num widget ou num botão rápido.
- **Companion Device Manager (CDM):** o Android "associa" os óculos ao app. Quando os óculos aparecem por perto, o sistema acorda o app. Com a permissão `REQUEST_COMPANION_START_FOREGROUND_SERVICES_FROM_BACKGROUND`, o app pode ligar o serviço de Bluetooth mesmo estando fechado. O microfone continua com a regra acima. O próprio Google recomenda o CDM para quem precisa receber avisos de um aparelho BLE por muito tempo.
- **Conexão BLE com `autoConnect=true`:** o Android reconecta sozinho quando os óculos voltam a ficar ao alcance.
- **Doze (modo soneca):** com a tela desligada e o celular parado, o Android ignora as "travas" para manter o processador acordado e corta a internet. A VAMIA não usa internet, então isso pesa menos. Mesmo assim, coloque o app como "Sem restrições" na bateria. O Google diz que essa isenção é aceitável para apps de acessório que mantêm conexão permanente.

### 2.3 As marcas que matam apps (dados do dontkillmyapp.com)

O site dontkillmyapp.com junta relatos de desenvolvedores sobre marcas que fecham apps em segundo plano. Nos rankings divulgados, a **Samsung** chegou a ficar em 1º lugar como a pior, depois do Android 11. A **Xiaomi** aparece sempre entre as mais agressivas. A **Motorola** tem menos relatos, mas há queixas sobre o app "Battery care".

O que fazer em cada uma (os nomes dos menus mudam conforme a versão):

- **Samsung (One UI):** Configurações > Bateria > Limites de uso em segundo plano. Tire a VAMIA de "Apps em suspensão" e de "Apps em suspensão profunda". Coloque em "**Apps que nunca são suspensos**". A Samsung manda para a "suspensão profunda" os apps sem uso há cerca de 16 dias. Ali eles não fazem nada, nem notificação.
- **Xiaomi (HyperOS/MIUI):** ative "**Início automático**". Em Economia de bateria do app, escolha "**Sem restrições**". Na tela de apps recentes, **trave o app com o cadeado**.
- **Motorola:** no app VAMIA, vá em Bateria e tire a "restrição em segundo plano". Desligue a "Bateria adaptável". Há relatos de que o "Battery care" fecha apps mesmo desligado. O site diz que, para o desenvolvedor, "não há solução no momento".

### 2.4 Os embrulhos ("wrappers") grátis

| Opção | O que é | Resolve o segundo plano? |
|---|---|---|
| **TWA com Bubblewrap** | Gera um APK que abre a sua PWA no próprio Chrome, em tela cheia | **Não.** Por dentro continua sendo o Chrome, com as mesmas regras. O app de fora nem acessa os dados da página. Só serve para ter ícone e APK. |
| **Capacitor** (ou o antigo Cordova) | Coloca o seu HTML/JS dentro de um app Android com WebView e plugins nativos | **Sim**, com plugins. Atenção: **o Web Bluetooth não existe dentro de WebView**. É preciso trocar pelo plugin `@capacitor-community/bluetooth-le` (licença MIT, versão 9). Para o serviço use `@capawesome-team/capacitor-android-foreground-service` (MIT, versão 9). Os dois são grátis. |
| **App mínimo em Kotlin** | Um app nativo pequeno, só com serviço + BLE + microfone | **Sim**, e é o mais confiável. Mas você teria que reescrever ou portar a voz e os comandos da VAMIA. |

### 2.5 Distribuir sem Play Store (mudou em 2026!)

- **Verificação de desenvolvedor:** desde **30/09/2026**, no **Brasil**, Indonésia, Singapura e Tailândia, 7 lojas checam se o app vem de desenvolvedor verificado: Google Play, Galaxy Store, GetApps (Xiaomi), OPPO, vivo, HONOR e Palm Store. O Google vai expandir isso para o mundo todo, e para todas as lojas, a partir de 2027.
- **Para quem é hobby:** existe a "**distribuição limitada**": **sem documento, sem taxa, até 50 aparelhos**. Quem instala aceita um convite.
- **Apps não registrados:** podem ser instalados pelo "**fluxo avançado**". Você liga o modo desenvolvedor e passa por avisos de segurança. Há relatos de uma espera de 24 horas na primeira vez.
- **Instalar pelo cabo (ADB) a partir do PC:** segundo as reportagens, **não** passa pelo fluxo avançado. É o jeito mais simples para o seu próprio celular.
- **GitHub Releases:** grátis para hospedar o APK. O app **Obtainium** (grátis, código aberto) avisa e instala as atualizações direto do GitHub.
- **F-Droid:** só aceita software **livre e de código aberto**. Eles mesmos compilam o app a partir do código, e proíbem Firebase e Google Play Services. Só vale se a VAMIA for publicada como código aberto.
- **Google Play:** a conta custa US$ 25 uma vez, cerca de R$ 140 com o dólar perto de R$ 5,5 (confira a cotação do dia). Para usar o serviço de microfone, a Play exige declarar o uso e mandar um **vídeo** mostrando o usuário ligando o microfone. Para uso pessoal não vale a pena.

### 2.6 Ficar sempre ouvindo: quanto gasta

- O "Ok Google" gasta pouco porque roda num **chip de áudio separado (DSP)**, que consome poucos miliwatts. **Apps comuns não têm acesso a esse chip.** O acesso é só do sistema.
- Na Europa, uma decisão da Comissão Europeia de **16/07/2026** (lei DMA) obriga o Google a abrir esse recurso para assistentes de outras empresas. **Isso vale só para a União Europeia.** No Brasil, não há previsão.
- O app Android do **Home Assistant** passou 3 anos tentando ter palavra de ativação. A documentação deles avisa que ela gasta **bem mais bateria que o "Ok Google"**, porque roda no processador principal.
- **Estudo DSP.Ear** (Universidade de Cambridge, 2014, celular Nexus 5 com bateria de 2300 mAh):
  - análise de áudio contínua **só no processador**: bateria durou **14,4 horas**;
  - usando o DSP: cerca de **60 horas**, ou seja, 3 a 7 vezes mais;
  - o processador "acordado, parado" gastava cerca de **30 mW**; o microfone lido pelo DSP, só **4 mW**.
- **Porcupine** (motor comercial de palavra de ativação): usa **0,6% da CPU** num Raspberry Pi 5. O modelo em si é leve.
- **Sensory** (outra empresa, 2018): diz gastar cerca de **1% da bateria em 12 horas**. É uma alegação do próprio fabricante, com truques de baixo consumo.

---

## 3) Cálculos

**Bateria de um celular típico:** 5000 mAh × 3,85 V = **19,25 Wh** (watt-hora).

### 3.1 O modelo de palavra de ativação pesa quanto?

- Um modelo pequeno de "palavra-chave" faz uns 6 milhões de contas por análise.
- Ele analisa 10 vezes por segundo: 6 M × 10 = **60 milhões de contas por segundo**.
- Um núcleo econômico de celular faz uns 3 bilhões de contas por segundo.
- 60 M ÷ 3.000 M = **2% de um núcleo pequeno**.

Conclusão: **a rede neural não é o problema**. O que gasta é manter o processador e o caminho de áudio **acordados o tempo todo**. O chip não consegue dormir.

### 3.2 Gasto extra de ficar sempre ouvindo (estimativa minha)

| Cenário | Gasto extra | Por dia (× 24 h) | % da bateria por dia | % por hora |
|---|---|---|---|---|
| Otimista (modelo minúsculo, só liga a rede quando há som) | 25 mW | 0,60 Wh | **3%** | 0,13% |
| Típico (processador acordado + microfone + modelo pequeno) | 80 mW | 1,92 Wh | **10%** | 0,42% |
| Pessimista (modelo grande rodando em JavaScript na WebView) | 200 mW | 4,80 Wh | **25%** | 1,0% |

Conta de exemplo: 80 mW × 24 h = 1.920 mWh = 1,92 Wh. Depois, 1,92 ÷ 19,25 = 10%.

**Conferindo com o DSP.Ear:** 2300 mAh × 3,8 V = 8,74 Wh. Dividindo por 14,4 h, dá **0,61 W de média**. Esse é o teto: incluía análises pesadas e 4,5 horas de fala por dia. Uma palavra de ativação simples fica bem abaixo disso. Então a faixa de 25 a 200 mW é coerente.

### 3.3 Usar o botão dos óculos (apertar para falar)

- Uso: 30 comandos por dia × 6 segundos de microfone = 180 s de escuta por dia.
- Durante a escuta, o reconhecimento de voz próprio da VAMIA roda forte, cerca de 1,5 W.
- 180 s × 1,5 W ÷ 3600 = **0,075 Wh**, ou seja, **0,4% por dia**.
- O serviço fica vivo só segurando a conexão Bluetooth, cerca de 10 mW: 10 × 24 = 0,24 Wh = **1,25% por dia**.
- **Total: cerca de 1,6% por dia.** Mais de 6 vezes menos que o cenário típico do "sempre ouvindo".

### 3.4 E nos óculos?

Rodar palavra de ativação no ESP32-C6 não faz sentido agora. O projeto não tem microfone nos óculos, e a bateria é pequena (200 mAh = 0,74 Wh). Nos óculos, o que poupa bateria é usar um **intervalo de conexão BLE longo** (por exemplo, 0,5 a 1 s) quando não houver texto mudando no HUD. O botão esquerdo só manda 1 byte quando você aperta.

> Observação: todos esses números são **estimativas**. Para saber o real, meça no seu celular. Use `adb shell dumpsys batterystats` ou deixe 8 horas com a função ligada e outras 8 desligada, e compare.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (R$ 0)

**1. "VAMIA Ponte": embrulhar a VAMIA com Capacitor** (o maior ganho)
- Coloque o mesmo HTML/JS dentro de um APK. Os arquivos ficam dentro do app, então funciona até sem internet e sem o GitHub Pages.
- Troque o Web Bluetooth pelo plugin `@capacitor-community/bluetooth-le`.
- Adicione o plugin de serviço em primeiro plano com os tipos `connectedDevice|microphone`.
- O serviço liga quando você toca em "**Ligar VAMIA**" com o app aberto. Isso atende à regra do microfone.
- A notificação fixa tem os botões **Falar** e **Desligar**.
- **Ganho:** a VAMIA passa a funcionar com a **tela desligada e o celular no bolso**, a cerca de 1,6% de bateria por dia.
- **Custo:** grátis (Android Studio, Node e os plugins são grátis).

**2. Botão dos óculos = apertar para falar**
- Você aperta o botão esquerdo. Os óculos mandam um aviso pelo BLE. O app grava de 5 a 8 s, reconhece a fala, responde por voz e manda o texto para o HUD.
- **Ganho:** é o "JARVIS no bolso" de verdade, sem gastar bateria ouvindo o tempo todo, e sem gravar ninguém sem querer.

**3. Checklist de bateria por marca** (uma tela de ajuda dentro do app)
- Botão "Abrir ajuste de bateria", que usa `ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS`.
- Os passos do item 2.3 para Samsung, Xiaomi e Motorola.
- **Ganho:** evita que a marca do celular mate a VAMIA depois de algumas horas.

**4. Botão rápido (Quick Settings) ou widget "VAMIA"**
- Se o app for morto, um toque religa o serviço com microfone. Tocar num widget ou notificação está entre as exceções que o Android permite.

**5. Instalar pelo cabo (ADB) ou pela distribuição limitada**
- Grátis, sem documento, até 50 aparelhos. Guarde bem o arquivo da chave de assinatura (keystore). Sem ele, você não consegue atualizar o app.
- Hospede os APKs no GitHub Releases e atualize com o Obtainium.

**6. Mantenha a PWA como modo "sem instalar"**
- Serve para demonstrar a VAMIA no celular de outra pessoa, mas só funciona com a tela ligada.

### DEPOIS (upgrade barato)

**7. "Ei VAMIA" opcional, só no modo mãos-livres**
- Treine você mesmo uma rede de palavra-chave minúscula, de 20 a 50 mil conexões. Isso respeita a regra de "IA própria".
- Coloque antes dela um **detector de volume**: a rede só roda quando há som.
- Rode a rede em código nativo (Kotlin), não na WebView.
- **Custo:** de 3% a 10% de bateria por dia.
- **Ganho:** ativar sem as mãos. Deixe **desligado por padrão**.

**8. Associar os óculos pelo Companion Device Manager**
- O app acorda sozinho quando você liga os óculos, e a reconexão fica mais confiável. São cerca de 100 linhas em Kotlin num plugin próprio.

**9. Microfone nos próprios óculos** (outro estudo)
- Um microfone I2S MEMS custa uns R$ 10 a R$ 20 no AliExpress, mais imposto de importação, conforme a regra do dia.
- Ajudaria na "audição fraca": a voz fica perto da boca, e não do bolso.
- Mas gasta a bateria dos óculos e exige áudio comprimido no BLE. Use só com o botão apertado.

**10. Se o WebView ficar lento em segundo plano: passar o reconhecimento de voz para Kotlin**
- A rede de voz da VAMIA é pequena (3,5 milhões de conexões). Dá para rodar com um código nativo simples ou com uma biblioteca de inferência grátis, usando os **seus** pesos treinados.

### NÃO VALE A PENA

- **TWA / Bubblewrap para segundo plano:** continua sendo o Chrome, com as mesmas regras. Ganho zero.
- **Áudio silencioso para "enganar" o Chrome:** gasta bateria e quebra fácil.
- **Periodic Sync ou Push:** o Periodic Sync roda cerca de 1 vez por dia, e o Push precisa de servidor, o que quebra a regra "sem servidor".
- **Google Play agora:** custa cerca de R$ 140, exige vídeo para o microfone e passa por revisão. Só faz sentido para muita gente.
- **F-Droid agora:** só se a VAMIA virar código aberto.
- **Copiar o "Ok Google" com chip de áudio (DSP):** apps comuns não têm acesso no Brasil.

---

## 5) O que é ficção ou caro demais, e por quê

- **"JARVIS sempre ouvindo sem gastar bateria" num app comum:** é ficção hoje. Só o fabricante do celular usa o chip de áudio de baixo consumo. Para um app comum, ouvir sem parar custa de 3% a 25% da bateria por dia.
- **"App que nunca morre":** não existe. O Android e as marcas sempre podem fechar o app, por falta de memória ou economia agressiva. O que existe é deixar o app **muito difícil de matar** (serviço + "sem restrições" + cadeado nos recentes) e **fácil de religar** (widget ou botão rápido).
- **"Site (PWA) com microfone e Bluetooth 24 horas":** não é possível. As regras do Chrome para abas escondidas foram feitas justamente para impedir isso.
- **Ligar o microfone sozinho depois que o sistema matou o app:** o Android 14 ou mais novo bloqueia isso por privacidade. É preciso um toque seu.
- **Privacidade e lei (LGPD):** ouvir o tempo todo em lugar público capta a voz de outras pessoas. Regras para a VAMIA:
  - processar o áudio só na memória e jogar fora na hora;
  - **nunca gravar nem guardar** conversas de terceiros;
  - manter a notificação e o indicador de microfone do Android visíveis;
  - nunca fazer gravação escondida.

  O modo "apertar para falar" é o mais seguro e o mais respeitoso.

---

## 6) Fontes (URLs)

- Android: tipos de serviço em primeiro plano (microphone, connectedDevice). https://developer.android.com/develop/background-work/services/fgs/service-types
- Android: restrições para iniciar serviços em segundo plano e exceções (CDM, widget, notificação, otimização de bateria). https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- Android: BLE em segundo plano (CompanionDeviceService, autoConnect, PendingIntent). https://developer.android.com/develop/connectivity/bluetooth/ble/background
- Android: Companion Device Manager. https://developer.android.com/develop/connectivity/bluetooth/companion-device-pairing
- Android: Doze, App Standby e isenção de bateria. https://developer.android.com/training/monitoring-device-state/doze-standby
- Android: abrir telas a partir do segundo plano (exceções). https://developer.android.com/guide/components/activities/background-starts
- Android: verificação de desenvolvedor (Brasil 30/09/2026, distribuição limitada de 50 aparelhos). https://developer.android.com/developer-verification/guides
- Reportagens sobre o fluxo avançado e o ADB: https://www.xda-developers.com/googles-controversial-advanced-flow-sideloading-rolling-out-ahead-of-stricter-developer-verification/ e https://www.heise.de/en/news/Starting-January-2027-Google-expands-Android-developer-verification-worldwide-11534186.html
- Chrome: Periodic Background Sync. https://developer.chrome.com/docs/capabilities/periodic-background-sync
- Chrome: limitação de timers no Chrome 88. https://developer.chrome.com/blog/timer-throttling-in-chrome-88
- Chrome: Screen Wake Lock. https://developer.chrome.com/docs/capabilities/web-apis/wake-lock
- Chrome: Web Bluetooth. https://developer.chrome.com/docs/capabilities/bluetooth
- Código do Chromium (comportamento ao esconder a aba): https://github.com/chromium/chromium/blob/main/content/browser/bluetooth/web_bluetooth_service_impl.cc
- Web no Android (WebView sem Web Bluetooth): https://web.dev/web-on-android/
- Trusted Web Activity: https://developer.chrome.com/docs/android/trusted-web-activity
- Plugins Capacitor (licença MIT): https://www.npmjs.com/package/@capacitor-community/bluetooth-le e https://capawesome.io/plugins/android-foreground-service
- dontkillmyapp (Samsung, Xiaomi, Motorola): https://dontkillmyapp.com/samsung , https://dontkillmyapp.com/xiaomi , https://dontkillmyapp.com/motorola
- Samsung: apps em suspensão. https://www.samsung.com/us/support/answer/ANS00088422/ e https://developer.samsung.com/mobile/app-management.html
- F-Droid: política de inclusão. https://f-droid.org/en/docs/Inclusion_Policy/
- DSP.Ear (Cambridge, 2014): https://arxiv.org/abs/1409.3206
- Home Assistant: palavra de ativação no Android. https://www.home-assistant.io/voice_control/about_wake_word e https://openhomefoundation.org/blog/a-big-win-for-android-interoperability/
- Porcupine (uso de CPU): https://picovoice.ai/products/voice/wake-word/
- Sensory, baixo consumo (2018): https://voicebot.ai/2018/05/04/sensory-announces-low-power-voice-interaction-wake-words-for-mobile-apps-cuts-power-consumption-by-80/
- Google Play: declaração de serviço em primeiro plano. https://support.google.com/googleplay/android-developer/answer/13392821

*Nota de método:* alguns sites (developer.chrome.com, arxiv, dontkillmyapp, home-assistant) não abriram direto neste ambiente. Os dados deles vieram de resultados de busca e de cópias no GitHub. O código do Chromium foi lido diretamente no espelho do GitHub.
