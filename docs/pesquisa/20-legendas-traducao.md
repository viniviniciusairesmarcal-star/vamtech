# 20 — Legendas ao vivo e tradução no HUD (VAMTECH / VAMIA)

> Pesquisa feita em 23/12/2026. Preços em dólar convertidos com câmbio aproximado de R$ 5,50 (confira o câmbio do dia). Números marcados com "(estimativa)" são cálculos meus, não medições.

## 1) Resumo em 5 linhas

1. Óculos de legenda de verdade já existem (Even Realities, AirCaps/TranscribeGlass, XRAI, Meta), mas custam de R$ 3.500 a R$ 4.500 lá fora e quase todos usam a nuvem e assinatura mensal.
2. A tela 64x32 do VAMTECH aguenta legenda: cabem 10 letras x 4 linhas, e a fala normal em português (cerca de 12 letras por segundo) dá para ler se o texto **rolar linha por linha** e não "piscar".
3. O maior problema não é a tela, é o ouvido: com 18% de erro por letra, a VAMIA erra algo como 35% a 60% das palavras, e acima de ~30% a legenda ajuda pouco. Melhorar o reconhecimento de voz vem antes de tudo.
4. Tradução própria e pequena é possível: um transformer de ~7 milhões de conexões (7 MB) treinado do zero com dados livres (Tatoeba, ParaCrawl, Europarl) roda no celular em menos de 0,3 s por frase.
5. Plano: agora, "modo legenda" + "livro de frases" com Tatoeba (grátis); depois, microfone de lapela (~R$ 40) e o tradutor neural próprio; mais tarde, 2 microfones no óculos para mostrar de que lado vem a voz.

## 2) O que existe de verdade (com números)

### 2.1 Óculos de legenda comerciais

| Produto | Tela | Como faz a legenda | Preço (lá fora) |
|---|---|---|---|
| **AirCaps (antes TranscribeGlass)** | Usa o óculos Vuzix Z100: tela verde monocromática 640x480, só na lente direita | Celular manda o som para a nuvem; volta o texto | US$ 377 + US$ 20/mês em 2025; US$ 649 no início de 2026 (≈ R$ 3.600) |
| **XRAI Glass / AR2** | Funciona em vários óculos AR; o AR2 próprio | App no celular; plano Essentials com 20 idiomas; o plano pago dá "precisão melhorada" na nuvem e tradução; separa vozes diferentes com rótulos | AR2 US$ 699 (≈ R$ 3.850); Premium cerca de US$ 15/mês |
| **Even Realities G1/G2** | 640x200, 20 quadros/s, 1000 nits, verde, nas duas lentes | Legenda e tradução (22 idiomas no lançamento); parte da tradução exige assinatura Pro. O G2 ainda não marcava quem está falando nos testes | G1 cerca de US$ 599 (preço de lançamento, confira) |
| **Meta Ray-Ban Display** | 600x600 numa lente | Legenda e tradução; dá para baixar pacotes de idioma e usar sem internet | cerca de US$ 799 (confira) |
| **Google "Wearable Subtitles" (protótipo de pesquisa, 2020)** | Tela pequena monocular na lente direita, texto branco | O celular faz o reconhecimento; o óculos só mostra. 54 g, impresso em 3D, microcontrolador de baixo consumo, até 15 horas | Não é vendido |

O protótipo do Google é o mais parecido com o VAMTECH: armação impressa em 3D, microcontrolador simples, celular como cérebro. Eles ouviram 501 pessoas numa pesquisa e testaram com 24 pessoas surdas ou com perda auditiva. As pessoas acharam mais discreto que ficar segurando o celular.

**Importar:** acima de US$ 50, no programa Remessa Conforme, o imposto federal é 60% (com desconto de US$ 20) mais ICMS (cerca de 17% a 20%). Na prática, um óculos de US$ 649 chega perto de **R$ 6.000 a R$ 7.000**. Isso mostra o valor de fazer uma versão própria.

**Precisão:** os fabricantes falam em "mais de 90%" de acerto em lugar silencioso, e menos com barulho e sotaque. Isso é propaganda, não teste independente. Os modelos de nuvem mais novos do Google (dez/2026) chegam a 2,2–2,6% de erro de palavras em testes; um teste de outra empresa mediu 11,9% para o reconhecimento em tempo real do Google. Ou seja: o normal de mercado hoje é **3% a 12% de palavras erradas**.

