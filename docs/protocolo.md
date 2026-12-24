# Protocolo app ↔ óculos (Bluetooth LE)

Serviço `7a6d0001-5641-4d54-8543-480000000001`, nome `VAMTECH`. Texto UTF-8, campos separados por `|`, até 250 bytes.

**App → óculos** (característica `7a6d0002-…`, escrita com resposta)

| Mensagem | Efeito |
|---|---|
| `T\|linha1\|linha2…` | Até 4 linhas. O que passa de 12 letras rola na tela |
| `A\|graus\|linha1\|linha2…` | Seta e texto. 0 é em frente, 90 é à direita |
| `N\|destino\|celular\|linha1\|linha2…` | Navegação: rumo do destino e rumo do celular, em graus a partir do norte. O óculos junta isso com o próprio sensor |
| `P\|linha1\|linha2…` | Pergunta. Por 7 s o óculos aceita a resposta com a cabeça ou com os botões |
| `H\|segundos` | Acerta o relógio (hora local, em segundos desde 1970) |
| `L\|0` e `L\|segundos\|texto` | Limpa a lista e guarda até 8 lembretes, que tocam no óculos se o celular sumir |
| `M\|modo\|nome\|pontos\|` | Começa um holograma: objeto 3D de linhas que gira no óculos |
| `m\|pontos\|linhas` | Continua o holograma: mais pontos, ou as linhas que ligam os pontos |
| `I\|0\|base64` e `I\|1\|base64` | Desenho de 64×32: metade de cima e metade de baixo |
| `C` | Apaga a tela |

**Óculos → app** (característica `7a6d0003-…`, notificação)

| Mensagem | Significado |
|---|---|
| `B\|L` | Botão esquerdo: a VAMIA responde a próxima coisa que você falar |
| `B\|R` | Botão direito: o app pergunta o que mostrar em holograma |
| `G\|S`, `G\|N`, `G\|0` | Resposta da pergunta: sim, não, ninguém respondeu |
| `Q\|1` | Queda: ficou leve, levou um tranco, terminou deitado e parou. O óculos pergunta "está bem?" e o app conta 30 s |
| `S\|1` | Pânico: botão direito segurado por 2,5 s |
| `V\|87` | Bateria em %, depois da primeira mensagem do app e a cada minuto |

Com `N`, o sensor do óculos segue a cabeça na hora e a bússola do celular só corrige aos poucos (20 s). Na simulação de caminhada, isso baixou o erro da seta com a cabeça virada de 46° para 8°. Qualquer outra tela no meio da rota (um pedido, um holograma) realinha a seta quando ela volta.

A tela de texto apaga sozinha em 12 s. Sem conexão por 3 min, o óculos dorme, e qualquer botão acorda.

## Hologramas (firmware 1.2)

O celular manda o objeto uma vez, em 3 a 5 mensagens. Depois o óculos gira a figura sozinho, sem gastar Bluetooth, e a desloca quando a cabeça vira, para parecer parada no ar. Ela volta ao centro aos poucos e apaga em 1 minuto.

- Cada número vai em um sinal só: 93 sinais, de `!` a `~`, pulando o `|`. Ponto: x, y e z de −46 a 46. Linha: os dois pontos que ela liga. Até 93 pontos e 200 linhas.
- Modo `G` gira a volta toda e `B` balança, para figuras feias de costas. Minúscula (`g`, `b`) dobra o tamanho, para coisas largas.
- São 48 objetos em 3D, palavras de até 7 letras e mais 113 desenhos em traço. Lista em `app/vamia/holograma.js`.

Durante a pergunta, apertar o direito de novo cancela e apaga. Segurar 2,5 s continua sendo o socorro.

## Sozinho, sem o celular (desde o firmware 1.1)

Com a hora acertada uma vez, qualquer botão mostra o relógio, e os lembretes guardados tocam mesmo depois do sono profundo: o óculos dorme com despertador. O relógio do chip pode atrasar ou adiantar dormindo, e o app acerta a cada conexão e a cada hora.

Sim com a cabeça são 2 acenos; não são 2 balanços. Só valem com uma pergunta na tela, para andar ou olhar em volta não virar resposta. Os botões também respondem: esquerdo é sim, direito é não.

A queda e os gestos foram testados com movimentos simulados (`testes/oculos/`), não em gente. O alarme pode falhar: ele ajuda, mas não substitui o botão de socorro. O app não liga sozinho para ninguém: ele abre a tela com o 192 pronto para tocar.
