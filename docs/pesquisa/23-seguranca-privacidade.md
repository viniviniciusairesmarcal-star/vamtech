# 23 — Segurança e privacidade do VAMTECH / VAMIA (defesa do dono)

> Pesquisa feita em 23/12/2026. Foco: proteger **você** (dono), seus dados e seus óculos. Nada aqui é sobre atacar alguém.
> Aviso honesto: alguns sites oficiais (docs.espressif.com, developer.chrome.com, planalto.gov.br) estavam bloqueados na rede desta pesquisa. Usei as mesmas documentações pelo GitHub oficial (código-fonte da doc do ESP-IDF), resumos de busca e artigos científicos. Onde não consegui confirmar, eu aviso.

---

## 1) Resumo em 5 linhas

1. O maior risco real não é um "hacker de filme": é **perder o celular desbloqueado**, **um site/app estranho falar com os óculos** e **vazar uma chave no GitHub**.
2. Bluetooth: use **LE Secure Connections com comparação numérica** (o HUD mostra 6 números, você aperta o botão direito). Nunca "Just Works" e nunca senha fixa.
3. Por cima do Bluetooth, use uma **chave própria do VAMIA** (AES-128-GCM, que o Chrome e o ESP32-C6 já têm prontos) com **contador anti-repetição**. Isso impede que outro app ou site do mesmo celular mande comandos.
4. Atualização de firmware: **assinar** o arquivo e o óculos conferir a assinatura. **Não** queimar Secure Boot/criptografia de flash "modo release" no protótipo: o risco de "tijolar" a placa é real e, no ESP32-C6, esse modo já foi quebrado por ataque físico em laboratório.
5. No celular: dados do VAMIA cifrados com **frase-senha de 4–5 palavras** (não PIN), trava automática, SOS funcionando mesmo travado. Custo total: **R$ 0** (só software).

---

## 2) O que existe de verdade (com números)

### 2.1 Modos de pareamento Bluetooth LE (BLE)

| Modo | Como funciona | Protege contra quem escuta? | Protege contra "homem no meio" (MITM)? |
|---|---|---|---|
| **Legacy "Just Works"** (BLE 4.0/4.1) | Chave temporária = 0 | **Não.** A ferramenta *crackle* quebra em menos de 1 segundo se gravar o pareamento | Não |
| **Legacy Passkey** (6 dígitos) | Chave temporária = número de 0 a 999.999 | **Não.** Só 1 milhão de opções, *crackle* testa todas | Fraco |
| **LE Secure Connections (LESC) "Just Works"** (BLE 4.2+) | Troca de chaves ECDH (curva P-256) | **Sim** contra quem só escuta | **Não** |
| **LESC Passkey** | ECDH + número de 6 dígitos digitado no celular | Sim | Sim, se o número for **novo a cada vez**. O ataque CVE-2020-26558 descobre o número "1 bit por vez" em certas falhas; a correção virou obrigatória na especificação Bluetooth 6.0 |
| **LESC Comparação Numérica** | ECDH + os dois lados mostram o mesmo número; você confirma | Sim | **Sim** (chance de o atacante acertar ≈ 1 em 1 milhão por tentativa) |

Outros ataques reais e documentados:
- **KNOB** (2019): força a chave a cair para 7 bytes (56 bits). Defesa: exigir chave de **16 bytes** no firmware.
- **BLESA** (2020, prêmio no USENIX WOOT): ao **reconectar**, alguns aparelhos não exigem autenticação de novo. Afetou Android e iOS na época. Defesa: as características importantes devem exigir conexão **cifrada e autenticada**, e o VAMIA deve ter sua própria checagem (camada de aplicação).
- **SweynTooth** (2020): falhas no software Bluetooth de vários chips, **incluindo ESP32**, que travavam ou derrubavam a segurança. Defesa: manter o ESP-IDF atualizado.

O ESP32-C6 suporta LE Secure Connections nos dois "motores" Bluetooth da Espressif (NimBLE e Bluedroid), segundo a tabela oficial de recursos.

### 2.2 O que o Web Bluetooth (Chrome no Android) faz

