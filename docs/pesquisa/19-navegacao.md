# 19 — Navegação no HUD sem API de mapa paga

> Pesquisa feita em dezembro de 2026. Os cálculos estão na seção 3 e foram conferidos com um script pequeno em Python.
> Alguns sites oficiais (Geofabrik, OSM Foundation, GraphHopper) estavam bloqueados na rede desta pesquisa. Nesses casos usei os trechos que aparecem na busca e páginas espelho, e deixei isso marcado.

---

## 1) Resumo em 5 linhas

1. Dá para ter navegação a pé **100% no celular, sem servidor e sem pagar nada**: você prepara uma vez, no PC, um arquivo pequeno com as ruas da sua cidade (dados do OpenStreetMap) e o próprio app calcula a rota (algoritmo A*).
2. O arquivo fica pequeno: cerca de **0,3 MB (compactado) para uma cidade média e uns 4 MB para São Paulo inteira**. Calcular uma rota leva uns 0,2 s no celular.
3. Os serviços de rota grátis da internet (OSRM, GraphHopper, Valhalla, openrouteservice) **não servem para a regra "sem servidor"**: são servidores de terceiros, têm limites, pedem chave ou proíbem uso de produto, e recebem sua localização.
4. O GPS do celular erra **5 a 10 m em rua aberta e 10 a 30 m (ou mais) entre prédios**. A bússola do celular erra **10 a 30°** na rua. Por isso uma seta "grudada no mundo" (AR de verdade) **não funciona** num visor que só cobre ~17° de largura.
5. O desenho certo para o VAMTECH é: **ícone de manobra + distância** (não precisa de bússola nenhuma), e só como extra uma seta de direção com 4 ou 8 posições, corrigida pelo rumo da própria rua. Só a pé. Nunca dirigindo.

---

## 2) O que existe de verdade (com números)

### 2.1 Dados de mapa: OpenStreetMap (OSM)
- O OSM é um mapa livre feito por voluntários. Os dados são grátis, mas têm licença **ODbL 1.0**.
- O que a licença pede, em palavras simples:
  - **Crédito**: quem vê a navegação precisa ser avisado de que os dados vêm do OSM. O texto comum é **"© OpenStreetMap contributors"**, perto do mapa ou onde as pessoas esperam ver créditos (tela "Sobre", tela da rota).
  - **Compartilhar igual (share-alike)**: se você **publica** um banco de dados derivado (por exemplo, o arquivo de ruas da sua cidade que vai no GitHub Pages), ele precisa continuar sob a ODbL. Uso só interno não ativa isso.
  - **Obra produzida** (uma imagem, uma seta, uma instrução de voz) pode ter a licença que você quiser, mas precisa do crédito.
- Para baixar os dados: a Geofabrik oferece arquivos por país e por região (o Brasil é dividido em norte, nordeste, centro-oeste, sudeste e sul). A América do Sul inteira tem 3,9 GB. Os dados de lá também são ODbL.
- Os servidores de mapa do OSM (tile.openstreetmap.org) **proíbem baixar a cidade para usar offline**. Quem fizer isso é bloqueado sem aviso. Ou seja: para ter mapa offline, é preciso gerar seus próprios arquivos (por exemplo, PMTiles do Protomaps: uma cidade fica entre alguns MB e ~80 MB; Berlim inteira deu 84 MB).

### 2.2 Motores de rota que rodam no navegador
- **OSRM, Valhalla e GraphHopper** são os motores famosos, mas foram feitos para rodar em servidor:
  - OSRM: C++, sem versão para navegador.
  - Valhalla: existe uma tentativa de versão WebAssembly (projeto Headway), mas estava incompleta.
  - GraphHopper: rodou no navegador em 2014 (via TeaVM), mas ficou lento e travava no celular. Hoje não é mais suportado oficialmente.
- **O que funciona de verdade no navegador**: bibliotecas JavaScript simples de caminho mínimo.
  - A biblioteca **ngraph.path** foi testada com as ruas de Nova York (264.346 cruzamentos e 733.844 trechos): **A\* levou 55 ms por rota, NBA\* 44 ms, Dijkstra 264 ms** (num computador).
  - Para uma cidade, isso é mais que suficiente. Você nem precisa de WebAssembly.