### 2.2 Quanto erro a legenda aguenta

- Não existe um número oficial. O mais citado é: com **menos de 30%** de palavras erradas, o texto automático ainda ajuda; com 45%, quem corrige prefere apagar e digitar de novo (Gaur et al., 2016).
- Kafle e Huenerfauth (2017, 30 pessoas surdas) mostraram que alguns erros pesam mais que outros: errar nomes, números e a palavra "não" é muito pior que errar "né" ou "tipo".
- Legenda rápida demais também atrapalha, mesmo com poucos erros (estudo de 2024 com TV ao vivo).

### 2.3 Quanto texto as pessoas conseguem ler

- Velocidade confortável de legenda: cerca de **145 palavras por minuto** (Jensema, 578 pessoas surdas, com perda auditiva e ouvintes).
- Crianças surdas entenderam melhor a 90 e 120 palavras/minuto do que a 180 (Burnham et al., 2008).
- Netflix (português de Portugal): até 17 letras por segundo para adultos, 13 para crianças; no Brasil, até 42 letras por linha.
- Fala de brasileiros adultos: cerca de **2,17 palavras por segundo** (≈ 130 palavras/minuto) e 4,2 sílabas por segundo; fala rápida chega a 5,5 sílabas por segundo.
- **Rolar ou piscar palavra por palavra?** Rzayev et al. (CHI 2018, 24 pessoas, óculos HoloLens): **sentado**, mostrar uma palavra por vez no mesmo lugar (chamado RSVP) deu melhor entendimento; **andando**, o texto rolando linha por linha foi melhor. Texto no canto de cima à direita cansa mais e piora o entendimento.
- RSVP num relógio: 220 palavras/minuto sem perder entendimento, mas as pessoas preferiram ler do jeito normal (Gannon et al., 2016).

### 2.4 Texto que "pisca" e muda

Quando o reconhecimento de voz ainda não terminou a frase, ele muda de ideia ("casa" vira "caça" e depois "casamento"). Isso deixa a legenda tremendo. A pesquisa do Google e de outros grupos resolve assim:
- **esconder as últimas 1–3 palavras** até elas ficarem firmes (método "mask-k");
- **só mostrar uma palavra quando ela aparece igual em duas leituras seguidas** ("concordância local");
- na tradução, **esperar k palavras** antes de começar a traduzir ("wait-k").
Tudo isso troca um pouco de atraso (0,3–1 s) por um texto parado e fácil de ler.

### 2.5 Separar quem está falando, no celular

- O gravador do Google Pixel faz isso **todo dentro do celular**, em tempo real: uma rede detecta a troca de falante, outra cria uma "impressão" da voz (um vetor de números) e um passo final agrupa as vozes parecidas.
- Existe receita aberta para Android (pyannote + WeSpeaker, vetor de 256 números, comparação por cosseno).
- Os produtos XRAI e AirCaps dizem rotular vozes; o Even G2 ainda não fazia isso nos testes.
- Separar com **um microfone só** funciona razoavelmente para 2 pessoas e piora com 3 ou mais, ou quando as pessoas falam ao mesmo tempo.

### 2.6 Tradução pequena dentro do aparelho

- **Firefox Translations (Mozilla)**, inglês→português: o modelo grande "professor" tem 193 milhões de conexões (798 MB) e nota BLEU 52,5; o modelo pequeno "aluno" tem **15,7 milhões de conexões, 17 MB, BLEU 50,7** e é 37 vezes mais rápido. Prova que modelo pequeno pode ser muito bom, **se** aprender copiando um professor grande.
- **OPUS-MT** (Universidade de Helsinque), inglês→português grande: BLEU 49,6 no teste Tatoeba e 50,4 no teste FLORES.
- **Poucos dados:** com 165 mil pares de frases (alemão→inglês), um transformer comum fez BLEU 32; com só 10 mil pares fez 12, e ajustando (modelo menor, mais "regularização") subiu para 19 (Araabi e Monz, 2020). Diminuir o modelo deu até +6 BLEU quando há pouco dado.
- **Tradução por regras** (tipo Apertium) ainda ganha em línguas parecidas (galego→português: 41,6 contra 32,7 da rede neural num teste), mas perde feio em línguas diferentes como inglês↔português.