- Só funciona em site **HTTPS** (GitHub Pages é HTTPS), só depois de um **toque do usuário**, e sempre abre uma **janela de escolha** do aparelho. Um site não consegue se conectar escondido.
- **Pareamento sob demanda** funciona no Android: quando a página lê/escreve uma característica protegida, o Android abre a janela de pareamento do sistema (tabela oficial de implementação do Web Bluetooth; relatos desde 2019 de que o Chrome Android pede o PIN). Não existe função para a página escolher o modo de pareamento; quem decide é o firmware dos óculos.
- `getDevices()` e permissões permanentes ainda estão **atrás de "flags" experimentais**. Ou seja: normalmente você escolhe os óculos de novo a cada sessão.
- **Ponto importante:** o pareamento (bond) fica guardado no **Android**, não no site. Qualquer outro app com permissão de Bluetooth, ou outro site que você escolher na janela, usa o mesmo link cifrado. **O pareamento prova que é o seu celular, não que é o VAMIA.** Por isso a chave própria do VAMIA (camada de aplicação) faz diferença.

### 2.3 Criptografia disponível de graça

- **Navegador (Web Crypto):** AES-GCM, AES-CTR, AES-CBC, HMAC, PBKDF2, HKDF, ECDH/ECDSA (P-256), e **X25519** (Chrome 133, fev/2025). **ChaCha20-Poly1305 ainda não está no Chrome estável** (só em teste de origem no Edge). **AES-CCM não existe** no Web Crypto.
- **ESP32-C6:** tem aceleradores de **AES, SHA, RSA, ECC, HMAC** e assinatura digital. Medição independente (Oryx, 160 MHz): AES-128-GCM ≈ **0,9 MB/s** (o acelerador ajuda pouco no GCM, mas é muito mais do que o necessário). O mbedTLS do ESP-IDF tem AES-GCM, AES-CCM, ChaCha20-Poly1305 e X25519.
- **Conclusão:** a escolha óbvia é **AES-128-GCM**, porque os dois lados já têm pronto. ChaCha20 exigiria escrever/levar uma biblioteca JavaScript.
- **Regra de ouro do GCM:** **nunca repetir o "nonce"** (número usado uma vez) com a mesma chave. Se repetir, o atacante pode forjar mensagens. A NIST (SP 800-38D) limita nonces aleatórios a 2³² usos por chave; usar um **contador** evita o problema.

### 2.4 Secure Boot e criptografia de flash no ESP32-C6 (da doc oficial no GitHub)

- **Secure Boot v2:** assinatura RSA-3072 (≈10 ms para conferir) ou ECDSA-P256 (≈84 ms). Até **3 chaves públicas** gravadas em eFuses (fusíveis que só podem ser "queimados" uma vez). Chave revogada **nunca mais volta**. Se você perder a chave privada, **não consegue mais atualizar** o bootloader/app daquela placa.
- **Criptografia de flash:** XTS-AES-128, chave de 256 bits em eFuse. O contador `SPI_BOOT_CRYPT_CNT` tem só **3 bits**: dá para **desligar a criptografia uma única vez** na vida do chip. A doc avisa: se ligar sem querer e gravar firmware "normal", a placa entra em **reinício infinito** ("soft-brick"); e **não pode faltar energia** na primeira cifragem.
- **Isso não é invencível:** o aviso oficial **AR2023-007** da Espressif (jan/2024) e o trabalho de Kévin Courdesses mostram que, com acesso físico, osciloscópio e "glitch" de tensão, dá para **burlar Secure Boot e criptografia de flash do ESP32-C3 e do ESP32-C6**. É difícil e caro, mas existe.

### 2.5 Dados no navegador do celular

- IndexedDB é separado **por site** (origem). Outro site não lê os dados do VAMIA.
- O Android cifra o armazenamento do celular quando ele está desligado/bloqueado após reinício. Mas, com o celular **desbloqueado na mão do ladrão**, ele abre o PWA e vê tudo, **a menos que** o VAMIA tenha a própria senha.
- Sem `navigator.storage.persist()`, o Chrome pode apagar dados se o celular ficar sem espaço. Com permissão concedida, não apaga.
- **WebAuthn PRF** (chave de acesso com digital): no Chrome Android com Gerenciador de Senhas do Google, permite **derivar uma chave de cifragem a partir da digital**, sem servidor (relatos de 2026; testar no seu celular).

