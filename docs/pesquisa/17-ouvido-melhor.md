# 17 — Um ouvido melhor para a VAMIA (reconhecimento de fala próprio)

> Pesquisa feita em dezembro de 2026. Status: COMPLETA.
> Ponto de partida: rede CTC própria (~3,5 milhões de conexões), 64 log-mel, 12 blocos residuais d=256 com SE, 28 letras, busca em feixe + trie de palavras + modelo de palavras. Erro de letras (CER): ~18% em frases lidas, ~29% em palavras soltas de pessoas novas.

## 1) Resumo em 5 linhas

1. O ouvido da VAMIA não está ruim para o tamanho dele: 18% de erro de letras equivale a mais ou menos 45–55% de erro de palavras, parecido com um QuartzNet treinado com 26 h de português (49% de palavras, 18,6% de letras).
2. O maior ganho barato é **mais dados e mais variados**: Common Voice pt (CC0, ~181 h validadas, 3.800 vozes) + ruído e eco artificiais (MUSAN e RIRs, licenças livres) + velocidade aleatória. Isso ataca justamente o "29% em vozes novas".
3. Para comandos, o ganho gigante vem do **decodificador**: limitar a busca às frases de comando e "puxar" palavras importantes (biasing). Erro em comandos pode cair pela metade sem treinar nada.
4. Trocar a arquitetura (Conformer/Squeezeformer/FastConformer) ajuda, mas só depois dos dados; em CPU é caro testar.
5. Palavra de ativação "VAMIA" só vale com uma rede minúscula separada + confirmação; o botão esquerdo dos óculos já resolve melhor. int8 deixa o modelo 4× menor quase sem perda.

## 2) O que existe de verdade (com números)

### 2.1 Quanto erram modelos pequenos (referências)

| Modelo | Tamanho | Dados | Erro de palavras (WER) | Fonte |
|---|---|---|---|---|
| QuartzNet 5x5 (CTC, convolução separável) | 6,7 M | LibriSpeech 960 h (inglês) | 5,4% (dev-clean) / 15,7% (dev-other), sem LM | QuartzNet |
| QuartzNet 15x5 | 19 M | 960 h | 3,9% / 11,3% sem LM; 3,0% / 8,1% com 6-grama | NVIDIA |
| Citrinet-256 (CTC, 256 subpalavras) | 9,8 M | 960 h | 3,78% / 9,6% sem LM; 3,65% / 8,06% com 6-grama; 2,75% / 6,87% com LM neural | Citrinet |
| Squeezeformer-XS (CTC) | 9,0 M | 960 h | 3,74% / 9,09% (Conformer-CTC-S: 4,06% / 10,58%) | Squeezeformer |
| Conformer-S (transdutor, não CTC) | 10,3 M | 960 h | 2,7% / 6,3%; com LM 2,1% / 5,0% | Conformer |
| QuartzNet 15x5 em **português** | 19 M | 26 h Common Voice | **49,2% palavras / 18,6% letras** | dominguesm (HF) |
| Vosk small pt 0.3 (modelo pronto, só comparação) | 31 MB | ? | 32,6% (Common Voice), 68,9% (CORAA, fala espontânea) | alphacephei |
| wav2vec2 XLSR (gigante, pré-treinado) | 300 M | 290 h CORAA | 20,1% palavras / 6,3% letras (CV) | CORAA |

Lição: o inglês tem 960 h de áudio limpo; o português livre tem bem menos. **Quantidade e variedade de dados explicam a maior parte da diferença**, não só a arquitetura. Um trabalho com QuartzNet em português mostrou 19,45% de erro treinando do zero contra 5,13% partindo de um modelo pré-treinado (RECPAD22) — de novo, o que pesa é quanto áudio o modelo já ouviu. (A VAMIA não usa modelo pronto, então a saída é juntar mais áudio livre.)

### 2.2 Aumento de dados (data augmentation)

- **SpecAugment** (apaga faixas de frequência e pedaços de tempo do espectrograma): foi o que levou o LAS a 2,8% / 6,8% sem LM no LibriSpeech. Política "LB": 1 máscara de frequência de até F=27 (de 80 bandas) e 1 de tempo até T=100 quadros; "LD" usa 2 de cada. Versão adaptativa: número de máscaras de tempo cresce com a duração, até 20.
- **Velocidade 0,9 / 1,0 / 1,1** (Ko et al. 2015): ganho médio de 4,3% relativo em 4 tarefas (de 0,3% a 6,7%). Também imita vozes mais graves e mais agudas.
- **Eco e ruído artificial** (Ko et al. 2017): RIRs simuladas funcionam quase tão bem quanto reais; ganhos grandes em microfone distante. Pacotes livres:
  - **MUSAN** (OpenSLR 17): ~109 h (60 h fala, 42 h música, 6 h ruído), CC BY 4.0 (alguns arquivos têm licença própria; ver o LICENSE de cada pasta).
  - **RIRS_NOISES** (OpenSLR 28) e **OpenSLR 26**: respostas de sala simuladas e reais, Apache 2.0.