### 2.3 Serviços de rota grátis na internet
| Serviço | Limite grátis | Problema para o VAMTECH |
|---|---|---|
| OSRM demo (FOSSGIS) | no máximo 1 pedido por segundo, só uso "razoável e não comercial", sem garantia | é servidor de terceiros; recebe sua posição |
| GraphHopper Free | 500 créditos/dia, não comercial, perfis limitados, sem garantia | precisa de chave de API; num PWA público a chave fica exposta |
| openrouteservice | 2.000 rotas/dia, 40/minuto (chave grátis) | precisa de chave; bloqueia quem passa do limite |
| Valhalla (FOSSGIS) | "uso justo", com limite de taxa | servidor de terceiros |
| Nominatim (busca de endereço) | 1 pedido/s **somando todos os usuários do app**, sem autocompletar | servidor de terceiros |

**Conclusão**: todos quebram a regra "sem servidor" e mandam sua localização para fora. Servem no máximo como **opção manual, desligada por padrão**, para comparar uma rota.

### 2.4 Precisão do GPS do celular
- Rua aberta: erro típico de **5 a 8,5 m** (mediana), máximo ~30 m num estudo da Cambridge. Testes da DXOMARK: a maioria dos celulares abaixo de 5 m (RMS).
- Cidade: um estudo com iPhone 6 (PLOS ONE, 2019) achou **7 a 13 m**. Em "cânion urbano" (ruas estreitas com prédios altos) a média foi **31,6 m**, e caiu para **18,5 m** quando somaram os passos (pedômetro).
- Celulares com GPS de duas frequências (L1 + L5) ajudam, mas não resolvem os reflexos nos prédios.
- O Android (8 ou mais novo, com Google Play) usa **mapas 3D dos prédios** para corrigir o erro de "estar do lado errado da rua": cerca de **50% menos** erros desse tipo (75% em Pixel 5). Vale só para pedestres e em mais de 3.850 cidades.
- Atenção: o GPS só dá a **direção de movimento** com você andando. Abaixo de ~1 m/s ele "congela" a direção.

### 2.5 Bússola e giroscópio
- **Bússola do celular na rua**: erro médio de **10 a 30°**, com variação grande. Num corredor: 18° de média. Com calibração cuidadosa em laboratório dá para chegar a ~1,4°, mas isso não é a vida real.
- **Giroscópio barato** (exemplo: BMI160, R$29 no Mercado Livre): ele "escorrega" com o tempo. O erro inicial pode ser ±3°/s, que se zera com o óculos parado. O problema é a temperatura: **0,05°/s para cada 1 °C**. O óculos esquenta na cabeça, então o giroscópio sozinho perde vários graus por minuto.
- O **magnetômetro** (bússola) dentro do óculos sofre com ferro e corrente elétrica perto (bateria, ESP32). O erro de "ferro duro" pode ser maior que o próprio campo da Terra, então **sem calibrar não serve**. Corrigindo só isso, o erro costuma ficar em 3 a 5°, longe de carros e postes.
- **No navegador**: o Chrome no Android tem o evento `deviceorientationabsolute`, que dá a direção do celular em relação ao Norte (só em HTTPS).

### 2.6 Limites do PWA no Android
- O Chrome **para o GPS** quando a tela apaga ou quando outro app fica na frente. Bluetooth Web em segundo plano também **não funciona**.
- Solução: usar a **Wake Lock API** (tela sempre acesa) e um "modo bolso" com a tela toda preta.

### 2.7 Segurança e regras
- Estudos com óculos inteligentes: ler no óculos andando atrapalha o passo para os lados mais que ler no celular. **Texto demais na tela piora a reação a perigos**. A recomendação é poucas linhas por vez.
- Conteúdo preso à cabeça atrapalha mais quem está andando. É melhor mostrar só quando é preciso.
- Dirigir: segurar ou mexer no celular é infração **gravíssima** (art. 252 do CTB, R$293,47 e 7 pontos). Um HUD caseiro no olho enquanto se dirige é perigoso. **O VAMTECH não deve navegar para motorista, nem para quem anda de bicicleta.**
- LGPD: localização é **dado pessoal** (o guia da ANPD cita a geolocalização do celular como exemplo). Mantendo tudo no aparelho e sem mandar para ninguém, o risco é mínimo. Mesmo assim, apague o histórico de rotas com um botão.