### 2.6 GitHub público

- Desde 2023/2024, o GitHub tem **proteção de push grátis** para repositórios públicos: bloqueia o envio quando detecta chaves conhecidas (de serviços como AWS, Google etc.). Vem **ligada por padrão** para contas pessoais em repositórios públicos. **Mas** ela não reconhece uma chave "caseira" do VAMIA. Você ainda precisa do `.gitignore`.
- O site (GitHub Pages) **é o código do VAMIA**. Se alguém invadir sua conta do GitHub, publica um VAMIA falso que rouba sua chave. **Ativar 2FA no GitHub é a medida mais importante de todas.**

### 2.7 LGPD (Lei 13.709/2018)

- **Art. 4º, I:** a lei **não se aplica** a dados tratados por pessoa física "para fins exclusivamente particulares e não econômicos". Você usando os seus próprios óculos com seus dados = fora da LGPD.
- Mas, se um dia **vender**, **publicar dados** (ex.: gravações de voz no GitHub) ou tratar dados de **outras pessoas**, a lei passa a valer.
- **Art. 5º, II:** dado **biométrico** é dado **sensível** (proteção maior). Voz usada para **identificar** alguém pode ser considerada biométrica; a ANPD ainda discute critérios (nota técnica 2025).
- **Art. 6º:** 10 princípios: finalidade, adequação, **necessidade** (o mínimo de dados), livre acesso, qualidade, transparência, **segurança**, **prevenção**, não discriminação, responsabilização.
- Mesmo fora da LGPD, a Constituição (art. 5º, X) protege intimidade e imagem dos outros. Então: **nada de gravar escondido**.

---

## 3) Cálculos

**Cálculo 1 — Força do número de 6 dígitos.**
10⁶ = 1.000.000 opções ≈ 2²⁰ (20 bits).
- No legacy, o atacante testa tudo **depois**, no computador: 1 milhão de testes leva menos de 1 s. **Inútil.**
- No LESC com comparação numérica, ele precisa acertar **durante** o pareamento: chance de 1 em 1.000.000 por tentativa. E você vê o pareamento falhar. **Bom.**

**Cálculo 2 — Força da chave de 128 bits.**
2¹²⁸ ≈ 3,4 × 10³⁸ chaves. Testando 10¹² (um trilhão) por segundo:
3,4 × 10³⁸ ÷ 10¹² ÷ 31.560.000 s/ano ≈ **1 × 10¹⁹ anos**. Ninguém quebra por força bruta; ataques reais são roubar a chave.

**Cálculo 3 — Frase-senha do celular contra um ladrão com placa de vídeo.**
- Benchmark do hashcat numa RTX 4090: 2,66 milhões de testes/s no modo WPA (PBKDF2-SHA1, 4095 iterações × 2 blocos).
 → 2,66 × 10⁶ × 4095 × 2 ≈ 2,2 × 10¹⁰ iterações SHA-1 por segundo.
- SHA-256 é ~2,5× mais lento → ≈ 9 × 10⁹ iterações/s (estimativa, ordem de grandeza).
- OWASP recomenda PBKDF2-SHA256 com **600.000 iterações** → 9 × 10⁹ ÷ 600.000 ≈ **15.000 tentativas/s**.

| Senha | Opções | Tempo para testar tudo (1 placa) |
|---|---|---|
| PIN 4 dígitos | 10⁴ | **0,7 s** |
| PIN 6 dígitos | 10⁶ | **68 s** |
| 8 letras minúsculas aleatórias | 2,1 × 10¹¹ | ~5 meses |
| 4 palavras sorteadas de lista de 2048 | 1,8 × 10¹³ | ~38 anos |
| 5 palavras sorteadas de lista de 2048 | 3,6 × 10¹⁶ | ~78 mil anos |