### 2.3 Dados de português livres (e licenças para repositório público)

| Conjunto | Horas | Licença | Pode usar para treinar e publicar o modelo? |
|---|---|---|---|
| Common Voice 23 pt | 230 h (181 h validadas), 3.801 vozes | CC0 | **Sim.** Mas os termos do Mozilla Data Collective proíbem re-hospedar o áudio e tentar identificar falantes: não subir os áudios no GitHub. |
| MLS português (LibriVox) | ~160–170 h (a confirmar no README oficial) | CC BY 4.0 | Sim, citando a fonte. (Já usa.) |
| FLEURS pt_br | ~10 h de treino | CC BY 4.0 | Sim. (Já usa.) |
| MSWC pt (palavras de 1 s) | 58 h | CC BY 4.0 | Sim. (Já usa.) Ótimo para palavras soltas. |
| CORAA ASR | 290 h, fala espontânea brasileira | CC BY-NC-ND 4.0 | **Arriscado.** "ND" proíbe obras derivadas; publicar pesos treinados nele é zona cinzenta. Usar só como **teste** local, sem publicar. |
| Spotify Podcasts | — | uso acadêmico, acesso encerrado em dez/2023 | **Não.** |
| Granary / YODAS (YouTube) | grande, sem número só de pt | licenças mistas; rótulos feitos pelo Whisper | Não recomendado: rótulos vêm de modelo pronto (quebra a regra da VAMIA) e licença confusa. |
| LibriVox pt (domínio público) além do MLS | dezenas de horas novas desde 2020 | domínio público | Sim, mas precisa alinhar texto e áudio (dá para fazer com o próprio modelo da VAMIA). |

Texto para o modelo de linguagem: frases do Common Voice (CC0), livros de domínio público (Domínio Público, Projeto Gutenberg), e frases de comando escritas por você. Wikipedia é CC BY-SA (o modelo de palavras derivado talvez precise sair com a mesma licença). Corpus Carolina tem licenças por texto, parte não comercial: só se filtrar.

### 2.4 Letras ou subpalavras (BPE)?

- Com pouco dado, letras são uma base forte; subpalavras grandes pioram (WSJ). Com mais dado, subpalavras pequenas ganham (bengali: 66,4% → 63,8%; turco e georgiano também). BPE-dropout tira a dor de escolher o tamanho.
- O ganho real do BPE para a VAMIA é **velocidade**: com ~128 subpalavras dá para usar passo 8 em vez de 3 (o FastConformer fez isso e ficou 2,8× mais rápido sem perder precisão). Português escrito é quase fonético, então letras continuam boas.

### 2.5 Modelo de linguagem (LM) no decodificador

- n-grama em CTC: 6–9% de melhora relativa (NGPU-LM); em modelos fracos o ganho é maior (QuartzNet 15x5: 11,3% → 8,1% no teste difícil, ~28%).
- LM neural por cima do n-grama: mais ~15% (Citrinet: 8,06% → 6,87%). No celular, usar só para reordenar as 5–10 melhores frases.
- **Biasing / reforço de palavras**: árvore (trie) de palavras-chave com bônus na busca. Trabalhos da AWS mostram +60% de acerto (F1) em palavras raras; o CTC-WS da NVIDIA detecta termos direto da saída CTC. Cuidado: lista grande demais gera falsos positivos.

### 2.6 Adaptação ao dono

- LHUC (pequenos ganhos por camada para cada pessoa): 5–23% menos erro relativo.
- Microsoft: 3–5 min da voz da pessoa → 21% menos erro; com áudio sintético extra, 38%.
- SUTA (adaptação na hora, sem rótulo, minimizando a "dúvida" da rede): funciona em qualquer modelo CTC, ganhos modestos e custa processamento.

### 2.7 Palavra de ativação e int8

- Detectores minúsculos (DS-CNN): 94,1% de acerto com 39 mil conexões, 95,4% com 498 mil (Speech Commands). "Hey Snips" foi gravado por 2.200 pessoas — palavra de ativação boa exige muitas vozes.
- int8: Conformer pequeno sem perda com int8 em pesos e ativações (treino ciente de quantização); USM-Lite: int8 pós-treino mantém o erro. 4 bits já começa a doer em modelos pequenos.
- No navegador: WebAssembly com SIMD faz int8 rápido. Threads precisam de "cross-origin isolation", que o GitHub Pages não dá; o arquivo `coi-serviceworker.js` resolve (recarrega a página uma vez).

