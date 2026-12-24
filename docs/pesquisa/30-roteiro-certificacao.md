# 30 — Do protótipo ao produto "nível Stark": roteiro, custos e papelada no Brasil

> Pesquisa feita em 23/12/2026. Câmbio usado nas contas: **US$ 1 = R$ 5,20** (a cotação ficou entre R$ 5,00 e R$ 5,20 de julho a outubro de 2026; confira no dia da compra). Os preços chineses estão em dólar porque é assim que as fábricas cobram.

## 1) Resumo em 5 linhas

1. Enquanto o VAMTECH for **só seu** (uso pessoal, sem vender), quase não há papelada. Basta usar um rádio de fábrica, sem mexer na antena nem na potência.
2. O caminho técnico realista tem 3 passos: **v1** (XIAO, ≤ R$ 100) → **v2** (ESP32-S3 ou nRF5340, microfone, tela melhor, R$ 250–500) → **v3** (placa própria feita na JLCPCB, R$ 900–1.100 por 5 placas já com impostos).
3. Para **vender**, a Anatel é obrigatória. Um módulo de rádio já homologado **ajuda, mas não dispensa** a certificação do óculos: conte com uns **R$ 5 mil a R$ 15 mil** e de 1 a 3 meses.
4. Molde de injeção só vale a pena acima de **~250 a 300 armações**. Abaixo disso, imprimir (PETG em casa ou nylon MJF) sai mais barato.
5. A marca **"VAMTECH" no INPI custa R$ 440 por classe** para pessoa física (taxa de R$ 880 com 50% de desconto) e vale 10 anos. É o melhor "seguro" barato do projeto.

## 2) O que existe de verdade (com números)

### 2.1 Anatel (rádio: Bluetooth e Wi-Fi)
- Bluetooth e Wi-Fi são "**radiação restrita**" (Resolução 680/2017 e Ato 14.448/2017). A regra geral (Resolução 715/2019) diz que nenhum produto de telecom pode ser **vendido nem usado** no Brasil sem homologação.
- **Taxa da Anatel: R$ 0.** Ela foi zerada em 2019/2020. O custo de verdade é o do **OCD** (a certificadora) e do **laboratório**.
- Quanto custa certificar um produto Bluetooth simples: as consultorias falam em **R$ 5.000 a R$ 15.000** (para um fone TWS simples, R$ 6.000 a R$ 10.000). Um celular fica entre R$ 100 mil e R$ 300 mil, mas esse não é o seu caso. Prazo: de 30 a 60 dias para aparelho simples, mais o tempo que a própria Anatel leva (16 a 30 dias).
- **Módulo pré-certificado ajuda?** Sim, mas **não dispensa**. A Espressif tem certificados Anatel para o **ESP32-S3-WROOM-1**, o **ESP32-C6-MINI-1**, o **ESP32-C6-WROOM-1** e outros. Mesmo assim, os próprios certificados dizem que o produto final precisa de homologação para ser vendido. O Ato 4.083/2020 deixa **aproveitar os relatórios** do módulo, o que diminui os testes e o preço. O manual do óculos também precisa avisar que ele "incorpora produto homologado pela Anatel".
- **Atenção:** as placas **Seeed XIAO** (C6, S3, nRF52840) usam o chip solto na placa, não um módulo certificado. **Não achei certificado Anatel das placas XIAO.** Para vender um dia, o certo é trocar por um **módulo com certificado** (por exemplo ESP32-S3-MINI/WROOM ou ESP32-C6-MINI-1).
- **Uso próprio:** existe uma "declaração de conformidade" gratuita para pessoa física, mas ela foi pensada para **aparelhos importados**. Não achei regra específica para quem **monta o próprio aparelho**. Na prática, a fiscalização da Anatel mira quem vende ou importa em quantidade.

