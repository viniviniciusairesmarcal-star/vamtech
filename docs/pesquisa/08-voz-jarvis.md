# 08 — Uma voz tipo JARVIS para a VAMIA

> Status: COMPLETO. Pesquisa feita em 23/12/2026. Números marcados "estimativa" são contas minhas; meça no seu celular.

## 1) Resumo em 5 linhas
1. A voz do JARVIS no filme é um ator. Uma voz assim, natural e com emoção, feita do zero no celular, ainda não existe em projeto caseiro. Mas uma voz **clara, rápida e com personalidade** é possível, e de graça.
2. O que faz parecer "JARVIS" é mais **tempo de resposta** (menos de 0,5 s), frases curtas e espertas, e uma voz que nunca muda. A qualidade do som pesa menos.
3. Caminho grátis agora: **voz por difones** (pedacinhos de som gravados por você ou por um voluntário que aceite). Não precisa treinar nada e roda instantâneo no celular.
4. Depois: uma **rede pequena própria** (cerca de 2 milhões de conexões, 2–8 MB). Ela roda mais de 10× mais rápido que o tempo real no celular, e dá para treinar em CPU em alguns dias.
5. Não vale: copiar a voz de um ator (proibido pela Constituição e antiético), modelos gigantes (Kokoro, Moshi) e conversa "full-duplex" completa. Isso é coisa de GPU de servidor.

## 2) O que existe de verdade (com números)

### 2.1 Tipos de voz sintética (do mais simples ao mais caro)
| Tipo | Exemplo real | Tamanho | Velocidade | Som |
|---|---|---|---|---|
| Formantes (regras de física da voz) | eSpeak NG pt-br | centenas de KB | instantâneo | robótico, mas claro |
| Difones (pedaços gravados colados) | MBROLA br1–br4 | poucos MB | instantâneo | parece gente, um pouco "picotado" |
| Rede minúscula + vocoder | EfficientSpeech tiny: **266 mil** parâmetros, 90 MFLOPs para 6 s de fala | ~1 MB | muito rápido | quase igual ao FastSpeech2 (o autor diz "leve perda") |
| Rede pequena | LightSpeech: **1,8 M** parâmetros (FastSpeech2 tem 27 M) e **6,5×** mais rápido em CPU | ~7 MB | rápido | bom |
| Tamanho Piper (VITS) | Piper "medium" ≈ **63 MB** | 63 MB | Raspberry Pi 4: RTF **0,81** com 1 núcleo e **0,35** com 4 | bom |
| Médio | Matcha-TTS ≈ **18 M**; VITS **36 M**; FastSpeech2 **41 M** | 70–160 MB | — | muito bom |
| Grande | Kokoro **82 M** (roda no navegador com WebGPU/WASM) | 80–330 MB | pesado no celular | ótimo |
| Gigante full-duplex | Moshi (Kyutai): atraso de **160 ms** em teoria e **~200 ms** numa GPU NVIDIA L4 | GBs | precisa de GPU | ouve e fala ao mesmo tempo |

RTF = tempo para gerar ÷ duração do áudio. RTF 0,1 quer dizer que 1 s de fala sai em 0,1 s. Precisa ser **menor que 1**.

### 2.2 Vocoder (a parte que transforma o "desenho do som" em som)
- **HiFi-GAN V1:** cerca de **28 bilhões de multiplicações por segundo de áudio**. Pesado demais para o celular.
- **HiFi-GAN V3:** 1,46 M parâmetros. Fica 13× mais rápido que o tempo real numa CPU de PC. A nota de qualidade é 4,05, contra 4,36 da V1.
- **LPCNet:** cerca de **2,8 GFLOPs por segundo de áudio**. Roda em 1 núcleo de um iPhone 6, mas gera o som amostra por amostra (16 mil passos por segundo). No navegador isso é arriscado.
- **Vocos / iSTFTNet:** a rede trabalha por quadro (~86 por segundo), e uma conta matemática (FFT) faz o resto. Num teste independente, foi **2,2× mais rápido que HiFi-GAN** em CPU. Esse é o tipo certo para o celular.

