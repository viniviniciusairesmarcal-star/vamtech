# 16 — Como deixar a VAMIA (IA própria) o mais inteligente possível com pouco computador

> Pesquisa feita em dezembro de 2026. Máquina de treino: 4 núcleos, sem placa de vídeo, 15 GB de RAM. Celular: navegador (WASM/WebGPU).
> Regra do dono respeitada: nada de modelo pronto (ChatGPT, Gemini, Ollama etc.) dentro da VAMIA. Tudo treinado do zero.

## 1) Resumo em 5 linhas

1. Em 6 horas de CPU dá para treinar um modelo de linguagem de **~3 a 6 milhões de parâmetros** com **~60 a 120 milhões de tokens**. Ele escreve frases simples, mas **não sabe fatos** e inventa coisas.
2. Por isso, a "inteligência" da VAMIA não deve morar num modelo grande que gera texto. Deve vir de **quatro peças pequenas juntas**: entender o pedido + buscar o fato + calcular com ferramenta + responder com modelo/frase pronta.
3. A peça de **maior ganho** é um **codificador de frases** treinado por contraste (frases que querem dizer a mesma coisa ficam "perto"). Ele resolve o ponto fraco "não entende pedido dito de outro jeito" e custa menos de 1 hora de treino.
4. Para conhecimento, uma **busca (BM25) em resumos da Wikipédia + fatos do Wikidata (CC0)** cabe em ~10–25 MB no celular e responde fatos melhor que qualquer modelo que você consiga treinar.
5. Para a audição, um **modelo de linguagem de palavras (n-gramas)** feito só contando palavras (minutos, não horas) ajuda o reconhecimento de voz a corrigir erros.

## 2) O que existe de verdade (com números)

**Leis de escala (quanto treinar).**
- *Chinchilla* (DeepMind, 2022): para um orçamento fixo de computação, o melhor é treinar com **~20 tokens por parâmetro**. A conta do custo é **C ≈ 6 × N × D** (N = parâmetros, D = tokens).
- *Beyond Chinchilla* (Sardana e outros, ICML 2024): se o modelo vai ser **usado muitas vezes** (como no celular, todo dia), vale treinar um modelo **menor por mais tempo**. Eles testaram até 10.000 tokens por parâmetro e **não acharam ponto de saturação**. Para a VAMIA isso quer dizer: modelo pequeno e leve no celular, treinado com muitos dados.
- *Dados repetidos* (Muennighoff e outros, 2023): repetir os mesmos dados **até 4 vezes** dá quase o mesmo resultado que dados novos. Depois disso o ganho cai rápido; perto de 40 repetições quase não vale mais nada.

**Modelos minúsculos funcionam se o assunto for estreito.**
- *TinyStories* (Eldan e Li, Microsoft, 2023): modelos com **menos de 10 milhões de parâmetros** (até com 1 só camada) escrevem histórias infantis coerentes em inglês, porque o vocabulário do conjunto de dados é de criança de 3–4 anos. Usaram só as 10 mil palavras-pedaço mais comuns.
- O projeto *llama2.c* (Karpathy) treinou no TinyStories modelos de **260 mil**, **15 milhões** (perda 1,07), **42 milhões** (0,85) e **110 milhões** (0,76) de parâmetros. Lição: modelo maior é melhor, mas mesmo os pequenos falam direito **dentro do assunto**.
- *MobileLLM* (Meta, ICML 2024): em modelos pequenos, **mais camadas finas** é melhor que poucas camadas largas, e **compartilhar a tabela de palavras** (entrada = saída) economiza muitos parâmetros quase sem perda.
- *BabyLM* (desafio acadêmico, 2023–2024): modelos treinados com **só 10 milhões de palavras**. O BabyLlama-2 usou destilação a partir de modelos próprios e superou modelos treinados com 10 vezes mais texto.

**Qualidade dos dados vale mais que quantidade.**
- *phi-1* "Textbooks Are All You Need" (Microsoft, 2023): **1,3 bilhão** de parâmetros, **7 bilhões** de tokens selecionados (texto "de livro didático" + exercícios), ~8 passadas. Chegou a **50,6%** no teste de programação HumanEval, batendo modelos 10 vezes maiores. Lição para nós: texto **limpo, didático e do assunto certo** rende muito mais por hora de CPU.

