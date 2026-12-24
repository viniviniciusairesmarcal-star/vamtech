# 29 — VAMTECH "universal": funcionar para qualquer pessoa, em qualquer lugar, com qualquer celular

> Pesquisa feita em dez/2026. Status: COMPLETO (fontes verificadas por busca na web; alguns sites, como statcounter e caniuse, não abriram direto, então usei os números citados pelos resultados de busca).
> Câmbio usado: **US$ 1 ≈ R$ 5,00** (cotação de out/2026 em sites de câmbio) + **IOF de 3,5%** para compras com cartão no exterior.

---

## 1) Resumo em 5 linhas

1. "Universal" de verdade não é ter tudo. É ter um **piso que funciona em qualquer celular** e extras para quem tem celular melhor.
2. Hoje o caminho PWA + Web Bluetooth alcança cerca de **71–75% dos celulares do Brasil** (Android com Chrome). O iPhone (~21–25%) fica de fora sem truques.
3. Para iPhone, o mais barato é o navegador grátis **Bluefy** (teste, sem custo). App nativo custa **~R$ 512 por ano** só de taxa da Apple, e ainda precisa de um Mac. Não vale agora.
4. Os maiores ganhos baratos são: **modo só-áudio** (cegos), **legendas no HUD** (surdos, com aviso de erro), **controle por cabeça e por 1 botão** (motor), **pacotes de voz por sotaque** e **gírias regionais**.
5. Padrões que valem seguir: **Web App Manifest**, **WCAG 2.2 AA**, serviços BLE padrão (**Bateria 0x180F**, **Hora 0x1805**) e um **modo básico** que fale com qualquer app de BLE.

---

## 2) O que existe de verdade (com números)

### 2.1 Quem usa qual celular no Brasil

- **Android ≈ 75–79%, iOS ≈ 21–25%** do tráfego web no Brasil (Statcounter, maio a agosto de 2026). É tráfego de navegação, não vendas, mas é a melhor medida para um app web.
- O celular **mais vendido da América Latina em 2025 foi o Galaxy A06** (Counterpoint), com **4 GB de RAM** e 64/128 GB. No top 10 também estão Galaxy A16, A15, Moto G15 e Moto G35. Cuidado: anúncios de "8 GB de RAM" muitas vezes somam memória virtual ("RAM Boost").
- **60% dos brasileiros acessam a internet só pelo celular**; nas classes D e E são **86%** (TIC Domicílios 2024). **57%** usam plano **pré-pago** (69% nas classes D e E). Ou seja: pouca franquia de dados e celular simples são a regra, não a exceção.

### 2.2 Navegadores e Bluetooth pela web

- **Web Bluetooth só funciona em navegadores baseados em Chromium**: Chrome Android, Edge, Opera, Samsung Internet. **Não funciona** no Safari (iPhone/Mac) nem no Firefox, em nenhuma versão.
- **Chrome 139 (ago/2025) passou a exigir Android 10 ou mais novo.** Android 8 e 9 ficam presos no Chrome 138: continua funcionando, mas sem atualizações de segurança.
- Distribuição de versões (dados do Google, mundo): Android 16 ≈ 25%, 15 ≈ 15%, 14 ≈ 15%; Android 10 era 7,8% e Android 9 era 4,5% em dez/2025. No Brasil o parque costuma ser mais velho (estimativa minha, sem número oficial).
- **WebAssembly SIMD** (contas rápidas em paralelo): ligado por padrão desde o **Chrome 91** (2021) e Safari 16.4. Quase todo celular com Chrome atual tem.
- **WebGPU** no Android: desde o Chrome 121, em **Android 12+ com GPU Qualcomm (Adreno) ou ARM (Mali)**. Em 2026 o Chrome criou um "modo compatível" (OpenGL ES 3.1) porque **23% dos Android não têm Vulkan 1.1**. Conclusão: WebGPU é bônus, nunca requisito.
- **Memória para WebAssembly** em celular é limitada: há muitos relatos de falha ao passar de **~256 MB** em Chrome Android (por causa de espaço de endereço de 32 bits e fragmentação). No Safari, só ~300 MB são confiáveis (bug WebKit 269777).
- **Armazenamento offline**: o Chrome deixa um site usar até **60% do disco**. Com `navigator.storage.persist()` (melhor depois de instalar o PWA), o navegador evita apagar os dados sozinho. No iPhone, há relatos de dados apagados se o site ficar semanas sem uso e não estiver na tela inicial.