### 2.3 Dados de voz em português que a licença deixa usar
| Conjunto | O que tem | Licença |
|---|---|---|
| TTS-Portuguese Corpus | **10 h 28 min**, 1 homem, 48 kHz, textos de domínio público | **CC BY 4.0** (precisa dar crédito) |
| MLS português (OpenSLR 94) | audiolivros LibriVox, muitos falantes, 9,3 GB (FLAC), cerca de 160 h de treino | **CC BY 4.0** |
| CML-TTS (OpenSLR 146) | MLS limpo para síntese de voz, 24 kHz; a parte em português tem ~69 h e 48 falantes (número de um terceiro) | **CC BY 4.0** |
| Common Voice pt | muitas vozes, qualidade variada (bom para ouvir, ruim para falar) | CC0 |
| emoUERJ (emoções) | 377 áudios, 8 atores, 4 emoções | conferir no Zenodo antes de usar |
| MBROLA br1–br4 | vozes de difones prontas | não livre (Debian põe em "non-free"). Use só como referência de ouvido |

**Atenção ética:** toda voz de um conjunto é a voz de **uma pessoa real**. O CC BY deixa usar, mas se a VAMIA falar só com o TTS-Portuguese, ela vai soar como aquele homem. Melhor fazer assim: (a) usar esses dados só para a rede aprender português; (b) a voz final ser **a sua** ou de um voluntário que **assine que aceita**; ou (c) misturar vários falantes até sair uma voz que não é de ninguém.

### 2.4 Conversa natural: os números humanos
- Num estudo com 10 línguas (Stivers e outros, 2009), o espaço entre uma fala e a resposta tem mediana de **0 a 300 ms**. A média geral fica perto de **200 ms**.
- O artigo do Moshi cita ~**230 ms** como média humana.
- Em robôs, respostas com média de **1,35 s** já pareceram pouco naturais. Acima de **4 s** fica difícil de aguentar. Sons de "espera" ("hmm, deixa eu ver") melhoraram a impressão de rapidez.
- O detector de voz Silero VAD tem ~2 MB e processa um pedaço de 30 ms em **menos de 1 ms**.
- Detectores de "fim de turno" (como o da LiveKit) esperam ~**550 ms** depois que a pessoa para, errando 5% das vezes. Num teste independente, às vezes esperaram o máximo de 2,5 s.
- Fone Bluetooth comum (SBC/AAC) atrasa **~190–245 ms**. O LE Audio (LC3) fica perto de **30 ms**.
- **Backchannel** ("uhum", "certo") é estudado com modelos VAP. Um artigo de 2025 prevê o momento certo do "uhum" quadro a quadro, marcando o alvo **500 ms antes**.
- **Full-duplex** (ouvir e falar junto) já tem testes padronizados: Full-Duplex-Bench mede pausa, backchannel, troca de turno e interrupção. Os modelos que fazem isso bem são enormes.

### 2.5 Limites do celular e do navegador
- WebGPU no Chrome para Android existe desde a versão 121 (Android 12+, GPUs Qualcomm e ARM). Num Pixel 8 Pro, um modelo de texto rodou em **902 ms com WASM e 193 ms com WebGPU** (4,7×). Em celular antigo pode não ter WebGPU.
- O **GitHub Pages não deixa configurar os cabeçalhos** que liberam WASM com várias threads. Dá para contornar com o "coi-serviceworker". Sem isso, conte com **1 núcleo só**.
- PWA no Android: o microfone **para quando a tela apaga** ou o app vai para o fundo. Então "sempre ouvindo" só funciona com a tela ligada. Os botões dos óculos são a melhor forma de chamar.

## 3) Cálculos

### 3.1 Quanto o celular aguenta (núcleo Cortex-A78 a 2,4 GHz, comum em celular médio)
- Pico nativo: 2 unidades × 4 números × 2 (multiplica e soma) × 2,4 GHz = **38,4 GFLOPS por núcleo**.
- No WASM (SIMD de 128 bits, sem "multiplica-e-soma" junto): metade, ou seja, **19,2 GFLOPS**.
- Na prática, redes pequenas aproveitam 15–30%. Isso dá **3–6 GFLOPS**. Vou usar **5 GFLOPS em 1 núcleo**. É uma estimativa minha; meça no seu celular.