Conclusão: **PIN não serve** para cifrar dados no navegador. Use **5 palavras sorteadas** (ex.: "gato-pneu-farol-cebola-trem"). No celular, as 600 mil iterações devem levar menos de 1 s no desbloqueio (medir no seu aparelho; se passar de 2 s, use 300 mil e uma palavra a mais).

**Cálculo 4 — Contador anti-repetição.**
Contador de 32 bits = 4.294.967.296 mensagens. A 50 mensagens/s sem parar: 2³² ÷ 50 ÷ 31.560.000 ≈ **2,7 anos**. Como a chave de sessão muda a cada conexão, nunca acaba.

**Cálculo 5 — Cabe no Bluetooth?**
Cada mensagem cifrada ganha: 4 bytes (contador) + 16 bytes (selo GCM) = **20 bytes extras**.
- MTU padrão 23 → sobram 20 bytes úteis → **não cabe nada!** Precisa negociar MTU maior.
- MTU 185 → 182 úteis − 20 = **162 bytes** de texto (11% de custo).
- MTU 247 → 224 bytes (8%). MTU 517 → 494 bytes (4%).
Alternativa se o MTU ficar pequeno: selo de 8 bytes (o Web Crypto aceita `tagLength: 64`), mais fraco mas aceitável para textos do HUD.

**Cálculo 6 — Custo de energia/tempo.**
100 bytes a 0,9 MB/s ≈ **0,11 ms** de processamento. Uma conexão BLE gasta milissegundos por evento de rádio. A criptografia é **desprezível** na bateria de 200 mAh.

**Cálculo 7 — Código de 6 dígitos no HUD.**
OLED 64×32. Fonte 8×8: 6 dígitos × 8 px = 48 px de largura. **Cabe** com folga, até em fonte 10 px de largura (60 px).

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### Modelo de ameaças (quem, o quê, como se defender)

| Ameaça | O que pode acontecer | Chance | Defesa proporcional | Custo |
|---|---|---|---|---|
| **Celular roubado desbloqueado** | Ler conversas, notas, finanças do VAMIA; mandar comandos aos óculos | Média/alta | Cofre com frase-senha (PBKDF2 600k + AES-GCM), trava após 5 min, SOS funciona travado, botão "esquecer óculos" | R$ 0 |
| **Celular roubado bloqueado** | Quase nada (Android cifra) | Média | Bloqueio de tela forte no Android | R$ 0 |
| **Óculos perdidos** | Alguém tenta parear com o próprio celular; lê a chave pela USB | Média | Modo pareamento só com os 2 botões por 3 s + confirmação no HUD; "esquecer óculos" no app troca a chave; os óculos **não guardam dados pessoais** (só a chave) | R$ 0 |
| **Estranho por perto** | Rastrear você pelo endereço Bluetooth; tentar parear; mandar mensagens falsas ao HUD | Baixa/média | Anúncio com nome genérico, só anunciar quando desconectado, endereço privado (RPA) se funcionar, lista de permitidos, LESC + chave do VAMIA | R$ 0 |
| **Site malicioso** | Pedir para você escolher os óculos na janela e mandar comandos | Baixa | Chave do VAMIA (o site não tem); comandos perigosos exigem botão físico | R$ 0 |
| **Conta GitHub invadida** | VAMIA falso publicado, rouba a chave | Baixa, mas **impacto enorme** | 2FA/chave de acesso no GitHub, sem scripts de terceiros, CSP | R$ 0 |
| **Chave vazada no repositório** | Qualquer um assina firmware ou fala com os óculos | Média (erro comum) | `.gitignore`, chave de assinatura fora do PC de uso diário, push protection | R$ 0 |
| **Atacante de laboratório com a placa** | Extrair firmware/chave com glitch | Muito baixa | Aceitar o risco (hobby); trocar a chave se perder os óculos | — |

### Recomendações em ordem de valor

**AGORA (R$ 0, só software) — "padrão seguro de fábrica":**

