# 18 — Câmera no VAMTECH: visão, gestos e privacidade

> Pesquisa feita em 23/12/2026. Câmbio usado: US$ 1 = R$ 5,75 (PTAX de 11/12/2026 foi R$ 5,74).
> Os números marcados com "(estimativa)" são contas minhas, não medições.

## 1) Resumo em 5 linhas

1. O ESP32-C6 do v0.4 não tem entrada de câmera. Para ter câmera nos óculos, o "cérebro" precisa trocar para um XIAO ESP32-S3 Sense (cerca de R$ 140–300 no Brasil). Isso estoura o orçamento de R$ 100 sozinho.
2. Pelo Bluetooth (BLE) que o PWA usa, cabem só **2 a 4 fotos por segundo** em 320x240. Dá para fotos "sob demanda", mas não dá para vídeo fluido.
3. Com a câmera ligada direto, a bateria de 200 mAh dura **cerca de 1 hora**, e a placa pode passar de 60–80 °C, quente demais para ficar encostada no rosto.
4. Para ler texto (OCR), dinheiro e QR code, **a câmera do celular é melhor** em quase tudo: foco automático, 12 MP, bateria grande e já está na mão. E custa R$ 0.
5. Recomendação: **v1 sem câmera**. Gestos por sensor infravermelho barato (APDS-9960, ~0,8 mA) ou pelo IMU. A câmera fica para o v2, com LED de gravação ligado direto no hardware e sem reconhecimento de rostos.

## 2) O que existe de verdade (com números)

### 2.1 Por que o ESP32-C6 não serve
O ESP32-C6 não tem interface de câmera paralela (DVP). O ESP32-S3 tem. Por isso, todas as placas de câmera da Espressif usam S3 (ou o ESP32 antigo, no ESP32-CAM). Não existe "adaptador" simples: trocar a placa é o único caminho realista.

### 2.2 XIAO ESP32-S3 Sense (o candidato natural)
- **Tamanho:** 21 x 17,8 mm. Com a placa da câmera encaixada fica com **15 mm de altura**. Peso: cerca de 7 g com embalagem (não achei o peso só da placa).
- **Câmera:** já mudou três vezes. Saiu com OV2640 (2 MP, até 1600x1200). Depois OV3660 (3 MP, esquenta menos). Pelo wiki mais recente da Seeed, agora vem com **OV5640** (5 MP, 2592x1944, foco fixo). Ou seja: confira o sensor do lote que você comprar.
- **Memória:** 8 MB de PSRAM, bom para guardar uma foto inteira.
- **Consumo (dados da Seeed/revendas):** com câmera ligada, média de **154–155 mA a 3,8 V** na bateria; pico de **304 mA** ao tirar foto. Em sono profundo, de 14 µA (wiki) até 3 mA (outra listagem), dependendo de desligar a câmera direito.
- **Calor:** usuários no fórum da Seeed mediram mais de **80 °C internos** fazendo streaming. Limitando a 1 foto/s em 800x600, ficou em **60–62 °C**. Outros dizem menos de 50 °C. A norma IEC 62368-1 coloca o limite para pele em contato longo em **43–48 °C**. Nos óculos, isso é um risco real de queimadura leve ou desconforto.
- **Preço (dez/2026):** Magazine Luiza (vendedor de marketplace) **R$ 295,41**. Lá fora: US$ 19,95–23,99 (rastreadores de preço, jul/2026). Importando dentro do Remessa Conforme, abaixo de US$ 50 o imposto federal está **zerado desde maio/2026** (MP 1.357, virou a Lei 15.502/2026), mas o **ICMS de 17–20%** continua, calculado "por dentro". Conta na seção 3.

### 2.3 ESP32-CAM (o barato, mas grande)
Placa com ESP32 antigo + OV2640. No Brasil sai por **R$ 115–140** (Mercado Livre, Magalu, MakerHero). Mede cerca de 27 x 40 mm, não tem USB nem carregador de bateria. Grande demais para óculos "com cara de normal".