## 3) Cálculos

**3.1 Letras → palavras.** Nos modelos de português achados, WER ÷ CER fica entre 2,2 e 3,2 (20,08/6,34 = 3,2; 49,17/18,59 = 2,6; 24,18/11,02 = 2,2). Então 18% de letras ≈ 18 × 2,6 ≈ **47% de palavras** (faixa 40–57%). Palavras soltas com 29% de letras: quase metade das palavras sai com algum erro. Isso explica por que "entender pedidos reformulados" sofre: o texto já chega torto.

**3.2 Custo no celular.** Com passo 3, a rede vê 100/3 ≈ 33 quadros por segundo. Cada conexão é usada uma vez por quadro: 3,5 M × 33 ≈ **117 milhões de multiplicações por segundo de fala**. Um celular médio faz alguns bilhões por segundo em WebAssembly → o ouvido usa uns 2–10% de um núcleo. Sobra espaço para um modelo 2–3× maior.

**3.3 Tamanho.** 3,5 M conexões × 4 bytes = 14 MB (float32); em int8 = **3,5 MB**. Download e memória 4× menores.

**3.4 Tempo de treino em CPU.** Treino ≈ 3× a ida (ida + volta), 2 operações por multiplicação: 117 M × 2 × 3 ≈ 0,7 bilhão de operações por segundo de áudio. Com ~420 h (dados atuais + Common Voice) = 1,5 milhão de s → ~1,06 × 10¹⁵ operações por época. Uma CPU doméstica rende ~50 bilhões/s na prática → **~6 h por época**. Por isso: velocidade e ruído aplicados **na hora, sorteados** (não copiar o conjunto 3 vezes, que triplicaria para 18 h por época), e testar ideias primeiro com 50 h.

**3.5 Passo da rede × letras.** Português falado tem ~14 letras/s (com espaços). Passo 3: 33 ÷ 14 ≈ 2,4 quadros por letra (folga boa; CTC precisa de quadro extra em "rr", "ss"). Passo 4: 1,8 (apertado). Passo 8 só com subpalavras (~6 por segundo): 12,5 ÷ 6 ≈ 2,1. Conclusão: **não aumente o passo sem BPE**.

**3.6 Palavra de ativação.** Decidindo a cada 0,1 s, são 36.000 decisões por hora. Para ter no máximo 1 alarme falso por hora, cada decisão precisa errar menos de 1/36.000 ≈ 0,003%. Uma rede minúscula não chega lá sozinha → precisa suavizar várias janelas + confirmar com o reconhecedor grande. E microfone ligado o tempo todo gasta bateria do celular. O botão do óculos dá zero alarmes falsos de graça.

**3.7 Gravação da sua voz.** 30 min = 1.800 s ≈ 400 frases de 4,5 s. Dá uma tarde de leitura.

**3.8 Somando os ganhos** (ganhos relativos se multiplicam, não somam). Cenário conservador: dados+CV 15%, ruído/eco/velocidade 8%, SpecAugment ajustado 10%, LM melhor 10%, adaptação 5% → 1 − (0,85×0,92×0,90×0,90×0,95) ≈ **40% menos erro**: 18% → ~11% em frases, 29% → ~17% em palavras soltas. Otimista (25/12/15/15/10%): ~57% menos → 18% → ~8%, 29% → ~12%. Comandos com decodificação limitada caem bem mais (ver 4.1). São estimativas a partir dos artigos, não medições; medir sempre num teste fixo.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis)