### 2.3 iPhone: as opções reais

| Opção | Custo | Funciona? | Problemas |
|---|---|---|---|
| **Bluefy** (navegador com Web Bluetooth) | Grátis na App Store, iOS 12+ | Sim, roda páginas Web Bluetooth via HTTPS | App de terceiro; precisa abrir o PWA dentro dele; microfone e áudio precisam ser testados |
| **WebBLE** (extensão do Safari) | App na App Store | Diz seguir a especificação W3C | Exige **iOS 26+**; projeto novo |
| **App nativo** (Capacitor + plugin `@capacitor-community/bluetooth-le`) | **US$ 99/ano** (Apple) + um Mac | Sim, com o mesmo código web | Taxa anual; Xcode só roda em macOS |
| **Instalação grátis pelo Xcode** ("Personal Team") | R$ 0 + Mac | Só no seu próprio iPhone | **Expira em 7 dias**; máx. 3 apps por aparelho |
| **Não suportar iOS** | R$ 0 | — | Perde ~22% das pessoas |

- Em 2026, por acordo com o CADE, a Apple liberou **lojas alternativas e pagamentos externos no Brasil** (iOS 26.5). Não achei nada sobre liberar outros motores de navegador (como o Blink do Chrome) no Brasil. Então o Chrome do iPhone continua sem Web Bluetooth.
- Dado importante para acessibilidade: na pesquisa WebAIM 2024 (mundial, mais EUA/Europa), **~71% dos usuários cegos de leitor de tela no celular usam iPhone** e ~28% Android. No Brasil deve ser menos (o iPhone é caro), mas mostra que deixar o iOS de fora pesa mais para cegos.

### 2.4 Android: nova regra de 2026

- A partir de **30/set/2026**, no **Brasil** (e Indonésia, Singapura, Tailândia), apps Android instalados por fora da loja precisam vir de **desenvolvedor verificado** pelo Google. Existe uma conta **"distribuição limitada"** para estudantes e hobbystas: **grátis, sem documento, até 20 aparelhos**. Ainda dá para instalar sem verificação por `adb`.
- **PWA não é afetado** por essa regra (não é APK). Esse é mais um motivo para continuar com PWA.
- Publicar na Google Play: **US$ 25 uma vez (~R$ 130)**. Contas pessoais novas precisam de **teste fechado com 12 testadores por 14 dias**.

### 2.5 Pessoas com deficiência no Brasil

- **18,6 milhões de pessoas (8,9%)** com 2 anos ou mais têm alguma deficiência (IBGE, PNAD 2022).
- **7,0 milhões** com deficiência visual (PNS 2019).
- A **Lei Brasileira de Inclusão (Lei 13.146/2015), art. 63**, obriga sites de empresas e governo a serem acessíveis. A regra técnica detalhada ainda não saiu (o MPF processou a União por isso). Na prática, segue-se o **WCAG** (o eMAG do governo é baseado nele).
- **WCAG 2.2** (W3C, out/2023) trouxe regras novas úteis para o app: alvo de toque de **no mínimo 24×24 px** (2.5.8), foco nunca escondido (2.4.11), tudo que exige arrastar também precisa funcionar com um toque (2.5.7), e login sem "teste de memória" (3.3.8).
- **Libras** é língua oficial (Lei 10.436/2002). O **VLibras** (governo + UFPB) é **código aberto** e mostra um avatar 3D que traduz português para Libras. Mas o widget web depende do servidor do governo. Isso quebra a regra "sem servidor" da VAMIA.

### 2.6 Línguas