### 2.4 Bluetooth (BLE) — quanto passa de verdade
- Espressif diz: até **~90 KB/s** entre placas ESP32 em 1M PHY e **~170 KB/s** em 2M PHY, no melhor caso.
- Medição real num fórum com ESP32-S3: **102,5 KB/s** em 2M PHY e **68,6 KB/s** em 1M PHY, só depois de desligar todos os logs (antes, 46 KB/s).
- **No celular, via Web Bluetooth, é pior.** O Web Bluetooth não tem comando para escolher o tamanho do pacote (MTU). Em testes antigos, o Android ficava em **20 bytes por pacote**. Em 2024 o Chrome passou a pedir MTU maior no Android, mas não achei medição publicada de velocidade no Chrome. Por isso uso três cenários: 5 KB/s (ruim), 30 KB/s (realista) e 60 KB/s (bom).

### 2.5 Wi-Fi
- O ESP32-S3 faz cerca de **20 quadros/s em 720p MJPEG** (exemplo esp-rtsp da Espressif). Em QVGA dá **30–40 quadros/s** (fórum).
- **Problema escondido para o VAMIA:** o PWA roda em **https** (GitHub Pages). A câmera do ESP fala **http** na rede local. O Chrome bloqueia esse "conteúdo misto" (http dentro de página https). Então o PWA não consegue puxar o vídeo do ESP com facilidade. Contornos (abrir outra aba, certificado próprio) são chatos para quem não é engenheiro.
- O Wi-Fi também gasta mais bateria que o BLE (cerca de 220 mA a 5 V no exemplo de webcam da Seeed).

### 2.6 A câmera do celular
- Já existe, tem foco automático e 12 MP ou mais.
- O PWA pode usar a câmera com `getUserMedia` (padrão da web, funciona no Chrome Android).
- O Chrome Android já tem o **BarcodeDetector** (lê QR code) desde a versão 83, mas no Android ele usa o Google Play Services. Isso é um modelo pronto do Google, então **fere a regra "IA própria"**. O leitor de texto pronto (TextDetector) ainda está atrás de uma flag. Melhor fazer os seus.

### 2.7 Óculos com câmera que existem
- **Brilliant Labs Frame:** câmera 720p de baixo consumo, Bluetooth 5.3, manda tudo para o celular. Prova que "câmera + BLE + celular faz o trabalho pesado" é um caminho real. Mas a demora é grande: uma análise fala em até **~20 s** para algumas respostas de IA.
- **Ray-Ban Meta:** LED branco que pisca ao gravar. Em 2026 a Meta passou a **desligar a câmera se o LED for coberto ou arrancado**. No Connect 2026 lançou o **Ray-Ban Meta Audio, sem câmera**, depois de muitas polêmicas.

### 2.8 Modelos pequenos e dados para treinar (do zero)
| Tarefa | Referência real | Dados que você pode usar |
|---|---|---|
| Gestos de mão | Classificador 96x96 no XIAO S3: ~135 ms (slides de Rovai, número não confirmado). Classificador 224x224: ~430 ms + 110 ms de preparo = **1,8 quadros/s** (laboratório Seeed/mlsysbook) | **HaGRID**: 552 mil fotos, 18 gestos + "sem gesto", licença CC BY-SA 4.0 (variante). Versão reduzida (512 px): **26 GB**. HaGRIDv2: 33 gestos, 1,5 TB. Ou suas próprias fotos. |
| Dinheiro (cédulas de real) | Artigo brasileiro (VISAPP 2023): CNN com **99,1% de acerto** em 6.365 fotos de notas amassadas, borradas e no escuro. Outro estudo: 91,7% e ~200 ms por nota | **BankNote-Net** (Microsoft): 24.826 fotos de 17 moedas, **inclui o real (BRL)**, licença CDLA-Permissive-2.0. **Atenção:** ela libera só "embeddings" (números tirados de uma rede pronta), não as fotos. Para treinar do zero, você precisa tirar as suas fotos. |
| Ler texto (OCR) | PP-OCRv4 mobile (reconhecimento): **~10–11 MB**, acerto de 78–83% em teste chinês/inglês. Serve como "tamanho de referência" | Texto sintético gerado por você com fontes livres (licença OFL). Sem problema de licença. |
| QR code | Não precisa de IA. É decodificação por regras | Bibliotecas abertas: jsQR (Apache-2.0) no celular, quirc (ISC) no ESP32. Ou escrever o seu, seguindo a norma ISO/IEC 18004. |
| Objetos | YOLO11n 320x320 no ESP32-S3 leva **~7,7 s** por imagem (workshop oficial Espressif). Lento demais | COCO (anotações CC BY 4.0, fotos com licenças variadas). Melhor: 10 objetos seus (chave, carteira, controle) com fotos suas. |