---

## 3) Cálculos

### 3.1 Tamanho do arquivo de ruas
Hipóteses: 1 trecho a cada ~100 m de rua; +20% de calçadas e caminhos; cerca de 1,4 trecho por cruzamento.
Espaço por item: cruzamento = 8 bytes (latitude e longitude); trecho = 13 bytes (de, para, comprimento, tipo, nome); 2 pontos de curva por trecho = 4 bytes cada; nomes ≈ 20 bytes a cada 4 trechos.

| Cidade | Ruas | Trechos | Cruzamentos | Arquivo | Compactado |
|---|---|---|---|---|---|
| São Paulo | 19.712 km (Prefeitura, 2026) → 23.654 km com calçadas | ~237 mil | ~169 mil | ~7,5 MB | **~4 MB** |
| Cidade média (~300 mil hab., estimativa de 1.500 km) | 1.800 km | ~18 mil | ~13 mil | ~0,6 MB | **~0,3 MB** |

Conclusão: cabe fácil no cache do PWA e no GitHub Pages (o limite é 100 MB por arquivo).

### 3.2 Tempo para calcular a rota
São Paulo (~169 mil cruzamentos) é menor que o teste de Nova York (264 mil). No teste, o A* levou 55 ms no computador. Um celular é 3 a 5 vezes mais lento:
55 ms × 3 a 5 = **165 a 275 ms**. Rodando num Web Worker, a tela não trava.

### 3.3 Erro de direção causado pelo GPS
Se o GPS erra **s** metros e o ponto da curva está a **d** metros, o erro de direção é atan(s/d):

| Erro do GPS | d = 25 m | d = 50 m | d = 100 m | d = 200 m |
|---|---|---|---|---|
| 5 m | 11° | 6° | 3° | 1° |
| 10 m | 22° | 11° | 6° | 3° |
| 20 m | 39° | 22° | 11° | 6° |
| 30 m | 50° | 31° | 17° | 9° |

Lição: **perto da curva, apontar "para o ponto" fica instável**. É melhor usar a **direção da rua tirada do mapa**, que tem erro quase zero, e só decidir "esquerda/direita".

### 3.4 Campo de visão do visor
A tela de 0,49" tem área ativa de ~11,2 × 5,6 mm. Com lente f = 37,5 mm:
largura = 2 × atan(5,6 / 37,5) = **17°**, altura = **8,5°**, cada pixel ≈ **0,26°**.
Com f = 35 mm: 18° × 9°. Com f = 40 mm: 16° × 8°.

### 3.5 Deriva do giroscópio
Desvio = 0,05°/s × aumento de temperatura.

| Esquentou | Desvio | Só giroscópio | Com bússola corrigindo (τ = 10 s) |
|---|---|---|---|
| 1 °C | 0,05°/s | 3°/min | 0,5° |
| 5 °C | 0,25°/s | **15°/min** | 2,5° |
| 10 °C | 0,5°/s | 30°/min | 5° |

(No filtro complementar, o erro parado é desvio × τ. Com τ = 30 s o erro triplica.)

### 3.6 Orçamento de erro do rumo (soma quadrática)
| Montagem | Bússola/referência | Giroscópio | Atraso | **Total** |
|---|---|---|---|---|
| Só magnetômetro do óculos, sem calibrar | 30° | 2° | 2° | **~30°** |
| Magnetômetro calibrado + giroscópio, rua aberta | 8° | 2,5° | 2° | **~9°** |
| O mesmo perto de carros e postes | 20° | 2,5° | 2° | **~20°** |
| Giroscópio + correção pelo rumo da rua (mapa) | 7° | 2,5° | 2° | **~8°** |