1. **2FA no GitHub** (app autenticador ou chave de acesso). Ganho: fecha o ataque de maior impacto. 10 minutos.
2. **Repositório sem segredos:** `.gitignore` com `*.pem`, `*.key`, `secrets.*`, `sdkconfig` local; nunca commitar gravações de voz suas ou de outras pessoas. Se uma chave vazar: **troque a chave** (apagar o commit não basta, o histórico fica).
3. **Bluetooth no firmware:**
   - "Secure Connections Only" (desligar legacy), **chave mínima de 16 bytes**, bonding ligado.
   - Capacidade de E/S = **DisplayYesNo** (o óculos tem tela e botão) → comparação numérica: o HUD mostra 6 números, o Android mostra os mesmos, você aperta o **botão direito** para confirmar. Se o Android insistir em passkey: número **aleatório a cada pareamento**, mostrado no HUD, nunca fixo no código.
   - Características de comando com permissão **cifrada + autenticada** (no NimBLE: flags tipo `READ_ENC | READ_AUTHEN`).
   - **Modo pareamento só manual** (2 botões por 3 s, janela de 60 s, máx. 1–2 aparelhos pareados).
   - Nome de anúncio genérico (ex.: "VT-3F"), sem seu nome. Parar de anunciar quando conectado.
   - **Testar** no seu celular: o Chrome abre a janela de pareamento ao tocar numa característica protegida? Se não, parear antes em Configurações → Bluetooth.
4. **Chave própria do VAMIA (camada de aplicação):**
   - No primeiro uso (logo após o pareamento confirmado), o PWA gera 16 bytes aleatórios com `crypto.getRandomValues` e envia aos óculos, que guardam na NVS.
   - A cada conexão: cada lado manda 8 bytes aleatórios; chave da sessão = HKDF(chave, aleatório1 + aleatório2).
   - Cada mensagem: AES-128-GCM, nonce = direção (1 byte) + contador (4 bytes) + zeros. O receptor **rejeita** contador repetido ou menor. Ganho: outro app/site do mesmo celular não consegue mandar nada; gravações antigas não podem ser repetidas.
5. **Comandos perigosos pedem o dedo:** atualizar firmware, apagar tudo, trocar chave → só com aperto de botão físico nos óculos. Ganho: nem um VAMIA invadido faz isso sozinho.
6. **Firmware assinado (sem queimar eFuses):** gerar um par de chaves ECDSA P-256 (ou Ed25519) **fora do repositório** (num pendrive, com cópia). A chave pública vai no firmware; antes de trocar de partição OTA, o óculos confere a assinatura. Ligar o **rollback** do ESP-IDF (se a versão nova não confirmar que está boa, volta à anterior). Ganho: ninguém instala firmware falso por Bluetooth; zero risco de tijolar. (Pela USB ainda dá para regravar — e isso é **bom** no protótipo.)
7. **Cofre no celular:** frase-senha de 5 palavras → PBKDF2-SHA256 600.000 iterações + sal aleatório → chave AES-GCM **não exportável** que cifra uma "chave de dados". Trava após 5 min. **SOS e lanterna funcionam com o cofre travado** (segurança nunca pode impedir pedir ajuda). Pedir `navigator.storage.persist()`. Exportar backup **cifrado**. Avisar na tela: "Se esquecer a frase, os dados se perdem — não há servidor".
8. **PWA sem portas abertas:** nada de scripts de CDN; tudo no próprio repositório. CSP via `<meta>` (o GitHub Pages não deixa configurar cabeçalhos). Nunca usar `innerHTML` com texto vindo de voz, arquivos ou dos óculos (use `textContent`). Ganho: evita injeção de código.
9. **HUD que não machuca:** limitar no firmware piscadas a **no máximo 3 por segundo** (regra WCAG 2.3.1 contra crises fotossensíveis) e brilho máximo, mesmo que chegue um comando estranho. Ganho: segurança física do usuário.
10. **Privacidade dos outros:** os óculos não têm câmera — ótimo, mantenha assim. Se um dia gravar áudio, indicar no HUD e com LED visível; nunca identificar estranhos.

**DEPOIS (upgrade barato ou grátis):**

