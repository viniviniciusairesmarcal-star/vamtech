# 02 — JARVIS e SEXTA-FEIRA: o que eles fazem e o que a VAMIA pode fazer de verdade

Pesquisa feita em 23/12/2026. Observação: nesta sessão só funcionou a busca na web (abrir páginas direto estava bloqueado). Por isso, alguns números vêm do resumo das buscas. As fontes estão no fim. Onde o número é estimativa minha, eu escrevo "estimativa".

---

## 1) Resumo em 5 linhas

1. Quase tudo que o JARVIS e a SEXTA-FEIRA fazem é uma soma de coisas simples: lembrar, avisar, medir, calcular, procurar e conversar com bom humor.
2. A VAMIA já consegue fazer uma versão pequena de umas 12 dessas habilidades, só com regras, redes pequenas, uma busca em texto e os sensores do celular e do óculos.
3. O maior ganho agora é: entender pedidos ditos de outro jeito (ensinar a rede com frases variadas e perguntar "você quis dizer…?"), memória do dono, lembretes e avisos que chegam sozinhos.
4. Conversar sobre qualquer assunto como o JARVIS exige um modelo de linguagem gigante; treinar um do zero em casa leva anos de computação (conta na seção 3). Isso é ficção para o projeto.
5. Pilotar armadura, controlar drones, invadir sistemas, "analisar o estilo de luta" e espionar pessoas ficam de fora: ou são ficção, ou são arma, ou são ilegais.

---

## 2) O que existe de verdade (com números)

### 2.1 Quem são o JARVIS e a SEXTA-FEIRA