### 3.2 Custo por segundo de fala → RTF no celular (5 GFLOPS)
Para redes que trabalham por quadro, o custo ≈ 2 × parâmetros × quadros por segundo. Quadros = 22050 ÷ 256 ≈ **86 por segundo**.

| Modelo | GFLOP por s de áudio | RTF no celular |
|---|---|---|
| EfficientSpeech tiny | 0,015 | 0,003 |
| Rede acústica de 1 M | 2 × 1M × 86 = 0,17 | 0,034 |
| Rede acústica de 4 M | 0,69 | 0,14 |
| Vocoder iSTFT de 1 M | 0,17 | 0,034 |
| Vocos 13,5 M | 2,3 | 0,47 |
| LPCNet | 2,8 | 0,56 (e sequencial) |
| HiFi-GAN V2 (~1/16 da V1, estimativa) | 3,5 | 0,70 |
| HiFi-GAN V1 | 56 | **11** (impossível) |
| Piper medium | RPi4 0,81 ÷ 1,3 (celular ~1,3× mais rápido no WASM; estimativa) | **≈0,6** |

**Plano "VAMIA-Voz"**: acústica de 1 M + vocoder de 1 M → RTF ≈ 0,034 + 0,034 = **0,07**. Isso é **~14× mais rápido que o tempo real**, com sobra para o resto da VAMIA.

### 3.3 Tamanho do arquivo
- Piper medium: 63 MB ÷ 4 bytes = **15,75 M parâmetros** (com int8, cairia para ~16 MB).
- Plano VAMIA-Voz com 2 M parâmetros: 8 MB em fp32, **4 MB em fp16**, **2 MB em int8**. Baixa rápido e cabe no cache do PWA.
- Kokoro 82 M: 82 MB mesmo em int8. Grande demais, e não é seu.

### 3.4 Voz de difones (sem treino)
- O português tem ~38 sons (contando vogais nasais e silêncio). Pares possíveis: 38 × 38 = **1.444**. Os que aparecem de verdade são ~70%, ou seja, **~1.000 difones**.
- Gravação: 1.000 palavras-suporte × ~4 s = **~67 min** de leitura (faça em 2–3 sessões).
- Espaço: 1.000 × 0,25 s × 16.000 amostras × 2 bytes = **8 MB**. Com μ-law ficam 4 MB; com ADPCM, **2 MB**.
- Processamento: só copiar e emendar (PSOLA para mudar o tom). Quase zero GFLOPs.

### 3.5 Treinar a rede própria em CPU (rede acústica de 1 M)
- Ida + volta ≈ 3 × ida = 3 × 0,17 = 0,52 GFLOP por segundo de áudio, por época.
- Com 10 h (36.000 s): 18,6 TFLOP por época.
- Com uma CPU de PC rendendo 50–150 GFLOPS: **2–6 min por época**. 500 épocas = **17–52 h**.
- O vocoder custa mais, porque o treino com "discriminador" (GAN) pesa 5–10× mais. Conte **1–2 semanas** de CPU, ou use primeiro só a perda espectral (sem GAN). O som fica um pouco "zumbido", e depois dá para fazer um ajuste curto com GAN.
- Para comparar: o EfficientSpeech tiny levou ~17 h numa GPU A100.

### 3.6 Tempo de resposta (do fim da sua fala até ouvir a VAMIA)
| Etapa | Hoje (estimativa) | Com melhorias |
|---|---|---|
| Quadro do VAD | 32 ms | 32 ms |
| Esperar silêncio para saber que você acabou | **500 ms** | **250 ms** (fim de turno esperto) |
| Reconhecimento final (CTC em streaming) | 60 ms | 60 ms |
| Cérebro / skills | 30 ms | 30 ms |
| Primeiro pedaço de voz | 40 ms (plano) / 310 ms (Piper) | 40 ms |
| Saída de som (alto-falante do celular) | 60 ms | 60 ms |
| **Total** | **~720 ms** | **~470 ms** |
| Com fone Bluetooth AAC | ~890 ms | ~640 ms |