**Destilação (aluno aprende com professor).**
- Hinton e outros (2015): o aluno aprende copiando as "probabilidades" do professor, não só a resposta certa.
- *Born-Again Networks* (2018): um aluno **do mesmo tamanho** do professor pode ficar **melhor** que ele. Funciona até com professor fraco.
- Aqui, o professor só pode ser **da própria VAMIA** (veja seção 4).

**Busca + base de conhecimento vence modelo maior em fatos.**
- *RETRO* (DeepMind, 2021): com busca numa base de 2 trilhões de tokens, chegou ao nível do GPT-3 com **25 vezes menos parâmetros**.
- *Atlas* (Meta, 2022): com busca, um modelo de 11 bilhões fez **42,4%** em perguntas do Natural Questions com só 64 exemplos, **3 pontos acima** de um modelo de 540 bilhões sem busca.
- A ideia vale em escala pequena: o fato fica guardado num arquivo; o modelo só precisa achar e mostrar.

**Entender frases ditas de outro jeito.**
- *SimCSE* (Princeton, 2021): treina um codificador para que duas versões da mesma frase fiquem perto e frases diferentes fiquem longe. Média de 76,3 (sem rótulo) e 81,6 (com pares rotulados) em testes de semelhança de frases.
- *Inverse Cloze Task* (Lee e outros, 2019): treina buscador sem rótulo, usando "uma frase do texto" → "o resto do parágrafo". Serve para a Wikipédia.

**Ferramentas em vez de "pensar de cabeça".**
- *PAL* (Gao e outros, 2022): o modelo escreve um pequeno programa e o interpretador calcula. Ganhou de um modelo de 540 bilhões em problemas de matemática por **15 pontos**, e por **40 pontos** na versão difícil. Lição: nunca deixe a rede fazer conta; ela só deve escolher a ferramenta e os números.

**Rodar no navegador.**
- *ONNX Runtime Web*: roda modelos (inclusive os seus) em WASM com SIMD, várias threads e quantização int8. WebGPU ainda está marcado como "experimental".
- WebGPU está ligado no Chrome para Android desde a **versão 121**, em Android 12+ com GPU Qualcomm ou ARM.
- Atenção: várias threads em WASM precisam de "isolamento de origem" (cabeçalhos COOP/COEP). O **GitHub Pages não deixa mudar cabeçalhos**. A saída é o script *coi-serviceworker*, que coloca esses cabeçalhos pelo service worker.

**Medição feita aqui (dez/2026):** nesta máquina (Xeon 2,3 GHz com AVX-512, já ocupada com outro treino), uma multiplicação de matrizes 1024×1024 em NumPy deu **~156 GFLOPS em 1 núcleo**. Treino real de modelo pequeno aproveita só uma parte disso (camadas pequenas, ida e volta, otimizador).

## 3) Cálculos

**Passo 1 — Quanta conta cabe em 6 horas.**
6 h = 21.600 s. Supondo eficiência real de treino de 50, 100 ou 200 GFLOPS (bilhões de contas por segundo) nos 4 núcleos:
- 50 GFLOPS → C = 50×10⁹ × 21.600 = **1,1×10¹⁵** contas
- 100 GFLOPS → **2,2×10¹⁵**
- 200 GFLOPS → **4,3×10¹⁵**

Se o treino for em código próprio NumPy (sem PyTorch), conte com o cenário de 50.

**Passo 2 — Tamanho ideal pela regra Chinchilla.** C = 6·N·D e D = 20·N → C = 120·N² → N = √(C/120).
- 50 GFLOPS: N = √(1,1×10¹⁵/120) ≈ **3,0 milhões** de parâmetros, D ≈ **60 milhões** de tokens
- 100 GFLOPS: N ≈ **4,2 milhões**, D ≈ **85 milhões**
- 200 GFLOPS: N ≈ **6,0 milhões**, D ≈ **120 milhões**

**Passo 3 — Formatos concretos (100 GFLOPS, 6 h, contexto de 256 tokens).** Parâmetros ≈ 12·L·d² (camadas) + V·d (tabela de palavras, compartilhada):

