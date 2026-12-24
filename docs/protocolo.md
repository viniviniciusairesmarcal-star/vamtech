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
| `C` | Apaga a tela |

**Óculos → app** (característica `7a6d0003-…`, notificação)

| Mensagem | Significado |
|---|---|
| `B\|L` | Botão esquerdo: o app começa a ouvir um comando |
| `B\|R` | Botão direito: liga ou desliga a tela |
| `G\|S`, `G\|N`, `G\|0` | Resposta da pergunta: sim, não, ninguém respondeu |
| `Q\|1` | Queda: ficou leve, levou um tranco, terminou deitado e parou. O óculos pergunta "está bem?" e o app conta 30 s |
| `S\|1` | Pânico: botão direito segurado por 2,5 s |
| `V\|87` | Bateria em %, depois da primeira mensagem do app e a cada minuto |

Com `N`, o sensor do óculos segue a cabeça na hora e a bússola do celular só corrige aos poucos (20 s). Na simulação de caminhada, isso baixou o erro da seta com a cabeça virada de 46° para 8°. Para realinhar, aperte o botão direito duas vezes.

A tela de texto apaga sozinha em 12 s. Sem conexão por 3 min, o óculos dorme, e qualquer botão acorda.

## Sozinho, sem o celular (firmware 1.1)

Com a hora acertada uma vez, qualquer botão mostra o relógio, e os lembretes guardados tocam mesmo depois do sono profundo: o óculos dorme com despertador. O relógio do chip pode atrasar ou adiantar dormindo, e o app acerta a cada conexão e a cada hora.

Sim com a cabeça são 2 acenos; não são 2 balanços. Só valem com uma pergunta na tela, para andar ou olhar em volta não virar resposta. Os botões também respondem: esquerdo é sim, direito é não.

A queda e os gestos foram testados com movimentos simulados (`testes/oculos/`), não em gente. O alarme pode falhar: ele ajuda, mas não substitui o botão de socorro. O app não liga sozinho para ninguém: ele abre a tela com o 192 pronto para tocar.