### 2.2 INMETRO (bateria de lítio)
- **Não achei regra do INMETRO** que obrigue certificar uma bateria pequena de óculos ou de outro vestível. A norma mais próxima (Anatel, Resolução 481/2007) vale para **baterias de celular**.
- Mesmo sem obrigação, o mercado e as transportadoras pedem: bateria com **circuito de proteção (PCM)**, laudo **UN 38.3** (para transporte) e, de preferência, **IEC 62133-2**. Peça esses documentos ao vendedor da bateria.
- **Correios:** aparelho com bateria **instalada** pode ir por transporte terrestre (até 100 Wh por bateria). **Bateria solta é proibida.** O Sedex às vezes recusa até a bateria instalada.

### 2.3 ANVISA (saúde)
- Se você **anunciar** o óculos como algo de saúde ("detecta queda de idoso", "monitora o coração", "ajuda quem enxerga pouco"), ele pode virar **dispositivo médico**. Aí entram a RDC 751/2022 (classes de risco) e a RDC 657/2022 (software como dispositivo médico). Isso exige empresa, responsável técnico e registro: é caro e demorado.
- **Saída segura:** chame o SOS de "**aviso de emergência pessoal**" e **não prometa salvar vidas nem diagnosticar nada**.

### 2.4 Lei do consumidor (CDC) e responsabilidade
- Quem **vende com frequência** vira "fornecedor" (CDC, art. 3º). O **fabricante responde pelo dano mesmo sem ter culpa** (art. 12). Exemplo: a bateria esquenta e queima o rosto de alguém.
- **Prazos:** o cliente tem **90 dias** para reclamar de defeito em produto durável (art. 26). Em venda pela internet, ele pode **desistir em 7 dias** (art. 49). O manual precisa estar **em português** (art. 31).
- **Dar de presente:** em geral o CDC não se aplica, porque não há venda. Mas o Código Civil continua valendo: quem causa dano por **descuido** pode ter que indenizar (arts. 186 e 927). Então, mesmo para presentear, garanta o básico de segurança.
- **Lixo eletrônico:** quem fabrica ou importa eletrônicos para vender entra na logística reversa (Lei 12.305/2010 e Decreto 10.240/2020).
- **Empresa:** "fabricação de equipamentos eletrônicos" **provavelmente não pode ser MEI**; o mais provável é precisar de uma ME. Confirme com um contador. O teto do MEI é de R$ 81 mil por ano.

### 2.5 LGPD (dados pessoais)
- Uso **só pessoal e sem fins econômicos** fica **fora da LGPD** (art. 4º, I).
- Se um dia vender, o desenho atual da VAMIA (**tudo no aparelho, sem servidor**) é uma enorme vantagem: você não guarda dados de ninguém.
- **Câmera:** **não** recomendo. Ela traz risco de gravar outras pessoas sem saberem. Se um dia tiver câmera, coloque um **LED de gravação impossível de desligar**, sem reconhecimento de rosto de estranhos.

### 2.6 Marca e patente (INPI)
- A **tabela nova do INPI** (Portaria MDIC 110/2025, em vigor desde agosto de 2025) criou uma **taxa única** para marca. Ela já inclui os 10 primeiros anos: **R$ 880 por classe** (com especificação pré-aprovada) ou **R$ 1.720** (com texto livre). **Pessoa física paga 50%: R$ 440 por classe.** Quem é baixa renda (CadÚnico) ou PcD pode ter até 100% de desconto.
- Classe certa para óculos inteligentes e software: **classe 9**. Se um dia oferecer serviço de software, a **classe 42** também.
- **Antes de pagar, pesquise "VAMTECH" e "VAMIA" na busca do INPI** (busca.inpi.gov.br). Eu não fiz essa busca, para não expor o nome do projeto.
- **Patente:** é cara (com advogado, normalmente alguns milhares de reais) e exige **novidade**. Publicar o projeto na internet conta contra você. A lei (LPI, art. 12) dá **12 meses de "período de graça"** depois que você mesmo divulga. Para a **aparência** do óculos existe o **desenho industrial**, que dá 180 dias de graça. **O software já é seu por direito autoral** (Lei 9.609/98); registrar é opcional.