| Formato | Parâmetros | Tokens em 6 h | Tokens por parâmetro | Arquivo int8 |
|---|---|---|---|---|
| d=128, 4 camadas, vocab 2048 | 1,0 M | 275 M | 262 | 1 MB |
| **d=192, 6 camadas, vocab 4096** | **3,4 M** | **89 M** | **26** | **3,4 MB** |
| d=256, 6 camadas, vocab 4096 | 5,8 M | 55 M | 10 | 5,8 MB |
| d=384, 6 camadas, vocab 4096 | 12,2 M | 27 M | 2 | 12 MB |

O formato em negrito é o "ponto doce": tamanho Chinchilla e leve no celular. O de 1 M é bom para algo que roda o tempo todo (ex.: ajudar o reconhecimento de voz). O de 12 M ficaria mal treinado em 6 h.
Observação: com vocabulário 4096 e d=192, só a tabela de palavras já tem 0,8 M parâmetros. Por isso **vocabulário pequeno** (2–4 mil pedaços) é importante.

**Passo 4 — Memória do treino.** Pesos + gradientes + otimizador Adam ≈ 16 bytes por parâmetro → 5,8 M × 16 ≈ **93 MB**. As ativações com lote 64×256 ficam perto de **3,4 GB**. Cabe nos 15 GB.

**Passo 5 — Quanto texto existe vs. quanto dá para usar.** A Wikipédia em português sozinha (mais de 1 milhão de artigos) tem **centenas de milhões de palavras**. Em 6 h você só consome ~60–120 milhões de tokens. Ou seja: **falta computação, não texto**. Então vale escolher o **melhor pedaço** (lição do phi-1), não jogar tudo.

**Passo 6 — Codificador de frases é barato.** Rede de ~1 M parâmetros, 500 mil pares de frases × 20 tokens × 2 lados = 20 M tokens. Custo ≈ 6 × 1 M × 20 M = 1,2×10¹⁴ contas → **~20 minutos** a 100 GFLOPS. Um buscador para a Wikipédia (1 milhão de pares "frase → parágrafo", ~76 M tokens, 1,5 M parâmetros) ≈ 6,8×10¹⁴ → **~2 horas**.

**Passo 7 — Velocidade no celular.** Cada token custa ≈ 2·N contas. Modelo de 6 M → 12 milhões de contas por token. Um celular médio em WASM faz algo entre 2 e 10 GFLOPS → **170 a 830 tokens por segundo**. Modelo de 2 M → 500 a 2.500 tokens/s. Conclusão: no celular sobra velocidade. **O gargalo é o treino, não o celular.** Para modelos deste tamanho, WebGPU quase não ajuda (o custo de mandar dados para a GPU é maior que a conta).

**Passo 8 — Tamanho da base de conhecimento.**
- 20 mil resumos da Wikipédia × 400 letras = 8 MB de texto (~2–3 MB comprimido). Vetores de 128 números int8 = 2,6 MB.
- 100 mil resumos = 40 MB de texto (~11 MB comprimido) + 12,8 MB de vetores. Buscar em todos de uma vez = 12,8 milhões de multiplicações ≈ **poucos milissegundos**.
- 300 mil fatos do Wikidata × ~40 bytes ≈ **12 MB**.

**Passo 9 — Quantização.** float32 → int8 corta o arquivo em **4 vezes** (5,8 M parâmetros: 23 MB → 5,8 MB). Em modelos minúsculos, int4 perde mais qualidade e o arquivo já é pequeno, então **não vale a pena**.

**Qualidade esperada (estimativa minha, com base no TinyStories e no llama2.c):** um modelo de 3–6 M treinado 6 h em português geral vai escrever frases com gramática razoável, mas **sem sentido firme e com fatos errados**. Treinado só em **diálogos do assistente** (assunto estreito), ele responde de forma natural e curta. Não espere raciocínio. Raciocínio vem das ferramentas.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

**Regra de destilação para a VAMIA.** Permitido: (a) as **habilidades de regras** que a VAMIA já tem (matemática, lógica, finanças, tradução por regras) viram **professoras**: elas geram milhões de exemplos **corretos e grátis** para treinar as redes; (b) um modelo **próprio maior**, treinado por um fim de semana, ensina um modelo **próprio menor** para o celular. Proibido pela regra do dono: modelos prontos. Zona cinzenta: texto escrito por IAs comerciais. A Anthropic, por exemplo, diz que as respostas do Claude **não podem** ser usadas para treinar chatbots de uso geral, mas **podem** para classificadores e busca semântica. OpenAI e Google têm regras parecidas. Por isso: use texto de IA comercial no máximo para os exemplos de intenção/busca, leia os termos e **prefira geradores próprios** (modelos de frase com lacunas).