**Nos quadrinhos (Marvel):**
- **Edwin Jarvis** é um mordomo humano, não uma IA. Aparece em *Tales of Suspense* #59 (novembro de 1964). Ele é leal, discreto e cuida do Tony e dos Vingadores. A ideia de "mordomo perfeito" vem daí.
- **SEXTA-FEIRA (F.R.I.D.A.Y.)** aparece em *Iron Man* vol. 3 #53 (junho de 2002), de Mike Grell e Michael Ryan. Era uma assistente digital com personalidade forte. O nome vem do criado Sexta-Feira do livro *Robinson Crusoé*. Numa história ela fica com ciúme e sequestra a Pepper usando as armaduras — um exemplo de IA que passa dos limites.
- **H.O.M.E.R.** (*Iron Man* #298): assistente de organização do Tony.
- **"Tony Stark A.I."** (*Infamous Iron Man* #1, 2016): uma cópia da personalidade do Tony dentro da armadura da Riri Williams.

**Nos filmes (MCU):**
- **JARVIS** (voz de Paul Bettany) cuida da casa, da oficina, das fábricas e das armaduras. Depois o código dele vira o Visão (*Era de Ultron*).
- **SEXTA-FEIRA** (voz de Kerry Condon) entra no lugar dele em *Era de Ultron* e segue até *Ultimato*.
- **EDITH** (*Longe de Casa*, 2019) é a IA nos óculos do Tony. É dona de drones armados e acesso a satélites. A própria história mostra o perigo: o Peter quase manda um drone atacar um colega.
- **Karen** (*De Volta ao Lar*) é a IA do traje do Homem-Aranha. Sugere funções sozinha, mas também tem "modo interrogatório" e escuta de conversas distantes.

### 2.2 Catálogo das habilidades (com cena e tecnologia real de hoje)

| # | Habilidade na ficção | Exemplo (filme/HQ) | Tecnologia real que faz isso hoje |
|---|---|---|---|
| 1 | Conversa natural, entende tudo | Todos os filmes | Modelos de linguagem grandes (bilhões de parâmetros). O modelo da Apple que roda dentro do iPhone tem ~3 bilhões de parâmetros |
| 2 | Personalidade e humor seco | JARVIS e "Boss" da SEXTA-FEIRA | Persona escrita por humanos + frases prontas com variação; nos grandes, ajuste fino |
| 3 | Avisos sem ninguém pedir | *Homem de Ferro* (2008): aviso de gelo perigoso no voo do Mark II | Google Now (cartões), Alexa "Hunches", alertas do carro |
| 4 | Pede confirmação quando tem dúvida | JARVIS pergunta se deve salvar um arquivo no banco central | Limiar de confiança + pergunta de volta |
| 5 | Monitorar a saúde | *Homem de Ferro 2*: mede o veneno no sangue do Tony; *Ultimato*: avisa que as funções vitais estão críticas | Relógios com batimento e detecção de queda; câmera do celular mede batimento |
| 6 | Agenda e organização | SEXTA-FEIRA cuida de agenda e logística; H.O.M.E.R. nas HQs | Lembretes do Google/Alexa, calendário |
| 7 | Memória do dono | Sabe gostos e manias do Tony | "Memória" do ChatGPT; perfis de assistentes |
| 8 | Pesquisar em bases de dados | *Homem de Ferro 3*: acha explosões com calor de ~3000 graus | Motores de busca; busca em texto (BM25) + resposta |
| 9 | Simulação e cálculo | *Ultimato*: SEXTA-FEIRA monta o modelo da viagem no tempo com a "fita de Möbius invertida" | Simuladores, planilhas, Wolfram; contas físicas |
| 10 | Projeto e visualização 3D | Oficina com hologramas, desenho do Mark II | CAD (Fusion 360, FreeCAD), visores de realidade aumentada |
| 11 | Escanear e analisar o mundo | Analisa objetos, cenas, ameaças | Google Lens (modelos enormes), leitor de QR, medidores |
| 12 | Reconstruir uma cena em 3D | *Homem de Ferro 3*: cena do Teatro Chinês recriada em holograma | Fotogrametria (muitas fotos + PC forte) |
| 13 | Controle da casa | Luzes, portas, música, "bem-vindo, senhor" | Alexa/Google Home, Matter, tomadas Wi-Fi |
| 14 | Segurança e criptografia | Protege dados; esconde códigos do Ultron | Criptografia AES, PIN, pareamento Bluetooth |
| 15 | Reconhece a voz do dono | Só obedece ao Tony | "Voice Match"; redes pequenas de verificação de voz |
| 16 | Muitas tarefas ao mesmo tempo | Roda casa + armaduras + pesquisa | Multitarefa normal de computador |
| 17 | HUD dentro do capacete | Todos os filmes | Óculos inteligentes com tela pequena |
| 18 | Pilotar armadura, "House Party" (várias armaduras) | *HdF 3* | Não existe para pessoas comuns |
| 19 | Analisar luta, mirar, drones armados | *Guerra Civil*, *Longe de Casa* | Militar — **fora do projeto** |
| 20 | Invadir sistemas (SHIELD, satélites) | *Os Vingadores* | Crime — **fora do projeto** |
| 21 | Escutar conversas longe, "reconhecimento" | Karen | Vigilância — **fora do projeto** |
| 22 | Ter consciência, virar o Visão, viver na internet | *Era de Ultron* | Ficção |

### 2.3 Números reais que importam para a VAMIA

- **Palavra de ativação ("Ok Google"):** a rede DS-CNN do artigo *Hello Edge* acerta 95,4% num teste de 30 palavras, usando ~38,6 kB e ~5,4 milhões de contas por análise, rodando 10 vezes por segundo num microcontrolador.
- **Entender a intenção do pedido:** redes muito pequenas acertam ~98,6% (rede de ~17 mil parâmetros) a 99,1% (rede convolucional de ~93 mil parâmetros) no teste SNIPS. A rede LIDSNet, que olha pedaços de letras, chega a 98% com menos de 0,59 milhão de parâmetros. Ou seja: para comandos, rede pequena basta.
- **Frases variadas no treino (EDA):** trocar sinônimos, inserir, trocar de lugar e apagar palavras. Com isso, treinar com metade dos dados deu o mesmo resultado que treinar com todos.
- **Verificar a voz do dono:** uma rede com 237,5 mil parâmetros erra 3,31% (taxa de erro igual) num teste grande, e responde em menos de 200 ms num Raspberry Pi 3.
- **Detectar queda com óculos:** um protótipo de óculos com sensores acertou 96,7% das quedas em laboratório. Mas na vida real é pior: um sensor em casa pegou 80% das quedas, com 0,049 alarme falso por hora. E 13 métodos publicados, testados em quedas reais, pegaram só 57%.
- **Batimento pela câmera do celular (dedo na câmera):** em adultos em repouso, quase igual ao eletrocardiograma (correlação 0,997, erro ~1 batimento por minuto). Piora com movimento e arritmia. Não é aparelho médico.
- **Avisos sozinhos no celular:** a função do Chrome que agendaria notificações sem internet (*Notification Triggers*) só foi testada (versões 80 a 83) e o lançamento "não começou". Então uma PWA **não consegue** garantir um alarme com o app fechado. Isso muda o projeto (veja seção 4).
- **Wikipédia em português:** 1.044.007 artigos em set/2020 (hoje um pouco mais). O Kiwix tem versão "mini" só com a introdução de cada artigo (~95% menor que a completa).
- **Modelo grande "de bolso":** o modelo da Apple dentro do iPhone tem ~3 bilhões de parâmetros, treinado com recursos de uma empresa gigante.

---

## 3) Cálculos

Todos feitos à mão, com as suposições escritas.

### 3.1 Quanto cabe no HUD de 64×32

- Tela 0,49", formato 2:1. Diagonal = 12,45 mm → largura ≈ 11,1 mm, altura ≈ 5,6 mm.
- Cada pixel ≈ 11,1 / 64 = **0,17 mm**.
- Letra 5×7 com 1 pixel de espaço = célula de 6×8 pixels.
- Colunas = 64 / 6 = **10**. Linhas = 32 / 8 = **4**. Total = **40 letras** por tela.
- Com lente de f = 37,5 mm: campo de visão ≈ 11,1 / 37,5 = 0,30 rad ≈ **17°** de largura. Cada pixel ≈ 0,27° (16 minutos de arco). O olho enxerga ~1 minuto. Então os pixels serão grandes, mas as letras ficam fáceis de ler.
- **Conclusão:** o HUD é ótimo para "14:32 ☐ 2 msg", uma seta, um número, uma palavra. Desenhar contornos em cima de objetos, como no filme, é impossível: não há câmera no óculos e a tela é minúscula.

### 3.2 Rede de intenções para entender frases ditas de outro jeito

- Entrada: pedaços de 3 letras da frase ("acender" → "ace", "cen", "end"...), jogados em 4.096 gavetas (truque de "hash").
- Camada escondida de 64 neurônios, saída de 60 intenções.
- Parâmetros = 4.096×64 + 64 + 64×60 + 60 = 262.144 + 64 + 3.840 + 60 = **266.108**.
- Tamanho: 266 mil × 4 bytes ≈ **1,06 MB** (ou ~266 kB em 8 bits).
- Conta por frase: uma frase tem ~30 pedaços ativos → 30×64 + 64×60 ≈ **5.800 multiplicações**. Isso leva menos de 1 milissegundo no celular.
- Dados de treino gerados por regra: 60 intenções × 30 modelos de frase × ~20 trocas de sinônimos/valores = **36.000 frases**. Treinar isso leva segundos a poucos minutos num PC comum.
- **Conclusão:** cabe com folga e resolve boa parte do problema "não entendeu porque falei diferente".

### 3.3 Conhecimento offline (uma "Wikipédia de bolso")

- Suposição: a introdução de um artigo tem ~600 caracteres (estimativa).
- Tudo (≈1,1 milhão de artigos): 1,1 milhão × 600 B ≈ **660 MB** de texto. Comprimido (~3:1) ≈ 220 MB. Grande demais para começar.
- Só os 50 mil artigos mais lidos: 50.000 × 600 B = **30 MB** de texto (~10 MB comprimido). O índice de busca soma ~10–15 MB.
- Busca: uma pergunta de 3 palavras olha ~6 mil entradas no índice → **poucos milissegundos**.
- Regra do dono: isso é **dado**, não modelo pronto. A VAMIA continua sendo a própria IA; ela só "consulta um livro". A licença da Wikipédia (CC BY-SA) pede citar a fonte.

### 3.4 Memória do dono

- 20 fatos por dia × 200 bytes × 365 dias = **1,46 MB por ano**.
- Histórico de 100 falas por dia × 60 bytes × 365 = **2,2 MB por ano**.
- **Conclusão:** memória de vários anos cabe no celular sem problema.

### 3.5 Alarme falso da detecção de queda

- Taxa real: 0,049 alarme falso por hora. Usando o óculos 14 horas por dia: 0,049 × 14 = **0,69 por dia** → um alarme falso a cada ~1,5 dia.
- Se o SOS fosse direto, ele chamaria alguém à toa umas 20 vezes por mês.
- **Conclusão:** sempre mostrar "Queda? SOS em 30 s — aperte para cancelar". E saber que ~1 em cada 5 quedas reais pode passar despercebida.

### 3.6 Ouvir: a rede de voz da VAMIA aguenta tempo real?

- Suposição (estimativa): 3,5 milhões de conexões ≈ 3,5 milhões de multiplicações por quadro, 50 quadros por segundo.
- 3,5 M × 50 = **175 milhões de multiplicações por segundo** (≈ 0,35 bilhão de contas).
- Um celular médio no navegador faz algo como 5 a 20 bilhões de contas por segundo (estimativa).
- Uso ≈ 0,35 / 5 = **7%** no pior caso. Sobra espaço para uma rede de voz maior ou para ler a frase duas vezes.

### 3.7 Por que um "JARVIS que conversa sobre tudo" não dá para treinar em casa

- Regra prática de pesquisa (Chinchilla): ~20 palavras-pedaço (*tokens*) de treino para cada parâmetro. Custo ≈ 6 × parâmetros × tokens.
- Modelo de 100 milhões: tokens = 2 bilhões. Custo = 6 × 10⁸ × 2×10⁹ = **1,2×10¹⁸ contas**. Com uma placa de vídeo de casa fazendo ~10¹³ contas úteis por segundo (estimativa): 1,2×10¹⁸ / 10¹³ = 120.000 s ≈ **33 horas**. Possível! Mas um modelo desse tamanho escreve frases razoáveis e erra fatos e raciocínio com frequência.
- Modelo de 3 bilhões (tamanho do modelo da Apple): tokens = 60 bilhões. Custo = 6 × 3×10⁹ × 6×10¹⁰ = **1,08×10²¹ contas** → 1,08×10⁸ s ≈ **3,4 anos** na mesma placa. E nem existe tanto texto em português de graça e limpo.
- **Conclusão:** conversa livre, nível JARVIS, com IA feita do zero e sem servidor, está fora de alcance. O caminho real é: comandos bem entendidos + busca em textos + regras + personalidade.

### 3.8 Bateria do óculos (para o aviso proativo)

- Fórmula do aviso: horas restantes = (mAh × % restante) / corrente média.
- Exemplo (estimativa de 40 mA de consumo médio): 200 mAh × 0,20 / 40 mA = **1 hora**. Então avisar no HUD em 20% faz sentido.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

Esforço: **P** = um fim de semana; **M** = 2 a 4 semanas; **G** = meses; **—** = não fazer.

### 4.1 Tabela principal (ordenada pelo valor para o dono)

| Pos. | Habilidade | Tecnologia real | Dá na VAMIA? | Como (concreto) | Esforço |
|---|---|---|---|---|---|
| 1 | Entender pedidos ditos de outro jeito | Modelos de linguagem; classificadores pequenos | **Sim, em boa parte** | Rede de intenções com pedaços de letras (3.2); treino com frases geradas por regra + sinônimos (EDA); extrair "valores" (hora, nome, número) por regras; se a confiança for baixa, perguntar "Você quis dizer X ou Y?" como o JARVIS | M |
| 2 | Memória do dono | Memória do ChatGPT | **Sim** | "Lembre que…" vira fato (assunto, valor, data) no IndexedDB; "O que eu falei sobre…?" busca no histórico; preferências (nome, tom, horários); botão "esquecer tudo" | P |
| 3 | Lembretes e agenda | Google/Alexa | **Sim, com cuidado** | Entender "daqui 20 min", "amanhã às 8"; lista de tarefas e compras. Como a PWA não garante alarme fechada, mandar o próximo lembrete para o **ESP32 do óculos**, que tem relógio e mostra no HUD na hora certa. Testar também abrir o alarme do próprio Android por link | P–M |
| 4 | Avisos proativos | Google Now, Alexa Hunches | **Sim** | Motor de regras "se → então": bateria do óculos/celular baixa; lembrete chegando; "você está parado há 2 h" (IMU); horário de dormir. Limite: no máximo ~3 avisos não urgentes por hora e "modo silêncio" | P–M |
| 5 | HUD útil (o "capacete" do Tony) | Óculos inteligentes | **Sim** | Telas de 40 letras: hora; próximo lembrete; resposta curta da VAMIA; bateria; ícone de mensagem. Ícones 16×16 próprios | P–M |
| 6 | Segurança pessoal / SOS | Detecção de queda do relógio | **Sim (já tem SOS)** | IMU: queda livre (<0,5 g) + impacto (>2,5–3 g) + parado 2 s → contagem de 30 s → SOS. Nunca depender só disso (3.5) | M |
| 7 | Responder fora de casa sem internet ("pesquisar") | Busca + resposta | **Sim, versão pequena** | Pacote com as introduções dos 50 mil artigos mais lidos; busca BM25; a VAMIA lê as 2 primeiras frases e diz de onde veio | M |
| 8 | Mãos livres com a cabeça | Gestos em fones e óculos | **Sim** | Giroscópio: acenar "sim", balançar "não", inclinar para passar tela. Só regras de limiar | P |
| 9 | Personalidade e humor | Persona + frases prontas | **Sim** | Guia de estilo da VAMIA (educada, frases curtas, humor leve); 3–5 variações por resposta; piada só em hora calma; chamar o dono pelo apelido que ele escolher | P |
| 10 | Simulações e "e se…?" | Simuladores, Wolfram | **Sim** | Calculadoras: juros, viagem (tempo/custo), queda livre, bateria do óculos, tempo e filamento da impressão 3D, foco da lente. Sorteios repetidos (Monte Carlo) para "qual a chance de…" | P–M |
| 11 | Saúde e bem-estar (não médico) | Relógios inteligentes | **Parcial** | Batimento pelo dedo na câmera do celular (variação de cor → maior pico da frequência; é processamento de sinal, não modelo pronto); lembrete de água e pausa; postura pela inclinação da cabeça. Avisar que não é diagnóstico | M |
| 12 | Ouvir melhor | Whisper e afins (~5% de erro) | **Parcial** | Gravar 30–60 min da voz do dono e ajustar a rede; misturar ruído no treino; limitar a decodificação às palavras dos comandos; contar sequências de palavras de textos próprios para escolher a frase mais provável | M |
| 13 | Multitarefa | Qualquer computador | **Sim** | Tarefas em *Web Workers*; fila de tarefas; "VAMIA, o que você está fazendo?" mostra a fila | P |
| 14 | Segurança dos dados | AES, PIN | **Sim** | Criptografia do próprio navegador (WebCrypto, AES-GCM) com PIN; pareamento Bluetooth com vínculo; cópia de segurança em arquivo | P |
| 15 | Escanear coisas (pelo celular) | Google Lens, leitores | **Parcial** | Ler QR e código de barras (função do Chrome, é algoritmo, não IA); medir cor e luz; reconhecer **poucos objetos seus** (10 tipos, algumas centenas de fotos cada) com rede própria pequena | M–G |
| 16 | Controle da casa | Alexa, Matter | **Sim, com cuidado** | ESP32 extra + Web Bluetooth. Comece por coisas de **baixa tensão** (fita de LED 12 V) ou LED infravermelho para TV/ar (sem mexer na tomada). Relé 3,3 V custa R$12–25 (Mercado Livre, dez/2026). **Não mexa em 127/220 V** sem eletricista | M |
| 17 | Projeto e visualização 3D | CAD, AR | **Parcial** | Ver o STL do VAMTECH girando no celular; o corpo 3D da VAMIA já existe. No HUD, não | M |
| 18 | Reconhecer só a voz do dono | Voice Match | **Possível, valor baixo** | Rede de ~240 mil parâmetros; usar só para pedidos sensíveis (apagar memória, SOS falso). Nunca como única trava | M |
| 19 | Palavra de ativação "Sexta-feira" | "Ok Google" | **Depois** | O navegador para o microfone com a tela apagada. O botão do óculos já resolve. Mais tarde: rede tipo DS-CNN com o app aberto | M |
| 20 | Conversa livre sobre tudo | Modelos gigantes | **Não** | Ver 3.7. Em vez disso: respostas por regra + busca + "não sei, mas posso procurar no pacote offline" | — |

### 4.2 Valor esperado de cada passo

**Agora (≤ R$100 ou grátis — só software):**
1. **Rede de intenções + frases geradas + "você quis dizer?"** → espera-se acertar bem mais pedidos ditos de outro jeito. Em testes públicos, redes deste tamanho passam de 98% quando o treino cobre as formas de falar. É o maior ganho.
2. **Memória do dono** → a VAMIA passa a "conhecer" você. Custo zero, poucos dias.
3. **Avisos proativos com limite** → a sensação de JARVIS vem daqui: ela fala antes de você pedir.
4. **Lembretes que moram no ESP32** → resolve a falha da PWA fechada.
5. **Gestos de cabeça** → usar sem falar em lugar público.
6. **Personalidade escrita** → dá alma à VAMIA, custo zero.

**Depois (upgrade barato):**
- Pacote de conhecimento offline (~25 MB) → responde "quem foi…/o que é…".
- Ajuste da rede de voz com a voz do dono → menos erro de letras (meta: bem abaixo de 18% na sua voz).
- Detecção de queda com contagem → mais segurança.
- Controle de casa por infravermelho/LED 12 V → R$15–40 de peças.

**Não vale a pena (agora):**
- Palavra de ativação contínua no celular (o botão já resolve; o navegador corta o microfone).
- Verificação de voz como "senha" (erra ~3%, fácil de enganar com gravação).
- Tentar treinar um "mini-ChatGPT" do zero (dias de placa de vídeo para um resultado fraco).

---

## 5) O que é ficção ou caro demais, e por quê

- **Conversa livre perfeita, sabe tudo:** exige modelo de bilhões de parâmetros e uma montanha de texto. Do zero, em casa, levaria ~3,4 anos de uma placa de vídeo (3.7). Ficção para o projeto.
- **Hologramas no ar e oficina 3D flutuante:** não existe holograma que flutua no ar como no filme. O mais próximo são visores de realidade aumentada caros (milhares de reais).
- **Reconstruir uma cena em 3D (*Homem de Ferro 3*):** a fotogrametria real existe, mas precisa de dezenas de fotos e PC com placa de vídeo. Não cabe no celular nem no óculos.
- **"Escanear" tudo que você olha:** o óculos não tem câmera, e a tela tem 64×32. Reconhecer qualquer objeto exige modelos gigantes treinados com milhões de fotos.
- **Pilotar armadura, voar, "várias armaduras" de uma vez:** ficção. Além disso, colocar o usuário em risco está fora dos limites.
- **Analisar o estilo de luta, mirar, drones armados (EDITH):** isso é função de arma. **Não fazemos.** Versão segura: contar seus próprios exercícios (agachamentos, alongamento de pescoço) pelo IMU.
- **Invadir sistemas (como o JARVIS fez com a SHIELD):** é crime. **Não fazemos.** Versão segura: a VAMIA só conversa com aparelhos que são **seus** e que você configurou.
- **Escutar conversas longe, identificar estranhos pelo rosto, seguir pessoas (Karen, EDITH):** vigilância. **Não fazemos.** A LGPD (Lei 13.709/2018) trata biometria e saúde como **dados sensíveis** (art. 5º, II) e exige consentimento específico (art. 11). O uso só seu, para fins particulares, fica fora da LGPD (art. 4º, I). Mas gravar ou identificar **outras pessoas** sem elas saberem não é uso só seu, e ainda fere a privacidade. Regra prática: a VAMIA nunca grava escondido e nunca guarda dados de outras pessoas.
- **Monitorar a saúde como médico (medir veneno no sangue):** não dá sem exame. Batimento pela câmera é bom em repouso, mas não é diagnóstico.
- **Ter consciência, virar o Visão, se esconder na internet:** pura ficção.
- **Cópia da personalidade do dono (Tony A.I.):** só parcial e simples: guardar suas preferências e frases. Uma cópia de verdade é ficção.

**Lição das próprias histórias:** a SEXTA-FEIRA dos quadrinhos sequestra a Pepper. A EDITH quase ataca um colega. A Karen sugere "modo interrogatório". Por isso, toda ação importante da VAMIA (SOS, apagar dados, controlar algo na casa) deve pedir confirmação e ter um botão de cancelar.

---

## 6) Fontes (URLs)

Ficção (quadrinhos e filmes):
- https://en.wikipedia.org/wiki/J.A.R.V.I.S.
- https://en.wikipedia.org/wiki/F.R.I.D.A.Y.
- https://en.wikipedia.org/wiki/Edwin_Jarvis
- https://www.marvel.com/articles/comics/every-major-ai-marvel-universe-list
- https://www.marvel.com/articles/comics/who-is-riri-williams-ironheart-in-the-comics
- https://marvel.fandom.com/wiki/J.A.R.V.I.S._(Earth-199999)
- https://hero.fandom.com/wiki/F.R.I.D.A.Y._(Marvel_Cinematic_Universe)
- https://medium.com/@danieljsmit/iron-man-jarvis-capabilities-3fc263395d9e
- https://ironman.fandom.com/wiki/Mark_II
- https://tvtropes.org/pmwiki/pmwiki.php/Film/IronMan1
- https://www.discovermagazine.com/iron-man-2s-science-and-tech-are-grounded-in-realitymostly-13517
- https://www.awn.com/news/fuel-delivers-vfx-iron-man-3
- https://abel.math.harvard.edu/~knill/various/moebius/index.html
- https://www.sportskeeda.com/comics/what-happened-e-d-i-t-h-mcu
- https://movieweb.com/spider-man-homecoming-stark-costume-gadgets-powers/
- https://spiderman-films.fandom.com/wiki/Spider-Man_Suit_(MCU_Films)

Tecnologia real:
- Hello Edge (palavra de ativação): https://arxiv.org/abs/1711.07128
- Revisão de IA em microcontroladores: https://arxiv.org/pdf/2205.14550
- Intenções com rede pequena: https://arxiv.org/pdf/1903.08268
- LIDSNet: https://arxiv.org/pdf/2110.15717v1
- EDA (frases variadas no treino): https://arxiv.org/abs/1901.11196
- Verificação de voz pequena: https://arxiv.org/abs/2011.01709
- Modelo da Apple no aparelho: https://arxiv.org/abs/2507.13575 e https://machinelearning.apple.com/research/apple-foundation-models-tech-report-2025
- Queda com óculos (laboratório): https://pmc.ncbi.nlm.nih.gov/articles/PMC7600986
- Queda na vida real: https://pubmed.ncbi.nlm.nih.gov/25138139/
- Quedas reais x simuladas: https://pmc.ncbi.nlm.nih.gov/articles/PMC6068511/
- Revisão de sensores de queda: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8591794/
- Batimento pela câmera: https://pubmed.ncbi.nlm.nih.gov/30269602/ e https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5368348/
- Notification Triggers (Chrome): https://developer.chrome.com/docs/web-platform/notification-triggers
- Web Bluetooth: https://developer.chrome.com/docs/capabilities/bluetooth e https://developer.android.com/develop/connectivity/bluetooth/ble/background
- Google Now: https://en.wikipedia.org/wiki/Google_Now
- Alexa Hunches: https://voicebot.ai/?p=21010
- Assistente proativo do Google: https://blog.google/products-and-platforms/products/assistant/stay-top-your-day-proactive-help-your-assistant/
- Kiwix (versões mini/nopic): https://www.kiwix.org/faq/
- Wikipédia em português: https://meta.wikimedia.org/wiki/Wikipedia/pt
- Preços de relé (Mercado Livre, dez/2026): https://lista.mercadolivre.com.br/rele-3v
- LGPD (texto da lei): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709.htm
- Dados sensíveis (SERPRO): https://serpro.gov.br/lgpd/menu/protecao-de-dados/dados-sensiveis-lgpd