O que é BLEU: nota de 0 a 100 que compara a tradução da máquina com a de um humano. Cerca de 30 já é "dá para entender"; 40–50 é "bom"; tradutor humano diferente costuma ficar entre 50 e 70.

### 2.7 Dados de tradução e suas licenças

| Conjunto | Licença | Tamanho pt-en | Pode usar? |
|---|---|---|---|
| **Tatoeba** | CC BY 2.0 FR (algumas frases CC0) | centenas de milhares de frases em português (≈ 670 mil ligações); pares pt-en: confira no download | **Sim**, dando crédito. Frases curtas do dia a dia, ótimo para viagem |
| **ParaCrawl** | **CC0** (domínio público) | 8,1 milhões de pares na versão 4 (2019); hoje mais | **Sim**, a licença mais livre. Texto da web, tem lixo: precisa filtrar |
| **Europarl** | "sem restrições de direito autoral conhecidas" | cerca de 1 milhão de frases em português (versão antiga) | Sim para projeto pessoal; texto de político, formal |
| **WikiMatrix** | CC BY-SA 4.0 | 135 milhões de frases no total, 1620 pares de línguas | Sim, mas "compartilha igual": se publicar o modelo, cite e use licença parecida |
| **FLORES-200** | CC BY-SA 4.0 | 1012 frases de teste | Só para **medir** a nota, nunca para treinar |
| OpenSubtitles, TED2020, NLLB, CCMatrix | direitos pouco claros ou "não comercial" | enormes | **Evitar** (ou só uso pessoal, sem publicar) |

Para o ouvido da VAMIA (reconhecimento de voz): **Common Voice português** (CC0, 181 horas validadas, 3.801 vozes, versão 23 de 2025) e **Multilingual LibriSpeech português** (CC BY 4.0, cerca de 160 horas de treino). Muitas vozes diferentes é exatamente o que falta para errar menos com vozes desconhecidas.

## 3) Cálculos

**3.1 Tamanho das letras no HUD.** A tela 0,49" tem pixel de 0,175 mm. Com lente de foco 37,5 mm:
- ângulo de 1 pixel = 0,175 ÷ 37,5 = 0,00467 rad = **0,27° (16 minutos de arco)**;
- a tela inteira = 64 × 0,27° = **17° de largura** e 32 × 0,27° = **8,6° de altura**;
- uma letra de 7 pixels = **1,9°**. Um texto de livro lido a 40 cm tem letras de cerca de 0,2–0,3°. Então a letra no HUD é **6 a 9 vezes maior que a de um livro**. Tamanho sobra; o que falta é espaço.

**3.2 Quantas letras cabem.**
- Letra 5x7 em caixa 6x8 → 64÷6 = 10 colunas, 32÷8 = 4 linhas = **40 letras** (≈ 7 palavras).
- Letra compacta 3x5 em caixa 4x6 → 16 × 5 = **80 letras**, mas sem acento bom e mais difícil de ler.
- Letra dobrada 12x16 → 5 × 2 = 10 letras: só serve para uma palavra por vez (RSVP).

**3.3 A fala cabe na tela?**
- Palavra média em português ≈ 4,7 letras + 1 espaço = 5,7 caracteres (estimativa).
- Fala normal: 2,17 palavras/s × 5,7 = **12,4 letras/s** → 1,24 linhas de 10 letras por segundo.
- Com 3 linhas de texto, cada linha fica **2,4 s** na tela antes de sair por cima.
- Fala rápida (5,5 sílabas/s ≈ 2,84 palavras/s): **16,2 letras/s** → cada linha fica **1,9 s**.
- Comparando: Netflix aceita até 17 letras/s para adultos. Então a fala normal está **dentro do limite**, a fala rápida está no limite. Dá, mas sem folga. Por isso o modo precisa de "atalho" quando acumula (ver seção 4).