**Plano de treino em ordem (cada passo funciona sozinho):**

1. **Conjunto de teste primeiro (grátis, 1 tarde).** Escreva ~300 pedidos "ditos de outro jeito" (peça para família e amigos também) com a resposta certa. Sem isso não dá para saber se melhorou. *Ganho: dá para medir tudo daqui para frente.*

2. **Codificador de intenções por contraste (≤1 h de CPU, grátis).** Rede pequena (~1 M) que lê letras e pedaços de palavra. Pares positivos vindos de:
   - frases-modelo com lacunas escritas por você ("liga a lanterna", "acende a luz", "tá escuro, ilumina aí") multiplicadas por um gerador;
   - **Tatoeba**: frases em português ligadas à mesma frase em inglês = paráfrases prontas (CC BY 2.0 FR, ~600 mil frases em português);
   - **erros reais do seu reconhecedor de voz**: rode o seu ASR nos áudios do MLS/Common Voice e use o par "texto certo ↔ texto que o ASR ouviu" como positivo. Assim a VAMIA entende mesmo quando ouve errado.
   Na hora de usar: o pedido vira um vetor, e a VAMIA procura o exemplo mais parecido (vizinho mais próximo). Novas intenções = só adicionar exemplos, **sem treinar de novo**. *Ganho esperado: o maior de todos para "entender pedido reformulado"; tolera erros de audição.*

3. **Fatos do Wikidata (CC0) + modelos de resposta (sem treino, ~10 MB).** Tabela de capitais, populações, datas, moedas, distâncias, elementos químicos etc. O codificador entende "qual a capital de X", e uma regra responde. CC0 = sem exigência de atribuição. *Ganho: respostas de fatos certas, sem inventar.*

4. **Busca em resumos da Wikipédia (BM25 sem treino; depois reordenar com o codificador).** Comece com 20 mil artigos importantes (~3 MB), depois 100 mil (~11 MB). A VAMIA mostra no HUD 1–2 frases do resumo + "Fonte: Wikipédia". Licença CC BY-SA 4.0: o arquivo da base precisa ter **atribuição e a mesma licença**. *Ganho: muito conhecimento offline com poucos MB.*

5. **Analisador de pedido → ferramenta (≤1 h de CPU).** Uma rede pequena marca os pedaços da frase (número, moeda, cidade, hora) e monta a chamada: `calc(17*23)`, `converter(100, USD, BRL)`. Os dados de treino vêm das **próprias habilidades** (geradores). As contas **sempre** pela calculadora/lógica, nunca pela rede (lição do PAL). *Ganho: zero erro de conta; pedidos compostos.*

6. **Modelo de linguagem de palavras para o ASR (minutos de CPU).** Contar trigramas de palavras em texto limpo (Wikipédia selecionada, MLS-texto, Machado de Assis, leis, frases de comando) e usar na busca em feixe (*beam search*) do decodificador CTC. No artigo do wav2vec 2.0, com pouco áudio rotulado, somar um modelo de 4-gramas fez o erro cair **várias vezes**. Também dá para dar peso extra às palavras de comando. *Ganho: audição bem melhor, sem treinar rede nova.* (Treine o ASR também com Common Voice pt: 181 h validadas, CC0.)

7. **Modelo gerador pequeno, do assunto certo (6 h de CPU).** Formato d=192, 6–8 camadas, vocabulário 4096 feito por você (SentencePiece treinado do zero), tabela de palavras compartilhada. Mistura de dados sugerida: 50% diálogos do assistente gerados pelas suas regras e modelos de frase, 30% texto didático simples (Wikipédia selecionada, Wikilivros), 20% português literário/normativo (Machado de Assis, leis). Repita os dados até 4 vezes, não mais. Serve para respostas de conversa curtas e para reescrever o resultado das ferramentas de forma natural. **Nunca** como fonte de fatos. *Ganho: conversa mais natural; médio.*