### 2.9 Lei, privacidade e aceitação social
- **LGPD:** imagem de pessoa identificável é **dado pessoal**. Se passar por reconhecimento facial, vira **dado biométrico = dado sensível** (art. 5º, II). A ANPD confirma que biometria é dado sensível. O art. 4º, I exclui uso "exclusivamente particular e não econômico", mas postar na internet ou usar em público pode sair dessa exceção. Também valem o direito de imagem (Constituição art. 5º, X; Código Civil art. 20).
- **Brasil 2026:** em agosto, o Idec e a Coding Rights denunciaram os Ray-Ban Meta à ANPD, à Senacon e ao MPF, por causa da câmera discreta. Na Câmara tramita o **PL 19/2026**, que quer mudar o Código Penal para condutas com óculos que filmam.
- **Europa:** reguladores dizem que o problema não é só o LED, é a falta de base legal para filmar quem passa. A CNIL (França) e a Noruega anunciaram ações em 2026.
- **I-XRAY (2024):** dois estudantes de Harvard usaram Ray-Ban Meta + busca de rosto na internet para descobrir nome, telefone e endereço de estranhos. Esse é exatamente o uso que o VAMTECH **não pode ter**.
- **Google Glass (2013–2014):** apelido "Glasshole". Pelo menos **13 bares e restaurantes** em San Francisco, Oakland e Seattle proibiram o aparelho. Lição: câmera visível no rosto assusta as pessoas, mesmo quando está desligada.

## 3) Cálculos

### 3.1 Tamanho de uma foto
- 320x240 colorida sem compressão (RGB565): 320 × 240 × 2 = **153.600 bytes (150 KB)**.
- Em tons de cinza: 320 × 240 = **76.800 bytes (75 KB)**.
- Em JPEG (feito pelo próprio sensor): **10–30 KB** (faixa citada em tutoriais; depende da qualidade e da cena). Uso 8, 15 e 30 KB.
- Imagem 96x96 em cinza para gestos: 96 × 96 = **9.216 bytes**. Em JPEG: ~2 KB (estimativa).

### 3.2 Quantas fotos por segundo pelo BLE
Fórmula: quadros/s = velocidade (KB/s) ÷ tamanho do quadro (KB).

| Velocidade BLE | QVGA JPEG 8 KB | QVGA JPEG 15 KB | QVGA JPEG 30 KB | 96x96 JPEG 2 KB | Foto grande 150 KB |
|---|---|---|---|---|---|
| 5 KB/s (pacote de 20 bytes) | 0,6 | 0,3 | 0,2 | 2,5 | 1 a cada 30 s |
| **30 KB/s (realista no celular)** | **3,8** | **2,0** | **1,0** | **15** | 1 a cada 5 s |
| 60 KB/s (bom) | 7,5 | 4,0 | 2,0 | 30 | 1 a cada 2,5 s |
| 102 KB/s (recorde do fórum) | 12,8 | 6,8 | 3,4 | 51 | 1 a cada 1,5 s |

Conclusão: em 320x240, o realista é **2 a 4 quadros/s**. Vídeo fluido precisa de 15–30. Pelo BLE, só fotos soltas ou imagens bem pequenas.