O atraso fica em ~2° se o **óculos gira a seta sozinho com o próprio giroscópio** e o celular só manda o rumo do alvo. Se cada movimento da cabeça tivesse que ir até o celular e voltar (~100 ms), daria 5–10° de atraso em giros rápidos.

### 3.7 Chance de a seta apontar certo
Supondo erro normal com desvio σ:

| σ do rumo | 8 setas (±22,5°) | 4 setas (±45°) | Seta "sobreposta" no visor (±8,5°) |
|---|---|---|---|
| 10° | 98% | 100% | 60% |
| 15° | 87% | 100% | 43% |
| 20° | 74% | 98% | 33% |
| 30° | 55% | 87% | 22% |

Lição: **uma seta AR "presa na rua" erra na maioria das vezes. Uma seta de 4 direções quase nunca erra.**

### 3.8 Quando avisar a curva
Andando a ~1,4 m/s, um erro de 10 m equivale a ~7 s e um de 20 m a ~14 s.
- Aviso a 100 m ≈ 71 s antes (só voz, opcional).
- Aviso a 50 m ≈ 36 s antes (ícone aparece).
- "Agora" a ≤ 15–20 m ≈ 11–14 s antes, **confirmado** quando a pessoa realmente vira (o giroscópio vê o giro de mais de 45°, e o GPS passa a seguir a rua nova).

### 3.9 Bluetooth
Cada mensagem tem ~8 bytes (tipo de manobra, distância, rumo do alvo, nome curto). Mandando 2 vezes por segundo, são 16 bytes/s, uma carga mínima para o BLE.

---

## 4) O que dá para fazer no VAMTECH/VAMIA, em ordem de valor

### AGORA (grátis, R$0)
1. **Rota offline da sua cidade (maior ganho).** No PC: baixe o arquivo da sua região na Geofabrik, recorte a cidade (osmium), guarde só os caminhos onde se pode andar e gere um binário compacto com um script Python. Publique no GitHub Pages junto com o PWA, que guarda no cache. A rota é calculada com A* num Web Worker, com uma lista de prioridade e arrays numéricos.
   - Ganho: navegação sem internet, sem conta, sem limite, sem mandar sua posição para ninguém.
2. **Tela de navegação 64×32 simples:**
   - Esquerda (32×32): **ícone grande de manobra** (seguir reto, virar à esquerda/direita, curva leve, retorno, chegada).
   - Direita (32×32): **distância** ("120m", fonte 6 px, 4 caracteres) e, embaixo, 5 letras do nome da rua, ou nada.
   - O nome completo da rua sai **por voz**.
   - **Só acende de ~50 m antes até ~10 m depois da curva.** No resto do tempo fica apagado ou mostra um ponto pequeno. Isso diminui a distração e economiza bateria.
   - Ganho: funciona **sem bússola**, porque a manobra vem do mapa (o ângulo entre a rua atual e a próxima).
3. **Instruções a partir do mapa.** Em cada cruzamento, calcule o ângulo de virada: menos de 30° = reto, 30–60° = leve, 60–150° = vire, mais de 150° = retorno. Só avise quando a rota **não** for a continuação mais reta.
4. **"Grudar" o GPS na rota.** Projete cada posição no trecho mais próximo da rota (até 25 m). Se ficar a mais de 40 m por 3 leituras seguidas, recalcule a rota. Use os passos do celular para suavizar a distância entre uma leitura e outra.
   - Ganho: o erro de lado (10–30 m) some quase todo. Sobra o erro "para frente", tratado com o aviso de 50 m e o "agora" confirmado.
5. **Busca de destino offline pela VAMIA:**
   - Lugares salvos ("casa", "escola").
   - Lista de pontos do OSM (farmácia, padaria, ponto de ônibus) e nomes de ruas, num índice de texto.
   - "Leve-me à farmácia mais perto" vira uma busca no próprio celular.
   - Aviso: os números das casas no OSM do Brasil são incompletos. Endereço exato com número pode falhar.
6. **Segurança no código:**
   - Se o GPS mostrar mais de 10 km/h por 20 s, o HUD de navegação desliga e só fica a voz, com o aviso "navegação só para pedestre".
   - Ícone fora do centro da visão.
   - Nada de texto rolando.