8. **Destilação própria (um fim de semana, depois).** Treine um modelo de 10–20 M por ~48 h (professor) e destile para 3 M (aluno no celular). Também dá para fazer o aluno "nascer de novo" (Born-Again). *Ganho: aluno pequeno melhor que treinado sozinho; pequeno a médio.*

9. **Rodar no celular.** Exporte para ONNX ou um formato próprio em JSON+binário; pesos int8 por canal; WASM com SIMD; threads via *coi-serviceworker* no GitHub Pages. Guarde base e modelos no IndexedDB/cache do PWA (funciona offline). WebGPU só se um dia o modelo passar de ~50 M.

**Licenças compatíveis com repositório público (resumo):**

| Fonte | Licença | Pode no repo público? |
|---|---|---|
| Wikipédia pt | CC BY-SA 4.0 | Sim, com atribuição e mesma licença na base |
| Wikidata | CC0 | Sim, livre |
| Wikisource/Domínio Público (Machado de Assis, morto em 1908) | Domínio público (70 anos após a morte, Lei 9.610 art. 41) | Sim |
| Leis e decisões judiciais | Sem direito autoral (Lei 9.610 art. 8º, IV) | Sim |
| Mac-Morpho (NILC/USP) | CC BY 4.0 | Sim, com atribuição |
| MLS português (áudio + textos de LM) | CC BY 4.0 | Sim, com atribuição |
| Tatoeba | CC BY 2.0 FR | Sim, com atribuição |
| Common Voice pt | CC0, mas o termo pede **não re-hospedar** o conjunto | Treinar sim; **não** colocar os áudios no repo |
| Corpus Carolina | Cabeçalho CC BY-NC-SA; cada texto tem licença própria | Só textos com licença livre, checando um a um |
| BrWaC, OSCAR, textos da web em geral | Sem licença clara para redistribuir | Evitar |

Sobre os pesos treinados com texto CC BY-SA: a lei ainda não é clara. Para ficar seguro, publique os pesos com a mesma licença e com a lista de fontes.

**Privacidade (LGPD):** a VAMIA aprende com a voz do dono só no próprio celular. Não grave terceiros sem aviso e não use os áudios do Common Voice para descobrir quem fala (o próprio termo proíbe).

## 5) O que é ficção ou caro demais, e por quê

- **"Um Jarvis que sabe tudo, treinado em casa."** Modelos que conversam bem sobre qualquer assunto têm bilhões de parâmetros e são treinados com trilhões de tokens. O MobileLLM de 125 M, que ainda é fraco, levou **~3 dias em 32 GPUs A100** para 1 trilhão de tokens. Isso é milhares de vezes o orçamento de 6 h de CPU. **Ficção** para treino do zero em CPU.
- **Raciocínio de verdade dentro da rede.** Em modelos de poucos milhões de parâmetros, não aparece. O "raciocínio" possível é: a rede escolhe a ferramenta, e regras/solver fazem o resto.
- **Quantização int4 ou WebGPU para modelos minúsculos.** Funciona, mas o ganho é quase nada aqui: o modelo já cabe em poucos MB e roda rápido em WASM. **Não vale o trabalho agora.**
- **Treinar na nuvem com GPU.** Possível, mas custa dinheiro por hora e foge da regra "sem pago". Fica como opção futura se o dono mudar a regra.
- **Usar a internet inteira (OSCAR, BrWaC) num repositório público.** Problema de licença; e como falta computação, não texto, não ajuda.
- **Reconhecer pessoas pelo rosto ou voz de estranhos.** Fora do escopo por segurança e pela LGPD (dado biométrico é dado sensível).

## Recomendações finais em ordem

**Agora (grátis):**
1. Conjunto de teste de 300 frases reformuladas. *Permite medir.*
2. Codificador de intenções por contraste + vizinho mais próximo, com pares do Tatoeba, frases-modelo e erros reais do ASR. *Maior ganho em entendimento; ≤1 h de CPU.*
3. Fatos do Wikidata + modelos de resposta. *Fatos certos, ~10 MB.*
4. Modelo de trigramas de palavras no decodificador do ASR. *Audição melhor; minutos de CPU.*
5. Busca BM25 em 20 mil resumos da Wikipédia. *Conhecimento offline; ~3 MB.*