- Mundo (Ethnologue, citado em 2025/26): inglês ≈ 1,5 bilhão de falantes, mandarim ≈ 1,2 bi, hindi ≈ 609 mi, **espanhol ≈ 558 mi**, **português ≈ 267 mi** (8º lugar).
- Brasil: português para quase todos, **Libras**, e **295 línguas indígenas** (Censo 2022) com 474.856 falantes. As maiores são Tikúna (51.978), Guarani Kaiowá (38.658) e Guajajara (29.212).
- Dados abertos de voz em português (para treinar o modelo PRÓPRIO da VAMIA, do zero, sem usar modelo pronto):
  - **CORAA ASR v1.1**: ~**290 h** de fala espontânea do Brasil. Sotaques: **São Paulo capital, interior de SP, Minas Gerais e Recife**. Licença **CC BY-NC-ND 4.0** (uso não comercial).
  - **Common Voice 23.0 (pt)**: **230 h** (181 h validadas), **3.801 vozes**, licença **CC0**. Agora só pelo Mozilla Data Collective.
  - **MLS português** (audiolivros LibriVox): CC BY 4.0, ~9,3 GB; mistura Brasil e Portugal.
  - **Multilingual TEDx (pt)**: ~164 h.
- **Sotaques que faltam** nos dados abertos: Norte, Sul (gaúcho), Rio, Bahia, Centro-Oeste. Um artigo da COLING 2025 confirma que os dados de português do Brasil têm **pouca variedade de sotaque, idade e escolaridade**, e que isso piora o reconhecimento.
- Técnicas baratas que ajudam muito com poucos dados: **SpecAugment** e **mudança de velocidade**. Num teste com sotaques infantis, o erro caiu de **21,2% para 13,8%** só com SpecAugment.

### 2.7 Padrões técnicos

- **Bluetooth SIG**: serviços padrão como **Bateria (0x180F)**, **Informações do Aparelho (0x180A)** e **Hora Atual (0x1805)**. Qualquer celular e muitos apps já entendem esses serviços.
- **Lista de bloqueio do Web Bluetooth**: o serviço **HID (0x1812, teclado/mouse)** é **bloqueado** para sites, para impedir keyloggers. Ou seja: não dá para fazer os óculos virarem "teclado" usando o PWA.
- **Vazão BLE**: em Android, o intervalo de conexão pode chegar a **7,5 ms**. No iPhone, normalmente fica em **~30 ms**.
- **Web App Manifest** (W3C): arquivo que define nome, ícones, cor, idioma e modo "tela cheia" do PWA.

---

## 3) Cálculos

**Cálculo 1 — Quantas pessoas a VAMIA alcança hoje**
- Android ≈ 77% (média de 2026).
- Android 10+ ≈ 92% dos Android (somando os números do Google; estimativa).
- 0,77 × 0,92 ≈ **71%** dos celulares com tudo funcionando e atualizado.
- Aceitando Android 8/9 com Chrome 138 (sem atualização): 0,77 × 0,97 ≈ **75%**.
- Com Bluefy no iPhone: até **~97%**, mas com atrito (mais um app, testes de microfone).

**Cálculo 2 — Quanto custa um app nativo de iPhone**
- Apple: US$ 99 × R$ 5,00 = R$ 495; + IOF 3,5% → **≈ R$ 512 por ano**.
- Em 5 anos: **≈ R$ 2.562**, sem contar o Mac (Xcode só roda em macOS; um Mac usado custa milhares de reais — estimativa, não pesquisei preço).
- Isso é **5 vezes o orçamento inteiro dos óculos (R$ 100), todo ano**.
- Google Play: US$ 25 × 5,00 × 1,035 ≈ **R$ 130, uma vez só**.

**Cálculo 3 — O Bluetooth aguenta o HUD até no iPhone?**
- Tela 64 × 32 pixels, 1 bit cada = 2.048 bits = **256 bytes por quadro**.
- iPhone (pior caso): 1 pacote de 182 bytes a cada 30 ms → 182 ÷ 0,030 ≈ **6.000 bytes/s** → 6.000 ÷ 256 ≈ **23 quadros por segundo**.
- Android (7,5 ms, MTU 247): 244 ÷ 0,0075 ≈ **32.500 bytes/s**.
- Conclusão: **sobra banda nos dois**. Melhor ainda: mandar **texto e comandos** (20–60 bytes) e deixar o ESP32 desenhar. Isso gasta menos bateria e funciona igual em qualquer celular.