**3.4 Erro por letra → erro por palavra.** Se cada letra tem 18% de chance de erro e os erros fossem independentes, uma palavra de 5 letras sai certa com chance 0,82⁵ = 0,37. Erro de palavra ≈ **63%**. Na prática os erros se agrupam, então o real deve ficar entre **35% e 60%** (estimativa). Com 10% por letra → ~41% no pior caso; com 5% → ~23%. **Conclusão: para legenda útil (menos de 30%), a VAMIA precisa chegar perto de 5–7% de erro por letra.** Um "corretor" com dicionário e modelo de linguagem (contagem de sequências de palavras) costuma reduzir muito o erro: no Deep Speech 2, o modelo de linguagem cortou de 36% a 48% dos erros em inglês.

**3.5 Bluetooth.** Mandar a tela pronta: 64×32 ÷ 8 = **256 bytes** por quadro. A 10 quadros/s = 2,6 kB/s. O BLE do ESP32-C6 passa muito mais que isso. Mandar o som cru do óculos para o celular: 16.000 × 16 bits = **256 kbit/s** por microfone (512 com dois) — possível, mas pesado e gasta bateria.

**3.6 Direção da voz com 2 microfones no óculos.** Distância entre as hastes ≈ 14 cm. Diferença máxima de chegada do som = 0,14 ÷ 343 m/s = **408 microssegundos** = **6,5 amostras** a 16 kHz. Dá para dizer "esquerda / frente / direita" (umas 5 posições). O ESP32 pode calcular isso sozinho e mandar só 1 byte com a direção.

**3.7 Tamanho do tradutor próprio.** Transformer com largura 256, camada interna 1024, vocabulário 8.000 pedaços de palavra:
- camada do codificador ≈ 4×256² + 2×256×1024 = 0,79 milhão; camada do decodificador ≈ 1,05 milhão;
- 4 codificadores + 2 decodificadores + vocabulário (8.000×256 = 2,05 milhões) = **7,3 milhões de conexões**;
- arquivo: **7,3 MB** em 8 bits (29 MB em 32 bits). Cabe fácil no PWA.

**3.8 Velocidade no celular.** Frase de 18 pedaços: ≈ **0,26 bilhão de contas**. Em JavaScript puro (≈ 1 bilhão de contas/s) → 0,26 s. Com WebAssembly SIMD (≈ 4 bilhões/s) → 0,07 s. Bom para tempo real.

**3.9 Tempo de treino.** Regra: contas ≈ 6 × conexões × pedaços vistos.
- 300 mil pares × 30 pedaços × 10 voltas = 90 milhões de pedaços → 6 × 7,3M × 9×10⁷ ≈ 3,9×10¹⁵ contas → **~0,5 h** numa GPU T4 grátis (Colab/Kaggle, usando 25% da força), ou ~11 h no processador de um PC.
- 3 milhões de pares → **~5,5 h** na T4, ~109 h no processador.
Treinar na nuvem grátis não quebra a regra "sem servidor": o modelo depois roda só no celular.

**3.10 Atraso total da legenda traduzida (estimativa).** Fim da frase detectado (pausa de 0,4 s) + reconhecimento 0,2 s + tradução 0,1–0,3 s + Bluetooth 0,05 s ≈ **0,8–1 s** depois que a pessoa para de falar. Parecido com os produtos comerciais (que dizem "menos de 1 segundo").

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis ou até R$ 100)

**1. Modo Legenda (botão direito segurado).** Ganho: enorme para quem não ouve bem. Desenho:
- Linhas 1–3: texto, letra 5x7, 10 letras por linha. Linha 4 (fina): barra de status — "A"/"B" (troca de voz), nível do microfone, idioma.
- **Rolagem linha por linha** como padrão (bom andando). Opção **"uma palavra por vez"** (RSVP) com letra dobrada para quando estiver sentado.
- Quebra a linha só entre palavras; palavra com mais de 10 letras é dividida com hífen ("desenvol-vimento").
- **Mostrar só palavras firmes**: a palavra aparece quando sair igual em duas leituras seguidas; nunca apagar texto que já apareceu.
- **Quando acumular** mais de 2 linhas na fila: tirar "né", "tipo", "éé", "então"; se ainda acumular, pular para o mais novo e mostrar "…".
- Nova pessoa falando → começar linha nova com "–" (como nas legendas de filme).
- Texto inteiro também na tela do celular, para voltar e reler. Clique no botão direito = congelar a tela por 5 s.
- **O celular desenha a tela** (com acentos ã, ç, é) e manda os 256 bytes; o ESP32 só copia para o OLED. Firmware mais simples e qualquer fonte.