1. **Decodificação por comandos + reforço de palavras.** Quando a VAMIA espera um comando, a busca em feixe só aceita frases de uma lista (trie de frases), com "coringas" para números e nomes. Fora disso, dar bônus a palavras da agenda/comandos. *Ganho esperado: 30–60% menos erro em comandos; zero custo de treino.* É o maior retorno por hora de trabalho.
2. **Montar um teste fixo e honesto.** 200 frases + 200 palavras, gravadas no celular, pelo app, com 5–10 pessoas da família (com permissão; LGPD: voz é dado pessoal — guardar local, não publicar, apagar se pedirem). Sem isso, não dá para saber o que melhorou.
3. **Common Voice pt no treino** (CC0, 181 h, 3.800 vozes). Atenção: tem português de Portugal misturado; usar o campo de sotaque para dar mais peso ao Brasil. *Ganho: 10–25% relativo, mais forte em vozes novas.*
4. **Ruído, eco e velocidade sorteados na hora.** Para cada frase: velocidade 0,9–1,1 (50% das vezes); eco com RIR do OpenSLR 26/28 (30%); ruído do MUSAN com SNR 5–20 dB (40%); ganho de volume ±6 dB; às vezes filtro "de telefone" (300–3.400 Hz). *Ganho: 5–15% em casa, 20%+ em lugar barulhento.*
5. **SpecAugment do tamanho certo para modelo pequeno.** Com 64 bandas: 2 máscaras de frequência de até ~15 bandas; máscaras de tempo proporcionais: até 5% da duração cada, quantidade = duração/1 s (mín. 1, máx. 10). Palavra solta de 0,6 s não pode levar máscara de 1 s (T=100 apaga a palavra inteira). Modelo pequeno subaprende com máscara forte: se o erro de treino ficar alto, diminuir. *Ganho: 5–15%.*
6. **Melhorar o modelo de palavras** com frases do Common Voice (CC0) + livros de domínio público + 2.000 frases de comando escritas por você. Ajustar peso do LM e bônus de palavra num conjunto de validação. *Ganho: 5–15%.*
7. **int8 no app** (pesos em Int8Array, escala por canal). Medir: se piorar mais de 0,3 ponto, fazer poucas épocas finais com quantização simulada. *Ganho: 4× menor, ~2× mais rápido, sem perda notável.*

### DEPOIS (melhorias baratas)

8. **Perfil do dono (adaptação).** Gravar 30 min (400 frases) e afinar só os parâmetros das camadas de normalização + escalas SE (estilo LHUC), guardando um "perfil" de poucos KB no celular. *Ganho: 15–25% para a sua voz.* Bônus: normalização média/variância por usuário (média móvel das últimas falas), quase grátis.
9. **Autotreino com áudio sem texto (pseudo-rótulos próprios).** A própria VAMIA transcreve áudio livre (LibriVox pt de domínio público, Common Voice não validado), fica só com as falas de alta confiança, e treina de novo. Na literatura, com 100 h rotuladas, isso cortou 37–55% do erro (com muito áudio extra). Com o próprio modelo como professor, a regra "IA própria" continua valendo. *Ganho: 10–20% realista.*
10. **Arquitetura melhor no mesmo tamanho.** Ordem de teste: (a) trocar convs comuns por separáveis em profundidade e usar a economia para mais blocos/canais (QuartzNet/Citrinet); (b) adicionar 2–4 camadas de atenção leves no meio (estilo Squeezeformer, que bateu o Conformer-CTC-S: 9,09% vs 10,58%); (c) BPE ~128 + passo 8 (FastConformer) só se precisar de velocidade. *Ganho: 10–20%, mas cada teste custa dias de CPU.*
11. **LM neural pequeno** (LSTM de letras ou palavras, ~1–3 M) para reordenar as 8 melhores frases. *Ganho: ~10–15% extra.*
12. **Destilação:** treinar uma vez um "professor" maior (15–30 M) devagar e ensinar o modelo pequeno com as probabilidades dele. *Ganho: 5–15%.*
13. **Palavra de ativação "VAMIA" (opcional).** Rede DS-CNN de ~40–100 mil conexões, treinada com: você e família dizendo "VAMIA" (200+ vezes, vozes e lugares variados), voz sintética espeak, e MUITO negativo (Common Voice, MUSAN, TV). Confirmar com o reconhecedor grande antes de agir. Ligar só quando o usuário quiser (bateria). Nunca gravar em segredo: mostrar no HUD quando o microfone está aberto.

## 5) O que é ficção ou caro demais, e por quê

- **"Ouvir como o J.A.R.V.I.S., perfeito, em qualquer barulho, com 3,5 M conexões":** ficção. Até o wav2vec2 de 300 M erra ~20% das palavras em português do Common Voice. Meta realista: ~8–12% de letras em frases e comandos quase perfeitos com decodificação limitada.
- **Usar Whisper/Granary/YODAS para gerar rótulos:** funciona, mas quebra a regra "IA própria" (o professor seria um modelo pronto). Decisão do dono; por padrão, não.
- **CORAA no modelo publicado:** licença NC-ND; só como teste local.
- **Treinar Conformer/Zipformer de 20–100 M em CPU:** semanas por experimento. Não vale agora.
- **Passo 8 com letras:** CTC quebra (falta quadro para letras). Só com BPE.
- **Microfone no óculos com ESP32-C6 mandando áudio por BLE:** BLE estreito para 16 kHz de qualidade e o C6 não tem microfone; o celular escuta melhor. Ficar com o microfone do celular (ou fone Bluetooth).
- **Reconhecer quem está falando perto / gravar outras pessoas sem saber:** proibido pelos limites do projeto e pela LGPD. A adaptação de voz aqui é só do próprio dono, com consentimento, guardada no aparelho.
- **4 bits:** em modelo pequeno já perde precisão; int8 basta.