**Cálculo 4 — A voz da VAMIA roda num celular barato?**
- Rede de 3,5 milhões de conexões ≈ 3,5 milhões de multiplicações por quadro de áudio (estimativa simples).
- 100 quadros por segundo (um a cada 10 ms) → **350 milhões de contas por segundo**.
- Se a rede "pular" quadros (subamostragem de 4×) → **87,5 milhões/s**.
- Um Galaxy A06 (2 núcleos rápidos Cortex-A75) com WebAssembly SIMD faz bilhões de contas por segundo (estimativa de ordem de grandeza). Com JavaScript puro, fica bem mais perto do limite.
- Tamanho do modelo: em float32, 3,5 M × 4 bytes = **14 MB**; em int8, **3,5 MB**. **Use int8 + WASM SIMD** e o celular barato roda com folga.

**Cálculo 5 — Memória num celular de 4 GB**
- O Android e outros apps usam boa parte dos 4 GB. Uma aba do Chrome costuma ter algumas centenas de MB.
- O limite real do WebAssembly pode ser **~256 MB**.
- Meta segura para a VAMIA inteira: **até ~150 MB** (modelos + corpo 3D + dados). O corpo 3D deve ter versão "leve" (poucos polígonos, sem sombras).

**Cálculo 6 — Dados móveis (plano pré-pago)**
- Um pacote de língua ≈ 3,5 MB (voz int8) + ~1 MB (palavras, regras) ≈ **4,5 MB**.
- 10 línguas ≈ **45 MB** = **4,5%** de 1 GB.
- Regra: baixar só o português na instalação. Outras línguas e atualizações de modelo **só no Wi-Fi**, quando a pessoa pedir.

**Cálculo 7 — Legendas para surdos: quão confiáveis?**
- O erro atual com vozes desconhecidas é de 18% por letra. Se uma palavra tem ~5 letras e os erros fossem independentes: 0,82⁵ ≈ **0,37** → só **~37% das palavras sairiam totalmente certas**.
- Na prática os erros se agrupam, então fica um pouco melhor. Mesmo assim, a conclusão é honesta: **hoje a legenda serve como "dica", não como transcrição confiável**. O HUD deve avisar ("legenda aproximada").
- Para a voz do próprio dono, com adaptação, o erro cai bastante.

**Cálculo 8 — Adaptar a voz a cada pessoa (no próprio celular)**
- 5 minutos de fala = 300 s × 100 quadros/s = **30.000 quadros** de exemplo.
- Ajustar só a camada final (~40 letras × 256 neurônios ≈ **10.240 pesos**) leva segundos no celular (estimativa).
- É o jeito mais barato de lidar com sotaque, voz rouca, gagueira ou fala lenta.

**Cálculo 9 — Bateria: Bluetooth x Wi-Fi nos óculos (estimativa, medir no protótipo)**
- BLE + OLED + IMU ≈ 20 mA → 200 mAh × 0,8 ÷ 20 ≈ **8 horas**.
- Wi-Fi ligado ≈ 91 mA → 200 × 0,8 ÷ 91 ≈ **1,8 hora**.
- Conclusão: o Wi-Fi só serve como **modo de emergência / configuração**, não para uso diário.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis ou ≤ R$ 100)