### 2.7 Fabricação: placas e armações
- **JLCPCB, montagem "Economic":** taxa de preparação de **~US$ 8**, estêncil de **US$ 1,50**, **US$ 0,0017 por solda**, mais uma taxa para cada peça "estendida" (fora do estoque básico). Vale para lotes de 2 a 50 placas.
- **Placa flexível (flex):** a partir de **US$ 2 por 5 peças** (promoção; 2 camadas, até 10×10 cm). Outros textos da própria JLCPCB falam em ~US$ 25.
- **Impostos de importação em 2026:** a MP 1.357/2026, sancionada em setembro de 2026, **zerou o imposto federal em compras de até US$ 50** de lojas do **Remessa Conforme**. Acima disso, a alíquota efetiva pode cair para **até 30%**. O **ICMS (17% a 20%) continua.** **Não achei confirmação de que a JLCPCB está no Remessa Conforme.** Por isso, faço as contas com dois cenários: 30% e 60%.
- **Molde de injeção:** um molde de alumínio de uma cavidade custa de **US$ 1.500 a US$ 5.000** e aguenta de 1.000 a 10.000 peças (outra fonte fala em até 50.000). Um molde de aço custa US$ 15.000 ou mais.
- **Impressão em nylon MJF (JLC3DP):** **US$ 0,275 por grama** (preço de 2025).