- **Troca de chaves X25519 no próprio VAMIA** (Web Crypto já tem desde o Chrome 133; mbedTLS tem no ESP32) + código de 6 dígitos no HUD. Ganho: segurança mesmo se o Bluetooth do celular parear mal ou tiver falha tipo BLESA.
- **Desbloqueio por digital** via WebAuthn PRF (Gerenciador de Senhas do Google). Ganho: cofre forte sem digitar frase toda vez. Manter a frase como reserva.
- **Endereço privado (RPA)** no BLE. Relatos de fórum mostram dificuldades com NimBLE em alguns ESP32; testar. Ganho: estranhos não rastreiam seus óculos.
- **Cifragem da NVS por HMAC** (ESP-IDF 5.1+ em chips com periférico HMAC, como o C6): queima só um bloco de chave em eFuse, **não impede regravar pela USB**. Ganho: quem achar os óculos não lê a chave facilmente. Conferir na doc da sua versão do ESP-IDF antes (eu não consegui abrir a página oficial).
- **Placa reserva:** XIAO ESP32-C6 custa cerca de US$ 5,20 na Seeed (lançamento, 2024) / US$ 7,29 na RobotShop (com tarifas EUA). Trazendo ao Brasil, some frete e impostos de importação (Remessa Conforme: 20% de II até US$ 50 + ICMS estadual de ~17–20%), algo como **R$ 45–70** (estimativa, dez/2026). Útil se quiser **testar** Secure Boot numa placa que pode estragar.

---

## 5) O que é ficção ou caro demais, e por quê

- **"Imparável / impossível de hackear":** não existe. Até o modo mais forte do ESP32-C6 foi burlado com acesso físico (AR2023-007). O objetivo realista é: **caro demais para valer a pena** atacar você.
- **Secure Boot + criptografia de flash em modo release no protótipo:** não vale agora. São eFuses **irreversíveis**; erro = placa morta (perde ~R$ 50–70 e dias de trabalho). E não protege contra quem tem laboratório. Deixe para um produto final, testado numa placa reserva.
- **JARVIS que "contra-ataca" hackers / derruba o sinal de quem chega perto:** atacar dispositivos alheios é crime (Lei 12.737/2012) e bloquear sinais (jammer) é proibido pela Anatel. **Não faz parte deste projeto.** A alternativa segura é **detectar e avisar**: o VAMIA pode mostrar no HUD "tentativa de pareamento recusada".
- **Reconhecer rostos de estranhos / rastrear pessoas:** fora dos limites (privacidade, LGPD art. 5º II para biometria quando não é uso pessoal, Constituição art. 5º X). Alternativa: lembretes com nomes que **você** digitou.
- **Chip de segurança dedicado (ex.: ATECC608):** é barato (~US$ 1), mas ocupa espaço, gasta energia e soldagem; o C6 já tem HMAC/AES no chip. Ganho pequeno para hobby.
- **"Criptografia quântica" ou "pós-quântica" nos óculos:** pós-quântica (ML-KEM) só existe em teste nos navegadores e não muda nada contra os riscos reais (celular roubado, chave vazada).
- **ChaCha20-Poly1305 agora:** bom algoritmo, mas o Chrome estável ainda não tem; AES-GCM resolve igual.

---

## 6) Fontes (URLs)