7. **Regras do PWA:**
   - Wake Lock e "modo bolso" com tela preta (o GPS para se a tela apagar).
   - Crédito **"© OpenStreetMap contributors"** na tela da rota e no "Sobre".
   - O arquivo da cidade publicado com aviso de **licença ODbL**.
   - Botão "apagar histórico".

### DEPOIS (melhorias baratas)
8. **Seta de direção (4 ou 8 posições) para o começo da rota e para quando você se perder.** O óculos gira a seta com o próprio giroscópio. Para corrigir a deriva:
   - (a) No início, alinhe uma vez com a bússola do celular (`deviceorientationabsolute`), com o celular apontado para frente.
   - (b) **Correção pelo mapa**: enquanto você anda reto numa rua conhecida, a mediana da direção da cabeça em ~10 s ≈ direção da rua. Isso reajusta o giroscópio sem magnetômetro.
   - Erro esperado ~8°, e a seta de 4 posições acerta ~100% das vezes.
9. **Magnetômetro no óculos** (módulo tipo QMC5883L/LIS2MDL, ~R$15–40 no Brasil, conferir; importado até US$50 paga ~17–20% de ICMS, e o imposto federal está zerado desde maio/2026 pelo Remessa Conforme, regra que ainda pode mudar).
   - Coloque na haste **oposta à bateria** e calibre com o "oito" no ar.
   - Ganho: rumo absoluto sem o celular, mas só ~9° em rua aberta e ~20° perto de carros. Vale **depois** do item 8, não antes.
10. **Mapa offline no celular** (PMTiles da cidade, alguns MB a dezenas de MB), para ver a rota inteira no celular. O óculos não precisa disso.

### NÃO VALE A PENA
- Depender de OSRM, GraphHopper, Valhalla, openrouteservice ou Nominatim online (veja a seção 2.3).
- Baixar o mapa de tile.openstreetmap.org para usar offline: é proibido e dá bloqueio.
- Portar o OSRM/Valhalla para WebAssembly: muito trabalho, nenhum ganho para uma cidade.
- Seta "AR presa na rua": o visor tem 17° de largura e o rumo erra 8–30°.

---

## 5) O que é ficção ou caro demais, e por quê

- **Seta holográfica do Tony Stark pintada no chão, na posição exata.** Precisa de erro de rumo abaixo de 2° e de posição abaixo de 1 m. Isso exige câmeras com visão computacional (VPS, como o Live View do Google) ou GPS RTK com antena de verdade. Celular + IMU barato dá 8–30° e 5–30 m. **Ficção neste orçamento.**
- **GPS de centímetro no celular.** Com duas frequências, estudos chegaram a menos de 0,5 m, mas só **parado e depois de 100+ minutos**. Andando na cidade, continua em metros. **Não serve para pedestre.**
- **Navegar dirigindo pelo óculos.** É tecnicamente possível, mas é perigoso e entra em conflito com o espírito do CTB. **Fora do projeto.**
- **Mapa do mundo inteiro offline.** O mapa base do planeta tem ~120 GB. Para uso pessoal, **só a sua cidade ou o seu estado**.
- **Rastrear outras pessoas ou "ver onde alguém está".** É vigilância e fere a LGPD. Não faça. A navegação deve usar só a sua própria posição, guardada no seu aparelho.

---

## 6) Fontes (URLs)