### 2.8 Peças para v2 e v3 (preços de referência)
- XIAO ESP32S3 Plus: **US$ 7,99**. XIAO nRF52840 Plus: **US$ 10,40**. XIAO nRF52840 Sense Plus (com microfone): **US$ 16,40** (preços de lançamento, jan/2025).
- **Microtelas OLED de verdade:** Sony ECX336C (0,23", 640×400), só sob orçamento. Sony 0,71" Full HD: **US$ 235**. Sony 0,44" Full HD: amostra a **~US$ 278**. Ou seja, uma tela "de cinema" no olho custa **mais que o óculos inteiro**.

## 3) Cálculos

### 3.1 Quanto custa a placa própria (v3) na JLCPCB
Suposições (são **estimativas**; confirme no orçamento online com seus arquivos): placa de 4 camadas com ~150 soldas, 1 flex, 6 tipos de peça "estendida" a US$ 3 cada, peças a ~US$ 9 por placa (módulo ESP32-S3, sensor de movimento (IMU), microfone, carregador e passivos), frete de US$ 20.

**Lote de 5 placas:**
- Placa US$ 8 + flex US$ 5 + preparação US$ 8 + estêncil US$ 1,50 + soldas (150 × 5 × 0,0017 = US$ 1,28) + peças estendidas US$ 18 + peças US$ 45 + frete US$ 20 = **US$ 106,80**.
- Imposto (o ICMS é calculado "por dentro", por isso a divisão por 0,82):
  - Cenário de 30%: 106,8 × 1,30 ÷ 0,82 = **US$ 169 ≈ R$ 880**, ou seja, **R$ 176 por placa**.
  - Cenário de 60%: 106,8 × 1,60 ÷ 0,82 = **US$ 208 ≈ R$ 1.083**, ou seja, **R$ 217 por placa**.

**Lote de 50 placas** (as taxas fixas se dividem por mais placas):
- Total ≈ US$ 510. Com impostos, de **R$ 4.200 a R$ 5.200**, ou seja, **R$ 84 a R$ 104 por placa**.

**Conclusão:** só a placa já passa do orçamento de R$ 100. A v3 é um passo para **depois**.

### 3.2 Molde de injeção ou impressão 3D?
- Molde para frente + 2 hastes ≈ **US$ 4.500 = R$ 23.400**. Cada armação injetada custa ~**R$ 8**.
- **Comparando com MJF:** 25 g × US$ 0,275 + US$ 3 de frete = US$ 9,90. Com impostos (×1,95), fica em ~**R$ 100 por armação**. Ponto de empate: 23.400 ÷ (100 − 8) ≈ **254 armações**.
- **Comparando com PETG em casa:** material ~R$ 6 + 4 horas de trabalho a R$ 20/h = **R$ 86**. Ponto de empate: 23.400 ÷ (86 − 8) ≈ **300 armações**.
- **Conclusão:** **molde só a partir de ~300 unidades.**

### 3.3 Diluir o custo da Anatel
R$ 5.000 a R$ 15.000 divididos por:
- **10 unidades:** R$ 500 a R$ 1.500 por óculos (inviável);
- **100 unidades:** R$ 50 a R$ 150 por óculos;
- **1.000 unidades:** R$ 5 a R$ 15 por óculos.

**Vender menos de ~100 unidades não paga a certificação.**

### 3.4 Bateria
- 200 mAh × 3,7 V = **0,74 Wh**. É 135 vezes menor que o limite de 100 Wh: bem pequena, o que facilita o transporte.
- Considerando 80% de carga útil, sobram 160 mAh. Duração com a tela (HUD) ligada (consumos estimados):
  - ESP32-C6 (~20 mA): **~8 h**;
  - ESP32-S3 (~25 mA): **~6,4 h**;
  - nRF5340 (~12 mA): **~13 h**;
  - mandando áudio para o celular sem parar (~60 mA): **~2,7 h**.

### 3.5 Áudio pelo Bluetooth (v2 com microfone)
- Voz a 16 kHz com 16 bits = **256 kbps**. Comprimida com ADPCM (4 bits) = **64 kbps**. Isso cabe no Bluetooth comum (GATT) que o Chrome do Android aceita pelo Web Bluetooth.
- O "LE Audio" do nRF5340 **não funciona pelo navegador**.

### 3.6 Fio passando pela dobradiça
- Uso estimado: abrir e fechar 10 vezes por dia × 365 dias × 3 anos ≈ **11.000 dobras**.
- Regra de flex "dinâmico": raio de curva de 100 vezes a espessura (1 camada) ou 150 vezes (2 camadas). Com flex de 0,1 mm, dá raio de **10 mm**; com 0,2 mm, dá **30 mm**. **Não cabe numa dobradiça de óculos.**
- **Solução v2:** deixe tela, ótica e placa **na parte da frente**, antes da dobradiça. Passe só **2 ou 3 fios finos de silicone** (bateria + e −) até a bateria na haste.
- **Solução v3:** flex de 1 camada **enrolado em volta do pino** da dobradiça, como uma mola de relógio. **Teste de verdade com 11.000 dobras** antes de confiar.

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

| Ordem | O quê | Quando / custo | Ganho esperado |
|---|---|---|---|
| 1 | Manter **uso pessoal**: sem vender e sem câmera; rádio de fábrica sem mexer na antena | Agora, grátis | Zero papelada, zero risco jurídico |
| 2 | Comprar bateria **com proteção (PCM)** e laudo UN 38.3; colocar fusível ou PTC | Agora, +R$ 5–10 | Menos risco de queimadura: o maior risco real |
| 3 | Desenho com **só 2–3 fios na dobradiça** (eletrônica na frente) | Agora, grátis | Óculos que não quebra no fio |
| 4 | Pesquisar e **registrar "VAMTECH" na classe 9** no INPI | Quando quiser, R$ 440 | Ninguém registra seu nome antes de você |
| 5 | Não divulgar detalhes que você queira patentear; anotar a **data da primeira publicação** (12 meses de graça) | Grátis | Mantém viva a chance de patente |
| 6 | **v2:** XIAO ESP32S3 ou nRF52840 Sense (microfone) + tela 0,42"–0,66" mono + áudio ADPCM até o celular | Mais tarde, R$ 250–500 | A VAMIA ouve direto do óculos; nRF dá ~2× mais bateria |
| 7 | **v3:** placa própria com **módulo certificado pela Anatel** (ESP32-S3-MINI/WROOM ou C6-MINI-1) + armação em MJF | 9–24 meses, R$ 1.000–3.000 (5–10 unidades) | Fica com cara de produto; prepara a certificação |
| 8 | Se quiser vender: **ME + contador + OCD (Anatel) + manual em PT + garantia + logística reversa** | Só com ≥ 100 pedidos, R$ 10–30 mil | Venda legal |

**Linha do tempo e orçamento por etapa**

| Etapa | Prazo | Orçamento | Papelada |
|---|---|---|---|
| v1 (XIAO C6, OLED 64×32, PETG) | 0–3 meses | ≤ R$ 100 | Nenhuma (uso pessoal) |
| v2 (S3/nRF, microfone, tela melhor) | 3–9 meses | R$ 250–500 | Nenhuma; marca no INPI opcional (R$ 440) |
| v3 (placa própria + flex/fios, 5–10 unidades) | 9–24 meses | R$ 1.000–3.000 | Marca; presentear só com segurança básica |
| Lote piloto à venda (100 unidades, impressão MJF) | +6–12 meses | R$ 25–50 mil (placas ~R$ 10 mil, armações ~R$ 10 mil, Anatel R$ 5–15 mil, empresa e contador) | Anatel, CDC, ME, logística reversa, nota fiscal |
| Produto em série (1.000+ unidades, molde) | anos | R$ 100 mil ou mais (moldes R$ 25–50 mil) | Tudo acima, mais seguro de responsabilidade civil |

## 5) O que é ficção ou caro demais, e por quê

- **"Óculos do Tony Stark" com tela colorida grande e nítida:** microtelas Full HD custam de **US$ 235 a US$ 278 só a tela**. As microLED usadas nos óculos comerciais não são vendidas para hobby. Para este orçamento, isso é ficção.
- **Vender sem Anatel:** é proibido. A Anatel apreende produtos (mais de 600 mil itens de TI irregulares autuados só em 2023).
- **Patente mundial:** custa dezenas de milhares de reais por país. Não vale para um hobby.
- **Molde de injeção agora:** R$ 23 mil para menos de 300 peças. Não compensa.
- **Prometer saúde ou "salvar vidas" com o SOS:** traz a ANVISA e um risco jurídico alto.
- **Câmera que reconhece rostos de estranhos ou grava escondido:** é vigilância que fere a privacidade dos outros (LGPD e Código Civil). **Fora do projeto, por segurança e por lei.**
- **Aumentar a potência ou a antena do rádio para ter "alcance universal":** invalida a homologação, é ilegal e gasta a bateria.

## 6) Fontes (URLs)

**Anatel**
- https://www.gov.br/pt-br/servicos/homologar-produtos-de-telecomunicacoes-anatel
- https://www.espressif.com/sites/default/files/ESP32-S3-WROOM-1%20Anatel%20Certification.pdf
- https://documentation.espressif.com/ESP32-C6-MINI-1%20ANATEL%20Certification.pdf
- https://www.espressif.com/sites/default/files/ESP32-C3-WROOM-02%20ANATEL%20Certification.pdf
- https://yescert.com.br/blog/anatel/modulos-iot-2026-wifi-bluetooth-zigbee-lora-reaproveitamento/
- https://yescert.com.br/blog/anatel/quanto-custa-a-homologacao-anatel-guia-completo-de-custos/
- https://abcpcertificacao.com.br/blog/custo-prazo-homologacao-anatel/
- https://techinbrazil.com/anatel-homologation-of-rf-modules
- https://tecnoblog.net/312371/anatel-fim-taxa-homologacao-fabricantes-usuarios/
- https://tecnoblog.net/noticias/homologar-um-unico-celular-no-brasil-pode-custar-r-300-mil-entenda-custo/
- https://www.gov.br/anatel/pt-br/regulado/outorga/radioamador-e-radio-cidadao/homologacao-para-radioamador
- https://www.legisweb.com.br/legislacao/?id=383825 (Resolução 715/2019)
- https://www.datacenterdynamics.com/br/not%C3%ADcias/fiscalizacao-da-anatel-ja-autuou-mais-de-600-mil-produtos-de-ti-irregulares-em-2023/

**Bateria, Correios e INMETRO**
- https://www.legisweb.com.br/legislacao/?id=106405 (Resolução Anatel 481/2007, baterias de celular)
- https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/agenda-regulatoria/Agenda_Regulatoria_Dconf_20262027.pdf
- https://tecnoblog.net/noticias/correios-celulares-baterias-sedex/
- https://www.loggi.com/conteudos/logistica/o-que-nao-enviar-pelos-correios/

**ANVISA**
- https://www.gov.br/anvisa/pt-br/assuntos/produtosparasaude/temas-em-destaque/arquivos/2024/rdc-657-2022-en.pdf
- https://cbr.org.br/wp-content/uploads/2024/02/RDC-ANVISA-de-2022-no-751_Classificacao-de-risco-regimes-de-notificacao-e-registro-os-requisitos-de-rotulagem-e-instrucoes-de-uso-de-dispositivos-medicos.pdf

**Consumidor, empresa e lixo eletrônico**
- https://www.procon.sc.gov.br/wp-content/uploads/2024/07/CDC.pdf
- https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/decreto/D10240.htm
- https://www.contabilizei.com.br/contabilidade-online/atividades-mei-tabela/

**INPI**
- https://www.gov.br/inpi/pt-br/servicos/custos-e-pagamento/NovaTabeladeRetribuiesINPI_MARCAS_Final_20_dez_25.pdf
- https://www.gov.br/inpi/pt-br/servicos/patentes/NovaTabeladeRetribuiesINPI_Patentes_20_dez_25.pdf
- https://www.migalhas.com.br/depeso/440460/a-nova-taxa-unica-do-inpi-pros-e-contras-apos-a-mudanca-na-tabela

**Impostos de importação**
- https://www12.senado.leg.br/noticias/materias/2026/05/13/medida-provisoria-zera-taxa-das-blusinhas-para-importacoes-de-ate-us-50
- https://www.legisweb.com.br/noticia/?id=34385
- https://www.infomoney.com.br/economia/dou-extra-traz-mp-que-isenta-tributacao-para-compras-internacionais-ate-us-50/

**Placas (JLCPCB) e flex**
- https://jlcpcb.com/help/article/pcb-assembly-price
- https://jlcpcb.com/help/article/PCB-Assembly-FAQs
- https://jlcpcb.com/blog/flexible-pcb-cost
- https://jlcpcb.com/help/article/customs,-duties-and-taxes
- https://jlcpcb.com/blog/flex-pcb-bend-radius
- https://resources.altium.com/p/comparing-static-and-dynamic-flex-pcb-design-mechanical-considerations

**Armações: impressão 3D e molde**
- https://jlc3dp.com/blog/drastic-material-price-cuts-and-adjusted-post-processing-service-fees
- https://3dprint.com/268013/making-injection-molding-cost-effective/
- https://www.xometry.com/resources/molding-casting-and-more/3d-printing-vs-injection-molding-breakeven
- https://industrialmonitordirect.com/blogs/knowledgebase/low-volume-injection-molding-vs-3d-printing-quantity-break-point
- https://www.haizol.com/blog/low-volume-injection-molding

**Peças e telas**
- https://linuxgizmos.com/seeedstudio-unveils-xiao-plus-series-with-expanded-io-and-enhanced-connectivity/
- https://framos.com/products/microdisplays/ecx336c-23552/
- https://reach.dog/shop/screensmodule/products/micro-oled-0-71-display-module-1920x1080-2400nits
- https://oled-info.com/sony-launches-new-10000-nits-044-inch-fhd-oled-microdisplay-worlds-brightest

**Câmbio**
- https://www.suno.com.br/analitica/moedas

> **Limites desta pesquisa:**
> - O www.dhl.com estava bloqueado na rede desta sessão.
> - Não consegui ler o texto oficial do Ato 4.083/2020 nem as tabelas de patente do INPI.
> - Não confirmei se a JLCPCB está no Remessa Conforme.
> - Os preços de certificação vêm de consultorias, que têm interesse comercial.
>
> Antes de gastar, peça orçamento a 2 OCDs e confira a tabela vigente do INPI.