### 3.3 Wi-Fi
Mesmo com só 5 Mbit/s úteis: 5.000.000 ÷ 8 = 625 KB/s → 625 ÷ 15 = **~42 quadros/s** em QVGA. O Wi-Fi tem velocidade de sobra. O que limita é a bateria, o calor e o bloqueio http/https do PWA.

### 3.4 Dá para ler texto com a câmera dos óculos?
Suposição: lente com ~66° de ângulo, texto a 30–40 cm, letra de livro com ~2,5 mm de altura. Para o OCR funcionar bem, a letra precisa ter uns **16–20 pixels** de altura (estimativa comum para redes tipo CRNN, que usam linhas de 32 px).

Largura vista a 40 cm = 2 × 0,40 m × tan(33°) = **0,52 m**.

| Câmera | mm por pixel a 40 cm | Altura da letra |
|---|---|---|
| OV2640 em 320x240 | 520 ÷ 320 = 1,6 mm | **1,5 px** (impossível) |
| OV2640 em 1600x1200 | 0,33 mm | 7,7 px (ruim) |
| OV5640 em 2592x1944 | 0,20 mm | 12,5 px (no limite) |
| Celular 12 MP (75°) | 0,15 mm | **16 px** (bom; a 30 cm: 22 px) |

Uma foto grande para OCR (100–200 KB) leva **3 a 7 s** para atravessar o BLE a 30 KB/s. E sem foco automático, o texto perto fica borrado. **O celular ganha com folga.**

### 3.5 E para gestos de mão?
A 40 cm, uma imagem de 96 px de largura dá 5,4 mm por pixel. Uma mão de 9 cm vira **17 px**. É pouco para ver dedos. A 30 cm sobe para 22 px. Dá para gestos grandes (mão aberta, punho, polegar), não para gestos finos.

### 3.6 Bateria (401730, 200 mAh; uso 80% = 160 mAh)
- v0.4 sem câmera, consumo médio de ~40 mA (estimativa): 160 ÷ 40 = **~4 horas**.
- S3 Sense com câmera sempre ligada (155 mA): 160 ÷ 155 = **~1 hora**.
- Streaming por Wi-Fi (~250 mA, estimativa): **~38 minutos**.
- **Foto sob demanda:** pico de 0,30 A por ~2 s (ligar o sensor, tirar, enviar) = 0,30 × 2 ÷ 3,6 = **0,17 mAh por foto**. 100 fotos por dia = 17 mAh = **~8% da bateria**. Isso é aceitável.

Resumo: câmera "sempre ligada" para gestos mata a bateria. Câmera "aperta o botão, tira uma foto, desliga" cabe.

### 3.7 Preço
- US$ 19,95 × 5,75 = R$ 115. Com ICMS de 20% "por dentro": 115 ÷ (1 − 0,20) = **R$ 143** + frete.
- US$ 23,99 → R$ 138 → **R$ 172** + frete.
- Na loja brasileira: R$ 295.
- Em todos os casos, **passa dos R$ 100** do orçamento total dos óculos.

### 3.8 Latência total de uma foto pelo BLE (estimativa)
Ligar sensor e ajustar luz ~0,5–1 s + enviar 15 KB a 30 KB/s = 0,5 s + rede pequena no celular ~0,05–0,2 s + falar a resposta ~0,5 s = **~2 a 2,5 s** do botão até a voz. Com foto grande para OCR: **5 a 9 s**.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### Agora (R$ 0 a R$ 100)
1. **"Modo câmera do celular" no VAMIA (R$ 0). Ganho: alto.** O botão esquerdo dos óculos manda "abrir câmera" ao PWA. O celular tira a foto e a VAMIA responde em voz e no HUD. Começar por:
   - **QR code** com decodificador por regras (sem IA). Acerto ~100% em código nítido. Rápido de fazer.
   - **Cédulas de real** (2, 5, 10, 20, 50, 100, 200): rede pequena treinada por você. Grave vídeos curtos de cada nota (frente e verso, com luz boa e ruim, amassada) e extraia quadros: ~200–400 fotos por lado × 14 lados ≈ **3.000–5.000 fotos** num fim de semana. O artigo brasileiro chegou a 99% com 6.365 fotos. Use uma CNN de 64x64 a 128x128, com menos de 1 milhão de conexões. Fica bem dentro do que o VAMIA já roda.
   - **Ler texto (OCR) para o usuário:** o VAMIA já tem uma rede CTC para voz. A mesma ideia (CNN + CTC, o "CRNN") lê uma linha de texto. Treine com texto sintético em português, gerado com fontes livres. Comece só com texto impresso, uma linha por vez, e uma etapa por regras (binarizar e cortar linhas) antes da rede.