**2. Melhorar o ouvido antes de tudo** (outro estudo trata disso, mas é pré-requisito): treinar com Common Voice pt (CC0) + MLS pt (CC BY) para ter milhares de vozes; acrescentar corretor com dicionário e modelo de linguagem de palavras treinado em texto livre. Ganho esperado: de ~50% para perto de 25–30% de palavras erradas (estimativa). Sem isso, a legenda vira "adivinhação".

**3. Celular perto de quem fala.** Dica de uso + tela no app: "coloque o celular na mesa virado para a pessoa". Distância cai de 2 m para 0,5 m → som fica cerca de **4 vezes mais forte** (12 dB) em relação ao barulho. Grátis.

**4. "Livro de frases" de viagem com Tatoeba (tradução sem treino).** Guardar os pares pt-en (e pt-es) do Tatoeba no PWA (alguns MB). Quando a VAMIA ouvir uma frase, procura a frase mais parecida (por pedaços de letras) e mostra a tradução com "≈". Junto com as regras de tradução que a VAMIA já tem. Ganho: frases de turista ("onde fica o banheiro?") quase perfeitas; frases novas, não. Lembre de **dar crédito ao Tatoeba (CC BY)** na tela "Sobre".

**5. Marcar troca de voz (A/B), só durante a conversa.** Rede pequena própria (≈ 0,5–1 milhão de conexões) que transforma 1–2 s de voz num vetor; treinar com as 3.800 vozes do Common Voice; comparar por cosseno. Mostrar só "A", "B", "C". **Nunca** guardar a voz, nunca dar nome, apagar tudo ao sair do modo. Ganho: médio; funciona bem com 2 pessoas.

### DEPOIS (upgrade barato)

**6. Microfone de lapela (≈ R$ 30–60, USB-C ou P2, estimativa de preço em lojas brasileiras; confira).** Prende na roupa da pessoa que fala (com permissão dela). Ganho: **o maior salto de qualidade por real gasto** — som muito mais limpo e, de brinde, "voz perto = ela, voz longe = outros".

**7. Tradutor neural próprio (pt↔en, depois pt↔es).** Plano de treino:
1. Juntar dados: Tatoeba + ParaCrawl (CC0) + Europarl. Filtrar: tirar pares muito longos, frases repetidas, idioma errado, tamanhos muito diferentes. Meta: 1–3 milhões de pares limpos.
2. Criar o próprio "cortador de palavras" (BPE/SentencePiece treinado nos dados), 8.000 pedaços, um só para os dois idiomas.
3. Treinar primeiro um **professor próprio** maior (≈ 40–60 milhões de conexões) na GPU grátis.
4. O professor traduz todo o texto em inglês e esse resultado treina o **aluno pequeno** (7–9 milhões, seção 3.7). É a mesma receita do Firefox, mas tudo feito pela VAMIA, do zero.
5. Medir no FLORES-200 (1012 frases, só para teste) e num teste próprio de 200 frases de viagem. Notas esperadas (estimativa): só Tatoeba, sem professor: **BLEU 15–25** em texto geral (mas bom em frases curtas); com 1–3 milhões de pares + professor: **BLEU 35–45**. Por regras, em inglês↔português: provavelmente 10–20.
6. Quantizar para 8 bits (7 MB) e rodar no PWA, frase por frase na pausa da fala. Na tela, mostrar só a tradução (ou original em cima e tradução embaixo, se trocar para 2+2 linhas).

**8. Dois microfones no óculos para direção (2 × INMP441, cada um ~R$ 15–25, estimativa; confira).** O ESP32-C6 calcula de que lado veio a voz (seção 3.6) e manda 1 byte. No HUD: seta "◄" ou "►" quando alguém fala fora do campo de visão. Para pessoa surda isso é muito útil ("me chamaram pela esquerda"). Custa bateria (cada microfone ~1,4 mA) e trabalho de firmware.

