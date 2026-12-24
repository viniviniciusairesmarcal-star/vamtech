# 26 — Projetos abertos de óculos inteligentes e compra das peças no Brasil

*Pesquisa feita em 23/12/2026. Os preços vêm de buscas na web (Mercado Livre, lojas brasileiras, lojas de fora). Eles mudam toda semana. Confira antes de comprar. Para converter dólar, usei **US$1 = R$5,50** (suposição; troque pelo câmbio do dia).*

---

## 1) Resumo em 5 linhas

1. Já existe um projeto aberto **quase igual ao VAMTECH**: os "BLE Data Glasses" (Markus Opitz). Ele usa uma placa XIAO, a mesma tela OLED 0,49" 64x32, bateria de 150 mAh, lente plástica f=49 mm e um espelho. Então o caminho do VAMTECH é real.
2. Em todos os projetos, **a parte difícil é a óptica**, não a eletrônica. Times grandes (Mentra, OpenGlass) até **tiraram a tela** dos óculos.
3. Imposto: desde **12/05/2026**, compras de até US$50 em sites do Remessa Conforme pagam **0% de imposto federal**. Só o **ICMS** continua: 17% ou 20%, cobrado "por dentro". Na prática isso dá **+20,5% ou +25%** no preço.
4. A **bateria de lítio** deve ser comprada **de vendedor no Brasil**. Bateria solta enviada de avião tem regras duras e pode ser barrada.
5. A lista mais barata e realista sai por **~R$102** (sem IMU, com lente, espelho e fio reaproveitados) até **~R$135** (tudo novo). A IMU depois soma de R$11 a R$27.

---

## 2) O que existe de verdade (com números)

### 2.1 Projetos abertos: o que usaram, o que deu errado, a licença