1. **Piso universal nos próprios óculos (grátis).** Mesmo sem celular, os óculos mostram relógio, cronômetro, contador de passos (IMU) e as últimas notas salvas na memória do ESP32-C6. Ganho: os óculos **nunca ficam inúteis**, em qualquer lugar.
2. **Serviços BLE padrão (grátis).** Usar **Bateria 0x180F** e **Hora Atual 0x1805** (o celular acerta o relógio). Criar também um serviço "texto simples" no estilo do **Nordic UART** (padrão de fato). Assim, apps genéricos (como nRF Connect) conseguem mandar texto para o HUD a partir de qualquer celular, inclusive iPhone. Não usar HID (bloqueado). Não expor número de série. Ganho: **compatibilidade com qualquer celular**, mesmo sem a VAMIA.
3. **Pareamento com segurança (grátis).** Usar "LE Secure Connections" com confirmação por botão, para que estranhos não escrevam no seu HUD. Ganho: segurança do usuário.
4. **Modo só-áudio para cegos e baixa visão (grátis).** Tudo que aparece na tela também é falado. Sons curtos para "ok/erro". Botões grandes. O app deve funcionar com **TalkBack** (rótulos ARIA, ordem lógica). Ganho: abre o projeto para **7 milhões de brasileiros com deficiência visual**.
5. **Legendas no HUD para surdos, com honestidade (grátis).** Mostrar a fala transcrita e um aviso "aproximado". Alertas de som do celular viram ícone no HUD. **Não gravar nem guardar** a conversa dos outros (LGPD: voz é dado pessoal). Só transcrever na hora e apagar.
6. **Controle para dificuldade motora (grátis).** Tudo deve funcionar com **um botão só** (toque curto, toque longo), **só pela voz**, ou com a **cabeça** pela IMU (acenar = sim, balançar = não). Nada no app pode exigir arrastar (WCAG 2.5.7). Alvos de toque ≥ 24 px (melhor 48 dp, como pede o Android).
7. **App leve e adaptável (grátis).** Detectar o celular (`navigator.deviceMemory`, número de núcleos, WebGPU sim/não) e escolher "modo leve" ou "modo completo". Modelos em **int8 + WASM SIMD**. WebGPU só como bônus. Ganho: roda no **Galaxy A06** e em celulares parecidos.
8. **Offline e pouco dado (grátis).** Service Worker com tudo em cache, `navigator.storage.persist()` depois de instalar, downloads extras **só no Wi-Fi**. Ganho: funciona sem sinal e não come a franquia.
9. **Gírias e sotaques por regras (grátis).** Um "normalizador" que troca formas regionais por formas padrão antes dos comandos. Exemplos: "bora" → "vamos", "tô" → "estou", "trampo" → "trabalho", "rolê" → "passeio"; e saber ignorar "oxe", "bah", "uai", "égua", "mano" como interjeições. Ganho direto na **maior fraqueza da VAMIA** (entender pedidos falados de jeitos diferentes).
10. **Formatos de cada país de graça com `Intl` (grátis).** O navegador já traz, offline, números, datas, moedas e plurais de centenas de línguas (`Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.PluralRules`). Usar códigos de língua padrão (**pt-BR, es, en**). Também deixar os números de emergência configuráveis por país (Brasil: 190, 192, 193).
11. **Web App Manifest completo (grátis).** `name`, `short_name`, `lang: "pt-BR"`, `display: "standalone"`, ícones 192 e 512 (incluindo "maskable"), `theme_color` ciano. Ganho: instala como app "de verdade" no Android.
12. **Testar o Bluefy no iPhone (grátis).** Se Bluetooth + microfone + áudio funcionarem, escrever um guia "VAMIA no iPhone". Ganho: até **+22% de alcance** sem pagar nada.

### DEPOIS (upgrade barato)

13. **Treinar a voz própria com dados abertos e sotaques.** Juntar CORAA (sotaques de SP, MG, Recife), Common Voice (3.801 vozes, CC0) e MLS. Usar SpecAugment + mudança de velocidade. Gravar amigos e família de **outras regiões** (Norte, Sul, Rio, Bahia), **com autorização por escrito** e guardando só no seu computador (LGPD). Atenção: o CORAA é "não comercial"; se um dia vender, precisa trocar a fonte. Ganho esperado: queda grande do erro com vozes desconhecidas (o caso infantil citado caiu de 21% para 14%).
14. **Adaptação por pessoa (Cálculo 8).** "Leia estas 30 frases" e a VAMIA ajusta a camada final no próprio celular. Ganho: melhor para sotaque forte, voz de idoso e fala atípica.
15. **Espanhol como 2ª língua, inglês como 3ª.** Espanhol cobre os vizinhos do Mercosul e ~558 milhões de pessoas. O alfabeto é quase igual, então dá para reaproveitar a mesma saída de letras e treinar com Common Voice e MLS. Inglês depois. Cada língua: voz (~3,5 MB) + comandos + regras, baixados sob demanda.
16. **Conta "distribuição limitada" do Google (grátis)**, só se um dia fizer um APK (por exemplo, para Bluetooth em segundo plano). Até 20 aparelhos.
17. **Fonte grande no HUD para baixa visão.** O OLED 64×32 com fonte 8×16 mostra 2 linhas de 8 letras. Com fonte 16×32, mostra **4 letras grandes**: serve para números, horas e setas.