2. **Gestos sem câmera (R$ 15–30). Ganho: médio-alto.** Um sensor **APDS-9960** reconhece 4 deslizes (cima, baixo, esquerda, direita) a **10–20 cm** e gasta só **~0,8 mA** ligado (contra 155 mA da câmera). Ele cabe num canto da armação e funciona com o ESP32-C6 via I2C. Somado ao IMU (acenar com a cabeça "sim/não") e aos dois botões, cobre os comandos principais.
3. **Deixar espaço no projeto da armação (R$ 0).** No CAD do v0.4, reserve um furo de ~8 mm na frente e um canal para cabo flexível. Assim o v2 não precisa de armação nova.

### Depois (upgrade barato, v2)
4. **Trocar o XIAO ESP32-C6 pelo XIAO ESP32-S3 Sense (~R$ 143–172 importado). Ganho: médio.** Só no modo "foto sob demanda": desligar o sensor pelo pino PWDN entre fotos, BLE, sem Wi-Fi. Uso bom: "VAMIA, o que tem na minha frente?" para alguém com baixa visão, sem tirar o celular do bolso. Custo: ~8% de bateria a cada 100 fotos, 2–3 s por resposta.
5. **Regras de privacidade feitas no hardware (custo ~R$ 2). Obrigatório se tiver câmera:**
   - **LED de gravação ligado direto na alimentação da câmera**, não num pino de software. Se a câmera tem energia, o LED acende. Nenhum código consegue apagar. Pode ser ciano, combinando com o visual.
   - **Tampa física** de PETG deslizante sobre a lente.
   - **Som de obturador** no celular a cada foto.
   - Foto processada **só na memória** e apagada em seguida. Nada salvo por padrão. Nada enviado para servidor (o VAMIA já não usa servidor).
   - **Sem rosto:** não treinar nada que reconheça ou identifique pessoas. Se for útil para baixa visão, no máximo "tem uma pessoa à frente", sem identidade e sem guardar a imagem.
6. **Gestos por câmera, só em modo curto (opcional).** Liga a câmera por 5 s depois de apertar o botão, roda uma rede 96x96 no próprio S3 (~7 quadros/s, estimativa a partir de ~135 ms) ou manda 96x96 JPEG pelo BLE (~15 quadros/s). Treinar com fotos das **suas próprias mãos** (5 gestos × 300 fotos), não com dados de outras pessoas. O HaGRID (CC BY-SA) serve para testar, mas são 26 GB mesmo na versão reduzida, e a licença "ShareAlike" exige que o que você publicar derivado dele siga a mesma licença.

### Não vale a pena
7. **Vídeo contínuo nos óculos:** 1 hora de bateria, risco de calor no rosto, BLE lento demais.
8. **Wi-Fi para a câmera:** briga com o https do PWA e gasta mais bateria.
9. **ESP32-CAM:** barato, mas grande demais e sem carregador.
10. **Detecção de objetos genérica (tipo YOLO) no ESP32-S3:** ~7,7 s por imagem. Fazer no celular, se for fazer.

## 5) O que é ficção ou caro demais, e por quê