A meta humana é ~200 ms, e só dá para chegar perto com truques (seção 4). O maior vilão é **esperar o silêncio**, não a voz.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis, R$0)
1. **Truques de tempo (o maior ganho, ~1 fim de semana).**
   - Comece a falar assim que a **primeira frase** estiver pronta. Não espere o texto inteiro.
   - Deixe "sons de espera" já guardados ("hmm…", "certo,", "um instante, senhor"). Toque um em até **150 ms** quando a resposta for demorar.
   - Ganho: a resposta *parece* chegar em ~200–300 ms, mesmo com a resposta real em 700 ms.
2. **Interromper a VAMIA (barge-in).**
   - Deixe o microfone ligado enquanto ela fala, com `echoCancellation: true` no getUserMedia (o Chrome tem cancelador de eco).
   - Se o VAD ouvir sua voz por mais de ~250 ms, abaixe o volume dela em 50 ms e pare.
   - Exceção: o aviso de SOS não para por qualquer barulho. Só para com o botão.
   - Ganho: conversa muito mais natural.
3. **Fim de turno esperto (simples).** Não use um tempo fixo de 500 ms. Use regras:
   - Frase que o reconhecedor já entendeu como comando completo ("que horas são") → responda depois de **200–250 ms** de silêncio.
   - Frase que termina em "e", "mas", "tipo", "é…" → espere **800 ms**.
   - Ganho: ~250 ms a menos, sem cortar você no meio.
4. **Voz de difones própria (1–2 semanas de trabalho, zero treino).**
   - Grave ~1.000 palavras-suporte (~67 min, celular num quarto quieto com cobertores).
   - Marque os pedaços (dá para usar o seu reconhecedor CTC para achar as fronteiras).
   - Emende com PSOLA. Resultado: **2–4 MB**, instantâneo, 100% seu.
   - A voz é sua, ou de um voluntário que **assinou** que aceita. Para soar "mais JARVIS", baixe um pouco o tom (−2 semitons) e fale devagar e calmo na gravação.
   - Ganho: sai do robótico para uma voz humana, clara e sempre igual.
5. **Emoção por parâmetros (regras, 1 dia).** Cada "humor" muda tom, variação do tom, velocidade e força. É o método clássico (Murray & Arnott, 1993). Começo sugerido (ajuste de ouvido):
   - neutro: normal;
   - alegre: tom +10%, variação +30%, velocidade +8%;
   - sério/alerta (SOS): tom −5%, variação −20%, velocidade −5%, força +;
   - pergunta: no português do Brasil o tom costuma subir na última sílaba forte.
   - Ganho: a VAMIA parece "sentir" sem nenhuma rede nova.
6. **Personalidade no texto, não no som.** O JARVIS é educado, curto, seco e às vezes irônico.
   - Escreva 3–5 jeitos de dizer cada resposta e sorteie (evita repetir).
   - Chame por um tratamento fixo e dê confirmações curtas ("Feito.", "Pronto, senhor.").
   - Ganho: muito alto, custo quase zero.
7. **"Uhum" na hora certa (backchannel).** Só quando você fala por muito tempo (ditando uma nota longa): um "uhum" baixinho numa pausa de 300–600 ms depois de uma frase completa. Um modelo VAP completo fica para depois.

### DEPOIS (barato, ou só tempo de CPU)
8. **Rede de voz própria "VAMIA-Voz" (~2 M parâmetros).** Passo a passo:
   1. Fonemas: transforme o texto em sons com regras (o português é bem regular; você já tem skills de regras).
   2. Alinhamento: use o seu CTC para saber quanto dura cada som.
   3. Rede acústica pequena, no estilo FastSpeech2/EfficientSpeech (~1 M), que prevê **duração, tom e força** de cada som. Isso dá controle de emoção de graça.
   4. Vocoder tipo iSTFT/Vocos pequeno (~1 M).
   5. Treine primeiro com MLS/CML-TTS (vários falantes, CC BY) para a rede aprender português. Depois ajuste com **a sua voz** (1–3 h gravadas).
   6. Exporte para ONNX em int8 (~2 MB) e rode no PWA com WASM. Use o WebGPU só se existir.
   - Custo: R$0, mais 2 dias a 2 semanas de CPU. RTF estimado ~0,07 no celular.
   - Ganho: voz bem mais suave que a de difones, com emoção.