- Bluetooth SIG — Pairing part 4 (LE Secure Connections): https://bluetooth.com/blog/bluetooth-pairing-part-4
- Mike Ryan, crackle (quebra de pareamento legacy): https://github.com/mikeryan/crackle/
- On the (In)security of BLE Secure Connections Only Mode: https://arxiv.org/pdf/1908.10497
- KNOB (BLE key negotiation), Antonioli et al.: https://eprint.iacr.org/2019/933
- BLESA, USENIX WOOT'20: https://www.usenix.org/conference/woot20/presentation/wu
- SweynTooth (inclui ESP32): https://asset-group.github.io/disclosures/sweyntooth/ e https://us-cert.cisa.gov/ics/alerts/ics-alert-20-063-01
- CVE-2020-26558 (passkey entry): https://nvd.nist.gov/vuln/detail/CVE-2020-26558
- ESP32-C6 — tabela de recursos BLE (LE Secure Connections): https://docs.espressif.com/projects/esp-idf/en/v5.3.6/esp32c6/api-guides/ble/ble-feature-support-status.html
- NimBLE Security: https://mynewt.apache.org/latest/network/ble_sec.html
- NimBLE identidade/privacidade: https://mynewt.apache.org/latest/network/ble_hs/ble_hs_id.html ; relato RPA: https://esp32.com/viewtopic.php?p=154136
- Web Bluetooth — status de implementação: https://github.com/WebBluetoothCG/web-bluetooth/blob/main/implementation-status.md
- W3C — pareamento implícito (2021): https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2021Jul/0011.html ; PIN no Android (2019): https://lists.w3.org/Archives/Public/public-web-bluetooth-log/2019May/0001.html
- Chrome — Web Bluetooth: https://developer.chrome.com/docs/capabilities/bluetooth
- Chrome — cifragem no cliente com WebCrypto: https://developer.chrome.com/docs/modern-web-guidance/guides/security/client-side-encryption
- X25519 no Chrome 133 (Intent to Ship): https://groups.google.com/a/chromium.org/g/blink-dev/c/A7lbRONS1lY ; Igalia: https://blogs.igalia.com/jfernandez/?p=1913
- Edge — origin trial (ChaCha20-Poly1305, ML-KEM): https://developer.microsoft.com/microsoft-edge/origin-trials/trials/f5dbdb03-9776-4ee2-9560-4d68733c7531
- Benchmark cripto ESP32-C6 (Oryx): https://oryx-embedded.com/benchmark/espressif/crypto-esp32-c6.html ; wolfSSL: https://www.wolfssl.com/espressif-risc-v-hardware-accelerated-cryptographic-functions-up-to-1000-faster-than-software/
- Datasheet ESP32-C6: https://www.espressif.com/sites/default/files/documentation/esp32-c6_datasheet_en.pdf
- ESP-IDF Secure Boot v2 (fonte da doc): https://github.com/espressif/esp-idf/blob/master/docs/en/security/secure-boot-v2.rst
- ESP-IDF Flash Encryption (fonte da doc): https://github.com/espressif/esp-idf/blob/master/docs/en/security/flash-encryption.rst
- Espressif AR2023-007 (C3/C6): https://www.espressif.com/sites/default/files/advisory_downloads/AR2023-007%20Security%20Advisory%20Concerning%20Bypassing%20Secure%20Boot%20and%20Flash%20Encryption%20using%20CPA%20and%20FI%20attack%20on%20ESP32-C3%20and%20ESP32-C6%20EN.pdf
- Courdesses (C3/C6): https://www.hackster.io/news/kevin-courdesses-breaks-the-esp32-v3-esp32-c3-and-esp32-c6-wide-open-with-a-side-channel-attack-93af376b63ca
- NIST SP 800-38D e revisão: https://csrc.nist.gov/pubs/sp/800/38/d/r1/iprd ; análise de nonces GCM: https://eprint.iacr.org/2024/1111.pdf
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- Benchmark hashcat RTX 4090 (modo 22000): https://hashcat.net/forum/post-63595.html
- Persistent storage (web.dev): https://web.dev/articles/persistent-storage ; MDN cotas: https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- WebAuthn PRF (Chrome): https://groups.google.com/a/chromium.org/g/blink-dev/c/iTNOgLwD2bI ; guia Corbado: https://www.corbado.com/blog/passkeys-prf-webauthn
- GitHub push protection: https://github.blog/changelog/2024-03-11-secret-scanning-and-push-protection-are-enabled-by-default-on-new-public-repositories/ e https://docs.github.com/en/code-security/concepts/secret-security/about-push-protection
- LGPD (texto compilado): https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm
- ANPD — dados biométricos (tomada de subsídios): https://www.gov.br/participamaisbrasil/ts-dados-biometricos ; nota técnica 23/2025: https://www.gov.br/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes/ts-01-2025/nota-tecnica-no-23-2025-con1-cgn-anpd.pdf
- WCAG 2.3.1 (três flashes): https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html
- Preço XIAO ESP32-C6: https://linuxgizmos.com/seeed-studio-xiao-esp32c6-with-matter-support-starts-at-5-20/ ; https://www.robotshop.com/products/seeed-studio-xiao-esp32c6-dual-core-risc-v-iot-board-w-wi-fi-6-ble-50