### NÃO VALE A PENA (agora)

- **App nativo de iPhone**: R$ 512 por ano + Mac, para atender ~22% que já podem tentar o Bluefy. Rever só se o projeto virar produto.
- **Muitas línguas de uma vez**: cada língua exige dados, testes e regras. Melhor 3 bem feitas do que 20 ruins.
- **Avatar de Libras dentro da VAMIA**: o VLibras precisa do servidor do governo (quebra a regra "sem servidor"), e criar um tradutor de Libras do zero é um projeto de anos. Em vez disso: legendas, ícones e texto simples.
- **WebGPU obrigatório**: deixaria de fora quase 1 em cada 4 Android.
- **Óculos como teclado Bluetooth (HID)**: bloqueado no Web Bluetooth.

---

## 5) O que é ficção ou caro demais, e por quê

- **"Funcionar com qualquer celular do mundo, igual, sem esforço."** Ficção. A Apple não deixa o Safari usar Bluetooth pela web. Cada sistema tem regras diferentes. O real é: **piso comum + extras**.
- **"Tradução instantânea de qualquer língua, offline, por IA própria."** Hoje, com modelo pequeno feito do zero e 18% de erro por letra, não dá. Precisaria de milhares de horas de dados por língua e modelos muito maiores. Dá para fazer **frases prontas** e **regras** em poucas línguas.
- **"Legendas perfeitas para surdos."** Nem os sistemas grandes das empresas acertam 100% com barulho e sotaque. Com a VAMIA atual, ~37% das palavras certas (Cálculo 7). Precisa ser honesto na tela.
- **Identificar pessoas pelo rosto ou pela voz para "saber quem é".** **Fora dos limites**: é vigilância de estranhos, e biometria é **dado sensível** pela LGPD. Alternativa segura: o usuário marca os próprios contatos manualmente, sem reconhecimento automático de estranhos.
- **Óculos com Wi-Fi o dia todo**: a bateria de 200 mAh duraria ~1,8 h (Cálculo 9).
- **Suporte a 295 línguas indígenas**: não há dados de voz abertos suficientes. Seria preciso parceria com as próprias comunidades, com consentimento. Fora do alcance de um projeto hobby.
- **Segurança no trânsito**: nenhum modo "universal" deve incentivar ler o HUD dirigindo. O ideal é a VAMIA reduzir o HUD a alertas mínimos quando detectar movimento rápido.

---

## 6) Fontes (URLs)

**Mercado e celulares**
- Statcounter Brasil (SO móvel): https://gs.statcounter.com/os-market-share/mobile/brazil
- Counterpoint via GSMArena — Galaxy A06 mais vendido na LATAM em 2025: https://www.gsmarena.com/counterpoint_samsung_galaxy_a06_was_the_bestselling_phone_in_latam_for_2025-news-71620.php
- TIC Domicílios 2024 (Cetic.br): https://cetic.br/media/docs/publicacoes/2/20250512115624/tic_domicilios_2024_resumo_executivo.pdf
- Distribuição de versões Android (Android Authority, out/2026): https://androidauthority.com/android-distribution-numbers-october-2026-3729798
- Câmbio (painel, out/2026): https://investidor10.com.br/moedas/USD/

