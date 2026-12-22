# Protocolo app ↔ óculos (Bluetooth LE)

Serviço `7a6d0001-5641-4d54-8543-480000000001`, nome `VAMTECH`. Texto UTF-8, campos separados por `|`, até 180 bytes.

**App → óculos** (característica `7a6d0002-…`, escrita com resposta)

| Mensagem | Efeito |
|---|---|
| `T\|linha1\|linha2…` | Até 4 linhas. O que passa de 12 letras rola na tela |
| `A\|graus\|linha1\|linha2…` | Seta e texto. 0 é em frente, 90 é à direita |
| `C` | Apaga a tela |

**Óculos → app** (característica `7a6d0003-…`, notificação)

| Mensagem | Significado |
|---|---|
| `B\|L` | Botão esquerdo: o app começa a ouvir um comando |
| `B\|R` | Botão direito: liga ou desliga a tela |
| `V\|87` | Bateria em %, a cada minuto |

Entre duas mensagens `A`, o óculos gira a seta sozinho com o sensor de movimento. Sem bússola, esse acerto escorrega com o tempo; a próxima mensagem do app corrige.

A tela de texto apaga sozinha em 12 s. Sem conexão por 3 min, o óculos dorme, e qualquer botão acorda.