- **"Visão do Jarvis" que reconhece qualquer coisa e qualquer pessoa:** reconhecer rostos de estranhos é proibido aqui por segurança e pela LGPD (dado biométrico sensível). O caso I-XRAY mostrou o estrago: nome, telefone e endereço de quem passa na rua. Isso não entra no VAMTECH.
- **Visão ao vivo de alta resolução nos óculos, o dia inteiro:** os óculos comerciais (Meta, Frame) usam chips próprios e baterias maiores, e mesmo assim gravam em trechos curtos. Com 200 mAh, a física não deixa: são ~0,74 Wh.
- **Entender qualquer cena "como o ChatGPT":** precisa de modelos com bilhões de conexões, treinados com milhões de imagens. Treinar do zero em casa não chega lá. O que é realista: tarefas fechadas (10 notas, 10 objetos, 5 gestos, uma linha de texto).
- **Gravação escondida:** nem como opção. Além de ilegal em vários casos, é o que fez o Google Glass ser banido de bares e o Ray-Ban Meta ser denunciado no Brasil.
- **Câmera "invisível" na armação de +2 cm:** a placa S3 Sense tem 15 mm de altura. Dá para esconder perto da dobradiça, mas a lente precisa aparecer na frente. E deve aparecer, junto com o LED, por respeito a quem está perto.

## 6) Fontes (URLs)