9. **Detector de fim de turno treinado.** Uma rede minúscula que olha o tom e a energia da sua voz (frase descendo = acabou). Treine com as suas próprias conversas com a VAMIA, gravadas **só com seu consentimento** e guardadas no celular.
10. **Fone com LE Audio (LC3)** quando você trocar de fone: ~30 ms em vez de ~200 ms. Só funciona se o celular suportar LE Audio. (Não pesquisei preço aqui; veja a pesquisa de hardware.)
11. **Wrapper Android (TWA/Capacitor)** para ouvir com a tela apagada, por um serviço em primeiro plano, ainda 100% local. Isso muda a regra "só PWA", então decida você. Lembre que microfone sempre ligado gasta bateria.

### NÃO VALE A PENA (agora)
- **Piper/VITS de 16 M feito do zero:** o celular aguenta (RTF ~0,6), mas o treino do zero em CPU leva semanas a meses. O pessoal do Piper relata **6 semanas numa RTX 3080** para 10 mil épocas. E o ganho sobre o plano de 2 M é pequeno numa tela de óculos.
- **LPCNet no navegador:** gera o som amostra por amostra, então fica lento e instável no WASM.
- **Full-duplex "de verdade":** veja a seção 5.

## 5) O que é ficção ou caro demais, e por quê
- **"Voz igual à do JARVIS do filme."** Clonar o ator ou o dublador brasileiro é **proibido**. A Constituição (art. 5º, XXVIII, "a") protege a "reprodução da imagem e voz humanas". Além disso, é antiético. O certo é uma voz **inspirada no estilo** (calma, grave, educada), feita com uma voz que deu consentimento.
- **Identificar quem está falando, ou gravar escondido.** A voz usada para identificar alguém é **dado biométrico, e dado sensível pela LGPD (art. 5º, II e art. 11)**. A VAMIA só deve ouvir quando você chama ou quando a tela está ligada. Não deve guardar áudio de outras pessoas, e nunca deve gravar escondido.
- **Ouvir e falar ao mesmo tempo como gente (Moshi).** Usa um modelo de bilhões de parâmetros, numa GPU de servidor, para chegar a ~200 ms. No celular, sem servidor e feito do zero, isso é **impossível hoje**. O que dá: barge-in + "uhum" + sons de espera, que imitam 80% da sensação.
- **Responder em 0 ms.** As pessoas conseguem porque **adivinham** o fim da frase do outro. Uma IA pequena só pode adivinhar em comandos curtos e conhecidos. Para o resto, ~400–500 ms é o limite realista.
- **Kokoro/StyleTTS (82 M) no celular médio:** até roda no navegador, mas é grande (80–330 MB), lento sem WebGPU e não é seu (quebra a regra "feito do zero").
- **Emoção "real" aprendida:** precisa de horas de voz atuada com cada emoção. Os conjuntos em português são pequenos (emoUERJ tem 377 áudios) e têm licença a conferir. Por enquanto, use as regras da seção 4.

### Ranking final
| # | O que | Custo | Ganho esperado |
|---|---|---|---|
| 1 | Falar a 1ª frase logo + sons de espera | R$0, 1–2 dias | resposta *parece* ~2–3× mais rápida |
| 2 | Barge-in com cancelador de eco | R$0, 1–2 dias | conversa natural, dá para cortar |
| 3 | Fim de turno por regras | R$0, 1 dia | −250 ms em comandos |
| 4 | Personalidade no texto + variações | R$0 | "cara de JARVIS" |
| 5 | Voz de difones com sua voz | R$0, 1–2 semanas | voz humana, 2–4 MB, instantânea |
| 6 | Emoção por parâmetros | R$0, 1 dia | voz alegre / séria / alerta |
| 7 | VAMIA-Voz 2 M (rede própria) | R$0 + dias de CPU | voz suave, RTF ~0,07 |
| 8 | Fim de turno treinado + "uhum" esperto | R$0 + tempo | mais perto dos 200 ms humanos |
| 9 | Fone LE Audio / wrapper Android | depende | −170 ms de fone / ouvir com tela apagada |