## 6) Fontes (URLs)

- SpecAugment (Park et al. 2019): https://arxiv.org/abs/1904.08779
- SpecAugment em grande escala / máscaras adaptativas: https://arxiv.org/abs/1912.05533
- Velocidade 0,9/1,0/1,1 (Ko et al. 2015): https://www.isca-archive.org/interspeech_2015/ko15_interspeech.html
- Eco simulado (Ko et al. 2017): https://www.danielpovey.com/files/2017_icassp_reverberation.pdf
- MUSAN: https://openslr.org/17 e https://arxiv.org/abs/1510.08484
- RIRS_NOISES: https://openslr.org/28 ; RIRs simuladas: https://www.openslr.org/26/
- QuartzNet: https://arxiv.org/abs/1910.10261 ; blog NVIDIA: https://developer.nvidia.com/blog/develop-smaller-speech-recognition-models-with-nvidias-nemo-framework
- Citrinet: https://arxiv.org/abs/2104.01721 ; https://huggingface.co/nvidia/stt_en_citrinet_256_ls
- Conformer: https://arxiv.org/abs/2005.08100
- Squeezeformer: https://arxiv.org/abs/2206.00888
- Zipformer: https://arxiv.org/abs/2310.11230
- Fast Conformer: https://arxiv.org/abs/2305.05084
- QuartzNet português 26 h: https://huggingface.co/dominguesm/stt_pt_quartznet15x5_ctc_small
- QuartzNet PT, transferência vs do zero: https://dspace.uevora.pt/rdpc/bitstream/10174/34466/1/RECPAD22_Speech2Text.pdf
- Vosk modelos (comparação): https://alphacephei.com/vosk/models
- CORAA: https://arxiv.org/abs/2110.15731
- Common Voice 23 pt: https://dev.datacollective.mozillafoundation.org/datasets/cmflnn483xz7xpuiogors5llv ; https://github.com/common-voice/cv-dataset
- MLS: https://www.openslr.org/94 ; https://arxiv.org/abs/2012.03411
- FLEURS: https://arxiv.org/abs/2205.12446
- MSWC: https://mlcommons.org/ ; https://huggingface.co/datasets/MLCommons/ml_spoken_words
- Granary: https://arxiv.org/abs/2505.13404
- Spotify Podcasts: https://podcastsdataset.github.io
- Corpus Carolina: https://sites.usp.br/corpuscarolina
- BPE-dropout / subpalavras em pouco dado: https://arxiv.org/abs/2103.07186 ; https://arxiv.org/abs/1712.06855
- NGPU-LM (n-grama em CTC): https://arxiv.org/abs/2505.22857
- CTC-WS (reforço de palavras): https://arxiv.org/abs/2210.09510 ; NeMo word boosting: https://docs.nvidia.com/nemo/speech/latest/asr/asr_customization/word_boosting.html
- LHUC: https://www.cstr.ed.ac.uk/downloads/publications/2014/ps-slt14.pdf
- Adaptação rápida (Microsoft 2021): https://www.microsoft.com/en-us/research/uploads/prod/2021/08/Rapid-Speaker-Adaptation-for-Conformer-Transducer-Attention-and-Bias-are-All-You-Need_INTERSPEECH_2021-Final-submission.pdf
- SUTA: https://arxiv.org/abs/2203.14222
- Pseudo-rótulos: https://arxiv.org/abs/2010.11524 ; https://arxiv.org/abs/2211.06007
- Palavra-chave DS-CNN: https://arxiv.org/abs/1711.07128 ; Hey Snips: https://arxiv.org/abs/1811.07684
- int8: https://arxiv.org/abs/2203.15952 ; https://arxiv.org/abs/2312.08553
- coi-serviceworker (threads no GitHub Pages): https://github.com/gzuidhof/coi-serviceworker ; https://web.dev/articles/cross-origin-isolation-guide

> Observação: algumas páginas (arxiv, huggingface) estavam bloqueadas para leitura direta nesta sessão; os números vieram dos resumos de busca desses artigos e foram cruzados entre fontes quando possível. Números marcados "a confirmar" devem ser checados no README oficial.