### Privacidade e LGPD (obrigatório no projeto)
- A fala de outra pessoa é **dado pessoal** pela LGPD. Por isso: tudo no aparelho, **nada gravado por padrão**, apagar o texto ao fechar, e só salvar a transcrição se a pessoa der um toque de "salvar" (e de preferência avisando quem falou).
- Nada de reconhecer quem é a pessoa pela voz ou pelo rosto. "A/B" vale só naquela conversa.
- Não é para gravar escondido. Uma luz ou ícone visível no óculos durante a legenda é uma boa prática.
- Segurança de quem usa: andando na rua, a legenda deve ficar na parte de baixo do campo de visão e nunca cobrir o centro; com movimento rápido da cabeça (o IMU detecta), diminuir o texto.

## 5) O que é ficção ou caro demais, e por quê

- **"Tradutor universal" para todas as línguas, offline, perfeito:** os gigantes ainda erram, precisam de pacotes de idioma e de muito dado. Para a VAMIA, 2–3 idiomas bem feitos valem mais que 100 idiomas ruins. Cada par de idiomas custa dados, treino e 7–9 MB.
- **Legenda perfeita em lugar barulhento com várias pessoas falando juntas:** nem os óculos de R$ 6.000 fazem isso bem. Com um microfone só, a separação de vozes sobrepostas é fraca. Exigiria vários microfones e redes grandes.
- **Copiar o Firefox ou OPUS-MT prontos:** daria BLEU 50 hoje, mas **quebra a regra** da VAMIA (modelo pronto). Serve só como "régua" para comparar.
- **Usar a legenda do Android ou a voz do Google:** funciona muito bem, mas é IA pronta e (às vezes) nuvem; quebra a regra. Fica como alternativa caso o dono, um dia, queira um "modo acessibilidade" fora da regra.
- **Tela 64x32 mostrando texto longo ou fonte minúscula:** 40 letras por vez é o limite real. Para mais, só trocando a tela (por exemplo, 0,96" 128x64 = 21 letras × 8 linhas), o que mexe na ótica e no tamanho do óculos.
- **Mandar o som do óculos para o celular o tempo todo:** possível (256 kbit/s), mas gasta a bateria de 200 mAh rápido. Melhor deixar o celular ouvir.
- **Reconhecer estranhos, ler lábios de quem não sabe, ouvir conversa de longe:** vigilância. Não fazer (LGPD e ética).

## 6) Fontes (URLs)

- AirCaps/TranscribeGlass, preço e tela: https://www.notebookcheck.net/TranscribeGlass-AI-smart-glasses-generate-live-transcriptions-of-conversations-for-the-hearing-impaired.969548.0.html ; https://getcoai.com/news/smart-glasses-display-real-time-subtitles-for-deaf-users-at-377 ; https://www.yalealumnimagazine.com/articles/6208
- Comparativo de óculos de legenda: https://www.hearingtracker.com/hearing-glasses/hear-with-your-eyes-five-ar-live-captioning-glasses
- XRAI Glass: https://apps.apple.com/us/app/xrai-glass/id6447922836 ; https://reviewed.com/accessibility/features/xrai-glass-app-smart-subtitle-deaf-community
- Even Realities G1/G2: https://www.evenrealities.com/G1 ; https://www.engadget.com/wearables/even-realities-g1-smart-glasses-are-useful-and-elegant-100041452.html ; https://www.techradar.com/computing/even-realities-g1-review ; https://www.androidauthority.com/even-realities-g2-smart-glasses-update-3652190/
- Meta Ray-Ban Display legendas: https://www.meta.com/help/ai-glasses/23879220601763496/ ; https://www.meta.com/ai-glasses/learn/live-translation-captions/
- Google Wearable Subtitles (UIST 2020): https://research.google/pubs/wearable-subtitles-augmenting-spoken-communication-with-lightweight-eyewear-for-all-day-captioning/ ; https://hackster.io/news/google-s-wearable-subtitles-glasses-provides-all-day-captioning-d1477698a3cb
- Velocidade de legenda (Jensema; Burnham): https://muse.jhu.edu/journals/american_annals_of_the_deaf/summary/v143/143.4.jensema.html ; https://researchers.mq.edu.au/en/publications/effect-of-caption-rate-on-the-comprehension-of-educational-televi/ ; https://dcmp.org/images/learning_center/captioning-key/documents/captioning_presentation_research.pdf
- Netflix guias: https://backlothelp.netflix.com/hc/en-us/articles/215600497-Portuguese-Brazil-Timed-Text-Style-Guide ; https://backlothelp.netflix.com/hc/en-us/articles/216787938-Portuguese-Timed-Text-Style-Guide
- Taxa de fala no português brasileiro: https://periodicos.ufpb.br/ojs2/index.php/rbcs/article/download/48420/28324 ; https://periodicos.ufsc.br/index.php/workingpapers/article/download/92124/53982/365831
- Leitura em óculos (Rzayev 2018): https://teaching.vda.univie.ac.at/hci/20s/materials/Lit-Tests/LT2-Rzayev2018.pdf
- RSVP em relógio: https://www.mpi.nl/publications/item2567078/rsvp-reading-smart-watch
- Legenda em AR para surdos (linha única vs várias): https://arxiv.org/abs/2501.02233 ; https://par.nsf.gov/servlets/purl/10072841
- Erro aceitável e métricas: https://arxiv.org/abs/1712.02033 ; https://www.cs.cmu.edu/~fmetze/interACT/Publications_files/publications/asr_threshold_w4a.pdf ; https://www.mitre.org/sites/default/files/2024-06/PR-24-0790-Caption-Quality-Measures-and-Metrics-Working-Group-Final-Report.pdf
- Precisão de reconhecimento atual: https://www.androidauthority.com/google-gemini-transcribe-live-1-transcribe-1-3745377/ ; https://picovoice.ai/cookbook/live-captioning-and-translation/ ; https://research.google/blog/on-device-captioning-with-live-caption/
- Texto estável / tradução simultânea: https://arxiv.org/abs/2004.03643 ; https://arxiv.org/abs/1912.03393 ; https://arxiv.org/abs/2006.00249
- Separação de falantes no celular: https://research.google/blog/who-said-what-recorders-on-device-solution-for-labeling-speakers/ ; https://arxiv.org/abs/2210.13690 ; https://huggingface.co/litert-community/Speaker-Diarization-LiteRT
- Firefox Translations: https://hacks.mozilla.org/2022/06/training-efficient-neural-network-models-for-firefox-translations/ ; https://github.com/mozilla/firefox-translations-models
- OPUS-MT en-pt: https://huggingface.co/Helsinki-NLP/opus-mt-tc-big-en-pt ; Tatoeba Challenge: https://github.com/Helsinki-NLP/Tatoeba-Challenge
- Transformer com poucos dados: https://arxiv.org/abs/2011.02266
- Regras vs neural (Apertium): https://aclanthology.org/2024.wmt-1.57 ; https://aclanthology.org/2024.propor-2.30.pdf
- Tatoeba licença: https://tatoeba.org/eng/downloads ; https://en.wikipedia.org/wiki/Tatoeba
- ParaCrawl: https://opus.nlpl.eu/legacy/ParaCrawl.php ; https://preview.aclanthology.org/moar-dois/W19-6721.pdf
- WikiMatrix: https://aclanthology.org/2021.eacl-main.115 ; https://opus.nlpl.eu/legacy/WikiMatrix.php
- Europarl: https://statmt.org/europarl/ ; OPUS geral: https://opus.nlpl.eu
- FLORES-200: https://huggingface.co/datasets/facebook/flores ; https://huggingface.co/datasets/openlanguagedata/flores_plus
- Common Voice pt 23.0: https://dev.datacollective.mozillafoundation.org/datasets/cmflnn483xz7xpuiogors5llv
- Multilingual LibriSpeech: https://www.openslr.org/94 ; https://arxiv.org/abs/2012.03411
- Deep Speech 2 (ganho do modelo de linguagem): https://arxiv.org/abs/1512.02595
- OLED 0,49" 64x32 (REA006432A, pixel 0,175 mm): https://www.endrich.com/Datenbl%C3%A4tter/Displays%20%26%20Embedded%20Systems/OLED/Monochrome%20grafische%20OLED/REA006432A-datasheet.pdf

Observação: várias páginas foram lidas por resumo de busca; o acesso direto a alguns sites estava bloqueado nesta máquina. Preços de peças no Brasil são estimativas e devem ser conferidos.