## 6) Fontes (URLs)
- Piper (vozes e treino): https://github.com/rhasspy/piper , https://github.com/rhasspy/piper/blob/master/TRAINING.md , https://github.com/rhasspy/piper/discussions/308
- RTF do Piper no Raspberry Pi 4 (sherpa-onnx): https://deepwiki.com/k2-fsa/sherpa/3.2-tts-models
- LPCNet: https://arxiv.org/abs/1810.11846 , https://jmvalin.ca/demo/lpcnet/ , https://arxiv.org/abs/2202.11169
- EfficientSpeech: https://arxiv.org/abs/2305.13905 , https://github.com/roatienza/efficientspeech
- LightSpeech: https://arxiv.org/abs/2102.04040
- Matcha-TTS (tabela com VITS 36,3 M e FS2 41,2 M): https://arxiv.org/abs/2309.03199
- HiFi-GAN: https://arxiv.org/abs/2010.05646 ; custo de vocoders (MACs por segundo): https://arxiv.org/abs/2506.03554
- Vocos: https://arxiv.org/abs/2306.00814 ; comparação independente (FreeV): https://arxiv.org/abs/2406.08196
- Kokoro: https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX ; Kitten TTS: https://github.com/KittenML/KittenTTS
- TTS-Portuguese Corpus (CC BY 4.0): https://github.com/Edresson/TTS-Portuguese-Corpus , https://arxiv.org/abs/2005.05144
- MLS (CC BY 4.0): https://www.openslr.org/94/ , https://arxiv.org/abs/2012.03411
- CML-TTS (CC BY 4.0): https://openslr.org/146/ , https://arxiv.org/abs/2306.10097
- MBROLA br (non-free): https://tracker.debian.org/pkg/mbrola-br4
- emoUERJ: https://zenodo.org/records/5427549 ; EMOVOX-BR: https://www.scielo.br/j/codas/a/NLPS5yZRmXVfGxhsC4JRKds/?lang=en
- Turnos na conversa (Stivers 2009): https://pubmed.ncbi.nlm.nih.gov/19553212/ , https://languagelog.ldc.upenn.edu/nll/?p=7997
- Moshi: https://arxiv.org/abs/2410.00037
- Full-Duplex-Bench: https://arxiv.org/abs/2503.04721 ; v1.5: https://arxiv.org/abs/2507.23159
- Backchannel com VAP: https://arxiv.org/abs/2410.15929
- Atraso e sons de espera: https://arxiv.org/html/2507.22352v1 ; robô 1,35 s: https://arxiv.org/pdf/2503.15496
- Silero VAD: https://github.com/snakers4/silero-vad
- Fim de turno (LiveKit): https://docs.livekit.io/agents/build/turns/turn-detector/ ; medição independente: https://arxiv.org/pdf/2611.19118
- WebGPU: https://web.dev/blog/webgpu-supported-major-browsers ; Pixel 8 Pro WASM × WebGPU: https://huggingface.co/spaces/Xenova/webgpu-embedding-benchmark/discussions/31
- GitHub Pages e threads: https://github.com/orgs/community/discussions/13309 , https://github.com/gzuidhof/coi-serviceworker
- Microfone do PWA com a tela apagada: https://lists.w3.org/Archives/Public/public-webrtc-logs/2020Mar/0129.html
- Atraso do Bluetooth: https://gist.github.com/mrintrepide/45d9ed7d853b0a104597bf4d18675a96 , https://www.soundonsound.com/sound-advice/le-audio-evolution-bluetooth
- LGPD (Lei 13.709): https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709.htm ; ANPD sobre biometria: https://www.gov.br/participamaisbrasil/ts-dados-biometricos
- Constituição, art. 5º, XXVIII: https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm
- Emoção por regras: Murray, I. & Arnott, J. (1993), "Toward the simulation of emotion in synthetic speech", J. Acoust. Soc. Am. 93(2), DOI 10.1121/1.405558

**Observações honestas:** alguns sites (arxiv.org, huggingface.co) estavam bloqueados para leitura direta nesta sessão. Os números deles vieram de resumos de busca. A velocidade do celular (5 GFLOPS) e o custo da HiFi-GAN V2 são estimativas minhas. A melhor prova é medir no seu próprio celular.