| Projeto | Peças principais | Tela? | Licença | O que aconteceu / lição |
|---|---|---|---|---|
| **BLE Data Glasses** (Markus Opitz, Instructables) | XIAO nRF52840 Sense, OLED 0,49" 64x32, LiPo 150 mAh, lente plástica **f=49 mm**, espelho plástico, caixa impressa | Sim, monocromática | Guia aberto (Instructables) | **É o mais parecido com o VAMTECH.** Usa só um espelho, então a imagem chega invertida. Ele resolve isso **no software** (comando `U8G2_MIRROR`). O app do celular foi feito no MIT App Inventor. |
| **TPGmini v2** (Hackaday.io, 2025) | XIAO ESP32S3 Sense, OLED SSD1306 64x32, chave de teclado, espelhinho | Sim | Arquivos no Hackaday | Prende em qualquer óculos (*clip-on*). Tem um "miniOS" próprio. Mostra que **64x32 basta** para um HUD simples. |
| **OpenGlass** (BasedHardware) | XIAO ESP32S3 Sense (câmera), bateria EEMB LP502030 **250 mAh**, suporte impresso | **Não** (só câmera) | **MIT** | Prometia "menos de US$25". Depende de **Groq/OpenAI** (nuvem) ou de Ollama no PC. O repositório **não é mais mantido** e virou o "omiGlass" da Omi. Lição: projeto que depende de nuvem morre quando o time muda de foco. |
| **Open Source Smart Glasses** (TeamOpenSmartGlasses) | Placa própria v0.5, tela, microfones | Sim | **MIT** | ~1,3 mil estrelas no GitHub. **Abandonado em 2024**: o time foi fazer só software (AugmentOS → MentraOS). Lição: hardware de óculos cansa até times experientes. |
| **MentraOS** + **Mentra Live** | Mentra Live: chip MediaTek MTK8766, câmera 12 MP 119°, 3 microfones, **43 g**, bateria de **260 mAh** + estojo de 2.200 mAh | **Não** | **Apache-2.0** (antes era MIT) | Lançado a US$299 e listado a US$449 em set/2026. Os apps rodam **no celular**, que compartilha uma única conexão com os óculos. A pesquisa não confirmou se funciona sem servidor. A ideia de "um celular, vários apps, uma conexão" serve para a VAMIA. |
| **Brilliant Labs Frame** | nRF52840 + FPGA Lattice CrossLink-NX + micro-OLED + câmera | Sim (colorida) | Código **ISC** (permissiva) | US$349, esgotado ou descontinuado. Uma análise prática (9to5Google) chamou o produto de "degrau decepcionante". O sucessor **Halo** custa US$299 (chip Alif B1, micro-OLED 0,2" colorido, até 14 h). Lição: mesmo uma empresa com FPGA sofre com a óptica e a bateria. |
| **LILYGO T-Glass** (produto pronto) | ESP32-S3, AMOLED 1,1" (294x126), IMU BHI260AP, microfone | Sim, com prisma | Exemplos abertos | US$41–58. **Por causa do prisma, só 126x126 pixels aparecem.** Um comprador escreveu que "a parte óptica é um fracasso total" (versão 1). Lição: prisma barato estraga a imagem. |
| **OpenAR** (Universidade do Leste da Finlândia) | STM32 "Blue Pill", tela pequena, vidro de **1,9 mm** como refletor | Sim | Modelos 3D com licença própria (ver site) | Custa **35 a 130 €**, com PDFs grátis e bem explicados de óptica. **É o melhor material grátis para aprender a óptica.** |
| **CheApR** (Instructables) | ESP32, ESP-EYE, espelhos e lentes reaproveitados | Sim | Aberto | O autor contou que **destruiu uma dúzia de óculos** até achar a óptica certa. |
| **ZSWatch** (relógio aberto) | nRF5340, tela redonda 1,28" 240x240 | Sim | **GPL-3.0** | Kit de desenvolvimento a US$99. Boa referência de firmware (Zephyr) e de economia de bateria em vestível. |

### 2.2 O que as licenças significam para o VAMTECH
- **MIT, ISC, Apache-2.0**: você pode copiar e mudar. Só precisa **manter o aviso de autor**. A Apache-2.0 também pede que você avise o que mudou.
- **GPL-3.0** (ZSWatch): se você copiar código e **distribuir** o firmware, o seu código também tem que virar GPL e ser aberto. Para um projeto pessoal tudo bem, mas fique atento.
- Nenhum desses projetos fere a regra da VAMIA de "IA própria", **desde que** você copie só a parte de hardware, Bluetooth e desenho de tela, e não o uso de modelos prontos (OpenGlass usa OpenAI, Groq e moondream).

### 2.3 Números das peças (fichas técnicas)
- **XIAO ESP32-C6**: preço oficial da Seeed **US$5,20** sem imposto. Carrega a bateria a **100 mA**. Em sono profundo gasta **~15 µA** (wiki da Seeed). Já tem **carregador de LiPo embutido**, e isso economiza espaço.
- **XIAO nRF52840 Sense** (alternativa): já vem com **IMU LSM6DS3TR e microfone**. Custa ~US$16 (~£15 no Reino Unido) e carrega a 50/100 mA.
- **OLED 0,49" 64x32**: passo de pixel de **0,175 mm** (ficha REA006432A), brilho de **100 cd/m²** (BuyDisplay, chip SSD1306) a **180 cd/m²** (Tailor Pixels, SSD1315). O SSD1306 está sendo trocado pelo **ST7315/SSD1315**, que funcionam quase igual nas bibliotecas.
- **Hackaday**: a imagem virtual tem que ficar **a pelo menos 25 cm** do olho, senão o olho não foca.

### 2.4 Preços encontrados (dez/2026, tirados das buscas)

| Peça | Brasil (Mercado Livre / lojas) | Fora (AliExpress / fabricante) |
|---|---|---|
| XIAO ESP32-C6 | R$63–89 (anúncios "Internacional" no ML) | US$5,20 na Seeed; preço do AliExpress em reais não foi confirmado |
| ESP32-C3 SuperMini (alternativa sem carregador) | R$34–40 | — |
| OLED 0,49" 64x32 | R$38,70–50,90 (ML); R$29,90 na MakerHero (preço antigo) | US$2,65 (BuyDisplay), US$3,54 (eBay), US$5,99 (Waveshare) |
| IMU MPU-6050 (GY-521) | R$26,90 (Eletrogate) | — |
| IMU LSM6DS3 | R$27,14 (ML, vem da China) | — |
| IMU BMI270 | R$52–59 (ML, vem da China) | SparkFun (caro) |
| Bateria 401730 | 180 mAh: R$29,99–36,99; "200 mAh" genérica: R$33,98–35,99 (ML) | US$5,90 (eBay); lote de 2 por ~US$8,91 (AliExpress) |
| Lente Ø12 mm, f 35–40 | Lupa conta-fios 8x (lente de 20 mm): **R$17** (Magalu) | Edmund Optics Ø12 f36: **US$32–47** (caro demais); AliExpress: lentes pequenas a partir de ~US$3 |
| Botões táteis | 5 unid. 3x6 mm SMD: R$17; sortimento de 180 peças: R$24,85 | US$0,25 cada (Digi-Key) |
| Fio fino 30 AWG | silicone importado: ~R$6,70/m (Magalu) | wire-wrap 30 m: US$18,95 (Jameco) |
| PETG 1 kg | Masterprint ~R$79; Voolt ~R$110 (nacional) | — |

**Prazo de entrega:** o AliExpress e os Correios dizem que as compras da 11.11/2026 **chegaram ao Brasil em até 5 dias**. Mas isso é só a chegada ao país. Na casa, conte com **1 a 4 semanas**. No Mercado Livre, com estoque no Brasil, chega em 1 a 7 dias.

### 2.5 Regras de importação em 2026
- **Até US$50, em site do Remessa Conforme** (AliExpress, Shopee, Shein etc.): **Imposto de Importação 0%** desde 12/05/2026 (MP 1.357/2026, que virou a **Lei 15.502/2026** em 10/09/2026). Antes era 20%. A lei permite limitar quantidade e frequência, então confira na hora da compra.
- **ICMS continua**: **17%** na maioria dos estados e **20%** em AC, AL, BA, CE, MG, PB, PI, RN, RR e SE (desde 1/4/2025). Ele é calculado "por dentro", sobre produto + frete.
- **Acima de US$50** (até US$3 mil): imposto de 60% menos US$30 de desconto, mais ICMS. **Fora do programa**: 60% mesmo abaixo de US$50.
- **Bateria de lítio**: regras de aviação (ICAO/ANAC) e dos Correios **restringem bateria solta** em encomenda aérea. Bateria **instalada no aparelho** costuma passar. Muitos vendedores chineses não mandam LiPo solta para o Brasil, ou ela fica presa. **Conclusão: compre a bateria no Brasil.**

---

## 3) Cálculos

### 3.1 Quanto o ICMS soma de verdade
Fórmula da Receita: `ICMS = (valor + frete + II) / (1 − alíquota) × alíquota`.
- Compra de R$100 com II = 0 e ICMS 17%: 100 / 0,83 = **R$120,48**. O ICMS é R$20,48, ou seja, **+20,5%**.
- Mesma compra com ICMS 20%: 100 / 0,80 = **R$125,00**, ou seja, **+25%**.
- Pela regra antiga (II 20%, até maio/2026): (100+20)/0,83 = R$144,58. **A regra nova economiza ~R$24 a cada R$100.**

### 3.2 Carrinho no AliExpress × Mercado Livre (eletrônica principal)
Carrinho AliExpress (preços estimados, porque não confirmei os anúncios em reais): XIAO C6 ~US$6,50 + OLED ~US$3 + LSM6DS3 ~US$2 + lente ~US$3 + botões ~US$1 = **US$15,50**.
- US$15,50 × 5,50 = R$85,25. Com ICMS 17%: 85,25 / 0,83 = **R$102,71**.
- Mesmas peças no ML: 63 + 38,70 + 27,14 + 17 + 17 = **R$162,84**.
- **Diferença: o AliExpress sai ~37% mais barato**, mas demora mais.

### 3.3 Tamanho da imagem no olho (óptica)
- Área útil da tela: 64 × 0,175 = **11,2 mm** de largura e 32 × 0,175 = **5,6 mm** de altura.
- Com lente f = 36 mm: largura angular = 11,2/36 = 0,311 rad = **17,8°**; altura = 5,6/36 = **8,9°**.
- Com a lente do Opitz (f = 49 mm): 11,2/49 = **13°**. A imagem fica menor, mas a distância entre tela e lente aumenta.
- Um pixel ocupa 0,175/36 = 4,9 mrad ≈ **17 minutos de arco**. O olho enxerga detalhes de ~1 minuto, então **os pixels aparecem**, mas uma fonte 6x8 se lê bem: ~10 letras × 4 linhas.
- **Onde pôr a tela** para a imagem parecer estar a 1 m: 1/d = 1/36 + 1/1000 → d = **34,7 mm**. Com a tela a 36 mm, a imagem vai para o "infinito". Esse caminho pode ser **dobrado pelo espelho** para caber na haste. Mover a tela **~1 mm** já muda o foco, então **deixe um ajuste de foco** no desenho.

### 3.4 Dá para ver a imagem? (contraste)
OLED ≈ 150 cd/m². Contraste = (fundo + imagem) / fundo. Para ler bem, precisa de **1,2 ou mais**.
- **Lamínula de vidro comum** (reflete ~5% numa face a 45°): imagem = 150 × 0,05 = 7,5 cd/m². Dentro de casa (parede ≈ 80 cd/m², passa 90%): (72 + 7,5)/72 = **1,10**. **Fraco.** E a segunda face cria uma **imagem dupla**.
- **Divisor de feixe 30/70** (reflete 30%): imagem = 45. Dentro de casa: (56 + 45)/56 = **1,8**, **bom**. Na rua (≈ 5.000 cd/m²): (3.500 + 45)/3.500 = **1,01**, **invisível**.
- **Espelho opaco pequeno, na borda de cima da visão** (como o Opitz e o Google Glass): imagem ≈ 150 × 0,9 = 135 cd/m² sobre um fundo **escuro**, porque o espelho tapa o mundo atrás dele. **É legível dentro de casa e na sombra.** Custa quase zero (um pedaço de espelho acrílico).
- **Conclusão:** HUD transparente **não aparece no sol** com esta tela, nem em projeto profissional barato. O espelho opaco "olhe para cima" é a melhor escolha para o v1.

### 3.5 Quanto tempo dura a bateria (estimativa; meça com um medidor USB)
Bateria de 200 mAh, usando 80% = **160 mAh**.
- Tela OLED com ~30% dos pixels acesos: ~5–10 mA. IMU: ~0,3–1 mA. ESP32-C6 com Bluetooth ligado e dormindo entre mensagens: ~5–15 mA.
- Caso bom (~12 mA): 160/12 = **~13 h**. Caso médio (~25 mA): **~6,4 h**. Caso ruim (Wi-Fi ligado, sem sono, ~45 mA): **~3,6 h**.
- **Recarga**: 200 mAh ÷ 100 mA = 2 h, mais o fim lento, dá **~2,5 h**. A 0,5C é seguro para a célula.
- A 401730 de "200 mAh" muitas vezes é **180 mAh** de verdade (os anúncios divergem). Conte com isso.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### Agora (até R$100 ou grátis)
1. **Copiar a arquitetura dos "BLE Data Glasses"** (grátis). Use uma tela, uma lente e **um espelho só** e inverta a imagem no software (`U8G2_MIRROR` ou o "segment remap" do SSD1306). **Ganho:** o projeto óptico que você vai seguir já foi provado por outra pessoa.
2. **Trocar o espelho parcial por um espelhinho opaco na borda de cima** (grátis a ~R$5). **Ganho:** a imagem fica **~10 a 20 vezes mais forte** que na lamínula (cálculo 3.4) e some a imagem dupla. Você perde a "transparência", mas ganha legibilidade.
3. **Testar a óptica antes de imprimir os óculos** (R$17). Compre uma lupa conta-fios 8x (f ≈ 250/8 ≈ 31 mm) ou use uma lente de câmera descartável ou óculos de VR de papelão. Monte numa régua de madeira e procure o foco. **Ganho:** evita repetir o erro do CheApR, que destruiu uma dúzia de óculos.
4. **Pôr um ajuste de foco de ±2 mm** no desenho do suporte da tela (grátis). **Ganho:** a imagem fica nítida para olhos diferentes (cálculo 3.3).
5. **Deixar a IMU para depois** (economiza R$13–27). Os botões e a VAMIA já fazem o v1 funcionar. **Ganho:** o projeto cabe no orçamento.
6. **Comprar a bateria no Brasil, com circuito de proteção (PCM)**, e o resto no AliExpress, num carrinho só abaixo de US$50. **Ganho:** ~37% mais barato que tudo no ML, sem bateria presa na alfândega.
7. **Usar fio reaproveitado** (grátis): fio de dentro de cabo USB velho, de fone ou de cabo flat (IDE). **Ganho:** economiza R$15–25.

### Lista de compras mais barata e realista (v1, sem IMU)

| Peça | Onde | Preço estimado |
|---|---|---|
| XIAO ESP32-C6 | AliExpress (~US$6,50) | R$35,75 |
| OLED 0,49" 64x32 (SSD1306 ou SSD1315) | AliExpress (~US$3) | R$16,50 |
| Botões táteis (pacote) | AliExpress (~US$1) | R$5,50 |
| **ICMS 17% por dentro** sobre R$57,75 | — | **+R$11,83** |
| Bateria 401730 com proteção | Mercado Livre, vendedor no Brasil | R$30–36 |
| Lente | reaproveitada, ou conta-fios R$17 | R$0–17 |
| Espelhinho acrílico / lamínula | sucata ou loja de laboratório | R$0–10 |
| Fio | reaproveitado | R$0 |
| PETG (~30 g de 1 kg a R$79) | já tendo o rolo | R$2,40 |
| **Total** | | **≈ R$102 (mínimo) a R$135 (tudo novo)** |

Com ICMS de 20%, some ~R$3. Se você **não tiver** o rolo de PETG, some R$79 (ou mande imprimir fora). **Para caber em R$100**: lente e espelho de sucata, e fio reaproveitado.

### Depois (melhoria barata)
8. **IMU LSM6DS3** no AliExpress (~R$11–14 com imposto) ou MPU-6050 na Eletrogate (R$26,90). **Ganho:** acorda a tela quando você olha para cima e permite gestos de cabeça (que economizam bateria).
9. **Trocar para a XIAO nRF52840 Sense** (~US$16) num v2. **Ganho:** IMU e microfone já embutidos e Bluetooth de baixo consumo. Mas ela custa o triplo da C6.
10. **Divisor de feixe 30/70 de verdade** (vidro com película) para um modo transparente dentro de casa. **Ganho:** contraste de 1,8 em ambiente interno.
11. **Aprender com o MentraOS (Apache-2.0)** como ele organiza "vários apps numa só conexão" e copiar a **ideia** no PWA da VAMIA (sem usar a nuvem da Mentra). **Ganho:** um código da VAMIA mais organizado.
12. **Ler os PDFs do OpenAR** (grátis). **Ganho:** a melhor aula aberta de óptica para HUD caseiro.

### Segurança e lei (obrigatório)
- **Bateria**: só com proteção (PCM). **Nunca** use célula tirada de vape ou de aparelho estufado ou amassado. Não passe de 100 mA na carga. Deixe a bateria longe da pele, num compartimento com folga.
- **Sem câmera no v1.** Se um dia colocar câmera (como o OpenGlass), use um **LED de gravação sempre visível**. Nada de gravar escondido nem reconhecer o rosto de desconhecidos. A **LGPD** trata imagem e voz de pessoas como dado pessoal.

---

## 5) O que é ficção ou caro demais, e por quê

- **HUD transparente e colorido, visível no sol, com cara de óculos normal, por R$100**: **não existe.** Empresas com FPGA e micro-OLED (Brilliant Labs) cobram US$299–349 e mesmo assim recebem críticas. O cálculo 3.4 mostra contraste de ~1,01 na rua com esta tela.
- **Prisma tipo Google Glass barato**: o T-Glass (US$41–58) perde mais da metade dos pixels e tem reclamação de "óptica fracassada". **Não vale a pena.**
- **Lentes de catálogo científico** (Edmund Ø12 f36, US$32–47 mais imposto de 60% fora do programa): **caro demais** para o ganho. Uma lente barata e testada resolve.
- **Copiar o OpenGlass inteiro**: ele depende de OpenAI ou Groq, ou seja, **quebra a regra "sem API paga, sem servidor"** da VAMIA. Só a ideia do hardware serve.
- **Mentra Live** (US$299–449) ou **Halo** (US$299): com o imposto de 60% acima de US$50 mais ICMS, passa de **R$2.500**. Fora do orçamento, e a Mentra Live **nem tem tela**.
- **Comprar a LiPo solta da China**: risco alto de não chegar (regras aéreas). **Não vale a pena.**
- **"Nível Tony Stark"** (holograma flutuando no ar, tela que cobre toda a visão): é **ficção** com a tecnologia barata de hoje. O realista é **um HUD de 4 linhas de texto**, que já é muito útil com a VAMIA.

---

## 6) Fontes (URLs)

**Projetos abertos**
- https://github.com/BasedHardware/OpenGlass (MIT, peças, aviso "não mantido")
- https://www.seeedstudio.com/blog/2024/05/23/openglass-turn-any-glasses-into-ai-smart-glasses-for-just-20-with-xiao-esp32s3-sense/
- https://github.com/brilliantlabsAR/frame-codebase e https://raw.githubusercontent.com/brilliantlabsAR/frame-codebase/main/LICENSE.md (ISC)
- https://9to5google.com/guides/brilliant-labs-frame
- https://www.roadtovr.com/?p=124416 (Halo, US$299)
- https://github.com/Mentra-Community/MentraOS (Apache-2.0)
- https://9to5google.com/2026/01/15/mentra-live-smart-glasses-youtube-livestream/
- https://idevice.com/guide-text/mentra-live.md (US$449, set/2026)
- https://www.engadget.com/wearables/mentras-first-smart-glasses-are-open-source-and-come-with-their-own-app-store-150021126.html
- https://github.com/TeamOpenSmartGlasses/OpenSourceSmartGlasses (MIT, abandonado em 2024)
- https://www.instructables.com/BLE-Data-Glasses/
- https://www.hackster.io/news/markus-opitz-s-data-glasses-turn-a-seeed-xiao-nrf52840-into-a-smart-wearable-display-c6327324d0bb
- https://hackaday.io/project/203660-tpgmini-v2-diy-ar-glasses-tiny-smart-yours
- https://www.seeedstudio.com/blog/2025/08/08/tpgmini-v2-a-tiny-ar-wearable-companion-powered-by-xiao-esp32s3-sense/
- https://lilygo.cc/products/t-glass e https://www.cnx-software.com/2024/07/01/lilygo-t-glass-esp32-powered-smart-glasses-with-1-1-inch-prism-display-imu-microphone/
- https://sites.uef.fi/openar/ e https://sites.uef.fi/openar/openar20/
- https://instructables.com/CheApR-Open-Source-Augmented-Reality-Smart-Glasses
- https://github.com/ZSWatch/ZSWatch (GPL-3.0)
- https://hackaday.com/2021/08/19/why-you-cant-make-build-a-wearable-display-with-a-just-a-transparent-oled
- https://hackaday.com/2025/04/30/supercon-2024-photonics-optical-stack-for-smart-glasses

**Peças e fichas técnicas**
- https://wiki.seeedstudio.com/xiao_esp32c6_getting_started (100 mA, 15 µA)
- https://linuxgizmos.com/seeed-studio-xiao-esp32c6-with-matter-support-starts-at-5-20/
- https://www.mercadolivre.com.br/xiao-esp32c6-c6-wifi-6-bluet-5-riscv-seed-studio/up/MLBU4868547487
- https://thepihut.com/collections/all/products/seeed-xiao-ble-nrf52840-sense
- https://www.buydisplay.com/i2c-white-0-49-inch-oled-display-module-64x32-arduino-raspberry-pi (US$2,65; 100 cd/m²)
- https://www.directindustry.com/prod/tailor-pixels-technology-co-ltd/product-245050-2582393.html (180 cd/m²)
- https://www.endrich.com/Datenbl%C3%A4tter/Displays%20%26%20Embedded%20Systems/OLED/Monochrome%20grafische%20OLED/REA006432A-datasheet.pdf (passo de 0,175 mm)
- https://produto.mercadolivre.com.br/MLB-1038658679-display-oled-049-64x32-i2c-branco-pronta-entrega-_JM
- https://www.makerhero.com/produto/display-oled-0-49-64x32-i2c-branco/
- https://www.eletrogate.com/acelerometro-e-giroscopio-3-eixos-6-dof-mpu-6050-gy-521
- https://lista.mercadolivre.com.br/bmi270
- https://lista.mercadolivre.com.br/bateria-pl-401730
- https://www.ebay.com/itm/185219219148
- https://www.edmundoptics.com/p/12mm-dia-x-48mm-fl-commercial-grade-plano-convex-lens/687/
- https://www.aliexpress.us/w/wholesale-optical-lens-12mm-diameter.html
- https://www.magazineluiza.com.br/busca/lente+12 (conta-fios 8x, R$17)
- https://www.magazineluiza.com.br/busca/kit+tactil
- https://www.jameco.com/z/901-0-Jameco-ValuePro-Wire-Wrap-Kynar-Black-100-Feet-30AWG-100-Foot-Rolls-_22577.html
- https://www.mercadolivre.com.br/pagina/lojavoolt3d e https://m.magazineluiza.com.br/busca/masterprint+filamento/
- https://lista.mercadolivre.com.br/esp32s3 (ESP32-C3 SuperMini R$34–40)

**Impostos, frete e bateria**
- https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/Lei/L15502.htm (Lei 15.502/2026)
- https://camara.leg.br/noticias/1304183-fim-da-taxa-das-blusinhas-para-compras-ate-us-50-agora-e-lei
- https://forbes.com.br/forbes-money/2026/09/taxa-das-blusinhas-veja-como-ficam-as-compras-internacionais/
- https://www.infomoney.com.br/minhas-financas/taxa-das-blusinhas-veja-estados-que-sobem-o-icms-de-compras-internacionais-para-20/
- https://valorfinal.com.br/calculadora-imposto-importacao (ICMS por dentro)
- https://www.prnewswire.com/br/comunicados-para-a-imprensa/aliexpress-e-correios-registram-entrega-recorde-no-11-11-de-2026-302971991.html
- https://www.correios.com.br/enviar/precisa-de-ajuda/proibicoes-e-restricoes
- https://www.showmetech.com.br/correios-proibem-entrega-de-baterias-de-litio-avulsas-no-brasil/
- https://www.dhl.com/discover/pt-br/conselhos-de-logistica/orientacao-de-exportacao-e-importacao/como-enviar-baterias

*Limites desta pesquisa: a rede desta máquina bloqueou a abertura direta de Mercado Livre, Shopee, AliExpress, Instructables e Hackaday. Por isso os preços vêm dos resumos de busca e podem estar velhos. Não achei nenhum anúncio da XIAO C6 na Shopee, e não achei o preço exato em reais do AliExpress. Os consumos de bateria são estimativas: meça com um medidor USB.*