**Depois (upgrade barato, ainda grátis):**
6. Analisador pedido → ferramenta treinado com dados gerados pelas próprias habilidades.
7. Modelo gerador de ~3,4 M (d=192, 6 camadas) só para conversa no estilo do assistente (6 h).
8. Base com 100 mil resumos + reordenação pelo codificador; destilação de professor próprio de 10–20 M.

**Não vale a pena:** int4, WebGPU, modelo gerador grande feito para "saber tudo", corpora da web sem licença, IA comercial como professora do modelo de conversa.

## 6) Fontes (URLs)

- Chinchilla (Hoffmann e outros, 2022): https://arxiv.org/abs/2203.15556
- Beyond Chinchilla-Optimal (Sardana e outros, ICML 2024): https://arxiv.org/abs/2401.00448 — https://proceedings.mlr.press/v235/sardana24a.html
- Scaling Data-Constrained Language Models (Muennighoff e outros): https://arxiv.org/abs/2305.16264
- TinyStories (Eldan e Li, 2023): https://arxiv.org/abs/2305.07759
- llama2.c / tinyllamas (Karpathy): https://huggingface.co/karpathy/tinyllamas/blob/main/stories260K/readme.md
- MobileLLM (Meta, ICML 2024): https://arxiv.org/abs/2402.14905 — https://github.com/facebookresearch/MobileLLM
- BabyLM 2024, resultados: https://arxiv.org/html/2412.05149v1 — BabyLlama-2: https://arxiv.org/html/2409.17312v1
- Textbooks Are All You Need (phi-1): https://arxiv.org/abs/2306.11644
- Distilling the Knowledge in a Neural Network (Hinton e outros, 2015): https://arxiv.org/abs/1503.02531
- Born-Again Neural Networks: https://proceedings.mlr.press/v80/furlanello18a.html
- RETRO (DeepMind): https://arxiv.org/abs/2112.04426 — https://deepmind.google/discover/blog/improving-language-models-by-retrieving-from-trillions-of-tokens/
- Atlas (Meta): https://arxiv.org/abs/2208.03299 — https://jmlr.org/papers/v24/23-0037.html
- SimCSE: https://arxiv.org/abs/2104.08821
- Latent Retrieval / Inverse Cloze Task (Lee e outros, 2019): https://arxiv.org/abs/1906.00300
- PAL: Program-aided Language Models: https://arxiv.org/abs/2211.10435
- wav2vec 2.0 (tabela com e sem modelo de linguagem): https://arxiv.org/abs/2006.11477
- NVIDIA NeMo — fusão com n-gramas: https://docs.nvidia.com/nemo/speech/latest/asr/asr_customization/legacy_language_modeling_and_customization.html
- ONNX Runtime Web: https://www.npmjs.com/package/onnxruntime-web — https://onnxruntime.ai/docs/build/web.html
- WebGPU no Chrome Android 121: https://developer.chrome.com/blog/new-in-webgpu-121?hl=pt-br
- GitHub Pages sem cabeçalhos COOP/COEP: https://github.com/orgs/community/discussions/13309 — coi-serviceworker: https://github.com/gzuidhof/coi-serviceworker — guia: https://web.dev/articles/cross-origin-isolation-guide
- Wikidata licença CC0: https://www.wikidata.org/wiki/Wikidata:Licensing
- Wikipédia em CC BY-SA 4.0: https://creativecommons.org/2023/06/29/wikipedia-moves-to-cc-4-0-licenses/
- Mac-Morpho (NILC, CC BY 4.0): https://sites.google.com/view/nilc-usp/mac-morpho
- Multilingual LibriSpeech (CC BY 4.0): https://www.openslr.org/94
- Tatoeba downloads (CC BY 2.0 FR): https://tatoeba.org/eng/downloads
- Common Voice 23.0 português (CC0, 181 h validadas): https://dev.datacollective.mozillafoundation.org/datasets/cmflnn483xz7xpuiogors5llv
- Corpus Carolina (licenças): https://sites.usp.br/corpuscarolina/creditos/
- Lei 9.610/98 (art. 8º e art. 41): https://www.planalto.gov.br/ccivil_03/leis/l9610.htm
- Anthropic — uso de respostas para treinar modelos: https://support.claude.com/en/articles/12326764-can-i-use-my-outputs-to-train-an-ai-model
- OpenAI — termos de negócio: https://openai.com/policies/business-terms