- Seeed — XIAO ESP32-S3 (wiki, sensores OV2640/OV3660/OV5640, tamanho, sono): https://wiki.seeedstudio.com/xiao_esp32s3_getting_started
- Consumo OV3660 (PDF RS Online): https://docs.rs-online.com/5ba0/A700000015884832.pdf
- Core Electronics (consumo 154 mA / pico 304 mA, 21x17,8x15 mm): https://core-electronics.com.au/seeed-studio-xiao-esp32s3-54467.html
- The Pi Hut (troca para OV3660): https://thepihut.com/products/seeed-xiao-esp32-s3-sense-pre-soldered
- Ameridroid (220 mA no exemplo webcam): https://ameridroid.com/products/xiao-esp32-s3-sense
- Fórum Seeed — superaquecimento: https://forum.seeedstudio.com/t/my-xiao-esp32s3-with-camera-attached-is-overheating/276523
- Fórum Seeed — taxa de quadros OV5640: https://forum.seeedstudio.com/t/xiao-s3-sense-with-ov5640-framerate/295717
- Preço US (rastreador): https://pricehistory.app/p/seeed-studio-xiao-esp32-s3-sense-pre-qNMTQhQ2 e https://camelcamelcamel.com/product/B0C69FFVHH
- Magazine Luiza (XIAO S3 com câmera R$ 295,41; ESP32-CAM): https://www.magazineluiza.com.br/busca/esp32+cam
- Mercado Livre ESP32-CAM: https://lista.mercadolivre.com.br/esp-cam
- Espressif FAQ BLE (90/170 KB/s): https://docs.espressif.com/projects/esp-faq/en/latest/software-framework/bt/ble.html
- Fórum ESP32 (102,5 KB/s em 2M PHY): https://esp32.com/viewtopic.php?p=134134
- Espressif — câmeras DVP, esp-rtsp 20 fps 720p: https://docs.espressif.com/projects/esp-techpedia/en/latest/esp-friends/solution-introduction/camera/dvp-camera-solution.html
- Web Bluetooth MTU (issue #383): https://github.com/WebBluetoothCG/web-bluetooth/issues/383
- Lista W3C (mudança de MTU no Android, 2024): https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2024Apr/0028.html
- Chrome — Shape Detection API (BarcodeDetector/TextDetector): https://developer.chrome.com/docs/capabilities/shape-detection
- Tamanho de JPEG/QVGA: https://applied-ee.github.io/embedded/docs/sensor-integration/optical-and-proximity/cameras-and-image-capture/
- Espressif workshop (YOLO11n no S3 ~7,7 s): https://developer.espressif.com/workshops/edge-ai-with-esp32-s3/assignment-6/
- ESP-DL desempenho: https://docs.espressif.com/projects/esp-dl/en/latest/esp32/performance.html
- Classificação de imagem no XIAO S3 (~1,8 fps): https://www.mlsysbook.ai/contents/labs/seeed/xiao_esp32s3/image_classification/image_classification.html
- Slides Rovai (96x96 ~135 ms): https://tinyml.seas.harvard.edu/EdgeMLUP-23/assets/slides/0-Rovai-XIAO-Hands-On.pdf
- HaGRID (artigo e repositório): https://arxiv.org/abs/2206.08219 e https://github.com/hukenovs/hagrid
- Cédulas brasileiras com CNN (VISAPP 2023): https://www.scitepress.org/Documents/2023/117962
- Cédulas brasileiras (Unoeste): https://journal.unoeste.br/index.php/ce/article/download/4139/3313/19352
- BankNote-Net (Microsoft): https://github.com/microsoft/banknote-net e https://arxiv.org/abs/2204.03738
- PP-OCRv4 mobile rec (tamanho): https://huggingface.co/PaddlePaddle/PP-OCRv4_mobile_rec
- APDS-9960 (datasheet e alcance): https://cdn.sparkfun.com/assets/8/9/3/5/1/av02-4191en_ds_apds-9960_2015-11-13.pdf e https://www.sparkfun.com/products/12787
- Consumo APDS-9960 (driver Adafruit): https://docs.circuitpython.org/projects/apds9960/en/latest/_modules/adafruit_apds9960/apds9960.html
- Brilliant Labs Frame: https://docs.brilliant.xyz/frame/hardware e https://9to5google.com/2024/05/31/brilliant-labs-frame-hands-on/
- Meta — LED e bloqueio da câmera: https://www.gsmarena.com/metas_smart_glasses_will_disable_recording_when_capture_led_is_blocked-news-73645.php e https://thenextweb.com/news/meta-smart-glasses-led-update-cnil-edpb-consent
- Biometric Update (LED e funções de IA): https://www.biometricupdate.com/202609/metas-smart-glasses-privacy-defense-falters-when-ai-can-use-camera-without-recording-light
- Idec — denúncia Ray-Ban Meta no Brasil: https://idec.org.br/imprensa/denuncia-oculos-inteligentes-ray-ban-meta-privacidade
- Tecnoblog (Idec, Meta desativa câmeras adulteradas): https://tecnoblog.net/noticias/idec-pede-investigacao-sobre-abusos-com-oculos-smart-no-brasil/
- TecMundo (óculos que filmam e a lei): https://www.tecmundo.com.br/produto/414031-oculos-que-filmam-o-que-pode-o-que-nao-pode-e-o-que-diz-a-lei.htm
- Migalhas (câmera, LGPD): https://www.migalhas.com.br/depeso/463929/quando-a-camera-deixa-de-parecer-uma-camera
- ANPD — nota técnica sobre biometria: https://www.gov.br/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes/ts-01-2025/nota-tecnica-no-23-2025-con1-cgn-anpd.pdf
- I-XRAY (Harvard): https://www.404media.co/someone-put-facial-recognition-tech-onto-metas-smart-glasses-to-instantly-dox-strangers e https://www.engadget.com/wearables/students-used-metas-smart-glasses-to-automatically-dox-strangers-via-instagram-streams-170228496.html
- Google Glass banido em bares: https://www.cbsnews.com/sanfrancisco/news/website-tracks-growing-number-of-sf-bars-banning-google-glass/ e https://abc7news.com/google-glass-backlash-resentment-sarah-slocum/66211/
- Temperatura na pele (IEC 62368-1, 43–48 °C): https://www.electronics-cooling.com/2025/07/thermal-design-for-externally-worn-wearable-electronics/
- Remessa Conforme 2026: https://forbes.com.br/forbes-money/2026/09/taxa-das-blusinhas-veja-como-ficam-as-compras-internacionais/ e https://www.dhl.com/discover/pt-br/assuntos-regulatorios/remessa-conforme
- Câmbio (PTAX 11/12/2026): https://infomoney.com.br/mercados/dolar-hoje-abertura-fechamento-comercial-turismo-11122026

> Observação: as páginas da Seeed (wiki e loja) não abriram direto deste ambiente. Os dados delas vieram de resultados de busca e de revendas que copiam as especificações. Vale conferir antes de comprar. Preços de lojas brasileiras mudam todo dia.
