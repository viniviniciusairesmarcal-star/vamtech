# Protocolo app ↔ óculos (Bluetooth LE)

Serviço `7a6d0001-5641-4d54-8543-480000000001`, nome `VAMTECH`. Texto UTF-8, campos separados por `|`, até 250 bytes.

**App → óculos** (característica `7a6d0002-…`, escrita com resposta)

| Mensagem | Efeito |
|---|---|
| `T\|linha1\|linha2…` | Até 4 linhas. O que passa de 12 letras rola na tela |
| `A\|graus\|linha1\|linha2…` | Seta e texto. 0 é em frente, 90 é à direita |
| `N\|destino\|celular\|linha1\|linha2…` | Navegação: rumo do destino e rumo do celular, em graus a partir do norte. O óculos junta isso com o próprio sensor |
| `C` | Apaga a tela |

**Óculos → app** (característica `7a6d0003-…`, notificação)

| Mensagem | Significado |
|---|---|
| `B\|L` | Botão esquerdo: o app começa a ouvir um comando |
| `B\|R` | Botão direito: liga ou desliga a tela |
| `V\|87` | Bateria em %, depois da primeira mensagem do app e a cada minuto |

Com `N`, o sensor do óculos segue a cabeça na hora e a bússola do celular só corrige aos poucos (20 s). Na simulação de caminhada, isso baixou o erro da seta com a cabeça virada de 46° para 8°. Para realinhar, aperte o botão direito duas vezes.

A tela de texto apaga sozinha em 12 s. Sem conexão por 3 min, o óculos dorme, e qualquer botão acorda.