- OSRM demo server, regras de uso: https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server
- FOSSGIS routing (OSRM/Valhalla públicos): https://routing.openstreetmap.de/about.html ; https://wiki.openstreetmap.org/wiki/FOSSGIS/Server/Policy
- GraphHopper, planos e limites: https://www.graphhopper.com/pricing/ ; https://docs.graphhopper.com/openapi/section/plans-and-rate-limits
- GraphHopper no navegador (2014): https://www.graphhopper.com/blog/2014/05/04/graphhopper-in-the-browser-teavm-makes-offline-routing-via-openstreetmap-possible-in-javascript/
- Valhalla em WebAssembly (Headway): https://www.github.com/headwaymaps/headway/issues/55
- openrouteservice, planos: https://openrouteservice.org/plans/ ; https://openrouteservice.org/restrictions/
- Nominatim, política: https://operations.osmfoundation.org/policies/nominatim/ ; https://wiki.openstreetmap.org/wiki/Nominatim
- Política de tiles do OSM (proíbe offline): https://operations.osmfoundation.org/policies/tiles/ ; https://wiki.openstreetmap.org/wiki/Tile_Clients
- ODbL, casos de uso e FAQ: https://wiki.openstreetmap.org/wiki/Open_Data_License/Use_Cases ; https://osmfoundation.org/wiki/Licence_and_Legal_FAQ ; https://osmfoundation.org/wiki/Licence/Attribution_Guidelines
- Geofabrik (downloads, ODbL): https://download.geofabrik.de ; https://pyrosm.readthedocs.io/en/latest/downloading_data.html
- Protomaps/PMTiles (tamanhos): https://docs.protomaps.com/pmtiles/ ; https://pyviz-tutorial.readthedocs.io/en/latest/protomaps/extract.html
- ngraph.path (teste de Nova York): https://github.com/anvaka/ngraph.path
- Extensão das ruas de São Paulo: https://prefeitura.sp.gov.br/licenciamento/desenvolvimento_urbano/dados_estatisticos/info_cidade/
- Precisão do GPS no celular: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6638960/ ; https://www.polyu.edu.hk/aae/ipn-lab/us/en/why-gps-fails-in-cities/ ; https://www.dxomark.com/gps-on-your-smartphone-why-youre-not-always-there-when-it-says-youre-there/ ; https://www.cambridge.org/core/product/E1EE20CD1A301C537BEE8EC66766B0A9
- GNSS de duas frequências: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9788430/
- Correção com mapas 3D no Android: https://android-developers.googleblog.com/2020/12/improving-urban-gps-accuracy-for-your.html
- Erro da bússola do celular: https://srl.mcgill.ca/publications/2012-MOBIQUITOUS.pdf ; https://sinrgwebpage.web.illinois.edu/papers/walkcompass.pdf ; https://cgi.cse.unsw.edu.au/~mahbub/PDF_Publications/IPIN2013_heading.pdf
- Deriva de giroscópio MEMS: https://www.analog.com/en/resources/analog-dialogue/raqs/raq-issue-139.html ; https://arxiv.org/pdf/1412.6444
- BMI160 (desvio inicial ±3°/s, 0,05°/s/K): https://bosch-sensortec.com/bst/products/all_products/bmi160 ; preço: https://lista.mercadolivre.com.br/bmi160
- Calibração do magnetômetro: https://applied-ee.github.io/embedded/docs/sensor-integration/inertial-and-motion/magnetometers-and-heading/ ; https://arxiv.org/pdf/2201.02449
- Orientação absoluta no Chrome: https://developer.chrome.com/blog/device-orientation-changes ; https://developer.mozilla.org/docs/Web/API/Window/ondeviceorientationabsolute
- PWA sem GPS em segundo plano: https://bugzilla.mozilla.org/show_bug.cgi?id=1653549 ; https://lists.w3.org/Archives/Public/public-device-apis-log/2025May/0006.html
- Segurança de óculos inteligentes andando: https://stacks.cdc.gov/view/cdc/209075 ; https://informahealthcare.com/doi/full/10.1080/10447318.2023.2276529 ; https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2024.1484280/pdf
- CTB art. 252 (celular ao volante): https://garagem360.com.br/celular-na-mao-rende-multa-de-r-293-47-dirigir-com-fones-custa-r-130-16/
- LGPD e geolocalização: https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709.htm ; https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/documentos-de-publicacoes/guia-do-consumidor_como-proteger-seus-dados-pessoais-final.pdf
- Impostos de importação em 2026: https://www12.senado.leg.br/noticias/materias/2026/05/13/medida-provisoria-zera-taxa-das-blusinhas-para-importacoes-de-ate-us-50 ; https://www.infomoney.com.br/minhas-financas/fim-da-taxa-das-blusinhas-veja-o-que-muda-nas-compras-internacionais/