**Navegadores, web e Bluetooth**
- Web Bluetooth — suporte por navegador: https://caniuse.com/web-bluetooth e https://developer.mozilla.org/Web/API/Web_Bluetooth_API
- Chrome 139 exige Android 10: https://groups.google.com/a/chromium.org/g/chromium-dev/c/vEZz0721rUY e https://9to5google.com/2025/06/26/google-chrome-android-versions-no-longer-supported-2025/
- WebGPU no Android (Chrome 121): https://developer.chrome.com/blog/new-in-webgpu-121
- WebGPU modo compatível (Chrome 146): https://developer.chrome.com/blog/new-in-webgpu-146 e https://groups.google.com/a/chromium.org/g/blink-dev/c/N3RlLGCOTJ4
- WebAssembly SIMD (Chrome 91): https://v8.dev/features/simd
- Limite de memória WASM no celular: https://discussions.unity.com/t/android-chromium-unable-to-grow-allocated-memory-above-256mb-confirmed/818820 e https://bugs.webkit.org/show_bug.cgi?id=269777
- SharedArrayBuffer/COOP-COEP: https://developer.chrome.com/blog/enabling-shared-array-buffer
- Armazenamento persistente: https://web.dev/articles/persistent-storage e https://web.dev/learn/pwa/offline-data
- Limites de PWA no iOS: https://firt.dev/notes/pwa-ios/
- Lista de bloqueio GATT (HID bloqueado): https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2017Jan/0056.html
- Números atribuídos Bluetooth SIG: https://www.bluetooth.com/specifications/assigned-numbers/ e https://github.com/NordicSemiconductor/bluetooth-numbers-database
- Vazão BLE: https://docs.silabs.com/bluetooth/3.3/bluetooth-general-system-and-performance/ e https://docs.nordicsemi.com/bundle/sds_s140/page/SDS/s1xx/ble_data_throughput/ble_data_throughput.html

**iPhone e lojas**
- Bluefy na App Store: https://apps.apple.com/app/id1492822055
- WebBLE (extensão Safari, iOS 26+): https://apps.apple.com/lt/app/ioswebble/id6761301368
- Apple Developer Program (US$ 99/ano): https://developer.apple.com/programs/whats-included/
- Contas grátis expiram em 7 dias: https://developer.apple.com/support/compare-memberships
- Mudanças do iOS no Brasil (CADE): https://www.apple.com/pt/newsroom/2026/06/apple-announces-changes-to-ios-in-brazil/ e https://developer.apple.com/fr/support/app-distribution-in-brazil/
- Plugin Capacitor BLE: https://github.com/capacitor-community/bluetooth-le
- Google Play (taxa e 12 testadores): https://support.google.com/googleplay/android-developer/answer/14151465
- Verificação de desenvolvedor Android (Brasil, 30/set/2026): https://developer.android.com/developer-verification/guides e https://support.google.com/android-developer-console/answer/16561738

**Acessibilidade**
- IBGE PNAD 2022 — pessoas com deficiência: https://agenciadenoticias.ibge.gov.br/pt/agencia-noticias/37317-pessoas-com-deficiencia-tem-menor-acesso-a-educacao-ao-trabalho-e-a-renda.html
- WCAG 2.2 — novidades: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- WebAIM Screen Reader Survey #10: https://webaim.org/projects/screenreadersurvey10/
- LBI art. 63 e ação do MPF: https://www.mpf.mp.br/o-mpf/unidades/pr-sp/noticias/mpf-exige-que-a-uniao-defina-regras-para-garantir-acessibilidade-em-sites-publicos-e-privados
- Legislação de acessibilidade (gov.br): https://www.gov.br/governodigital/pt-br/legislacao/acessibilidade
- VLibras (código): https://github.com/spbgovbr-vlibras/vlibras-web-browsers

**Línguas e voz**
- Línguas por número de falantes: https://www.wikipedia.org/wiki/Languages_by_total_speakers
- Censo 2022 — 295 línguas indígenas: https://agenciagov.ebc.com.br/noticias/202510/censo-2022-brasil-tem-391-etnias-e-295-linguas-indigenas
- CORAA (artigo e dados): https://arxiv.org/pdf/2110.15731 e https://huggingface.co/datasets/gabrielrstan/CORAA-v1.1
- Common Voice 23.0 português: https://dev.datacollective.mozillafoundation.org/datasets/cmflnn483xz7xpuiogors5llv
- MLS: https://www.openslr.org/94
- Sotaques e viés em ASR de português do Brasil (COLING 2025): https://aclanthology.org/2025.coling-main.407.pdf
- SpecAugment: https://arxiv.org/pdf/1904.08779 ; comparação com poucos dados (LPC Augment): https://arxiv.org/pdf/2202.09529
