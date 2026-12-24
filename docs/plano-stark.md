# Plano Stark: o que dá para ter de verdade

Resumo de [30 relatórios](pesquisa/LEIA-ME.md). A pergunta era: o que da tecnologia do Tony Stark cabe num óculos barato e numa IA própria?

**A resposta curta:** o reator, o voo e o nanotraje são ficção ou custam milhões. O que dá para ter é o cérebro: uma assistente que ouve, sabe, avisa e cuida de você, com uma tela que só você vê.

## O que é ficção

| Do Tony | Por que não |
|---|---|
| Reator no peito | O do filme dá 3 gigawatts, mais que duas usinas Angra 2. As pilhas atômicas que existem dão milésimos de watt ou menos, e material radioativo exige licença da CNEN. Não é caminho para um projeto em casa |
| Voar | Pairar pede de 14 a 240 kW. O traje a jato real custa uns R$ 2,4 milhões e voa poucos minutos |
| Nanotraje | Não existe robô microscópico que monte armadura |
| Holograma no ar | A luz só aparece onde bate em algo. O truque de vidro inclinado custa até R$ 30 e engana bem |
| JARVIS que conversa sobre tudo | Isso pede um modelo de linguagem enorme. Num computador comum levaria anos de treino |

Armas ficam fora do projeto, inclusive de mentira.

## O que já foi feito nesta rodada

| Do JARVIS | Na VAMIA e nos óculos |
|---|---|
| Sabe das coisas | Trechos de 45 mil artigos da Wikipédia dentro do aparelho, com busca e redes próprias. Funciona sem internet, mostra a fonte e avisa quando não tem certeza |
| Entende pedido dito de outro jeito | Quando não reconhece a frase, testa outras formas de dizer o mesmo |
| Raciocina | Contas com horas, problemas de historinha, comparações, velocidade, calendário |
| Percebe que você caiu | O óculos sente a queda, pergunta se está tudo bem e, em 30 s, abre a tela do 192 |
| Responde a um aceno | Dois acenos é sim, dois balanços é não |
| Botão de pânico | Segurar o botão direito por 2,5 s |
| Funciona sozinho | Sem o celular, o óculos mostra a hora e toca os lembretes |

A parte do óculos foi testada só em simulação. Falta montar.

## Mudanças no óculos antes de imprimir (v0.5)

> **Situação:** o modelo v0.5 já tem fundo preto, foco com parafuso, lugar do microfone e arame nas hastes. Ainda não tem dobradiça de metal nem plaquetas de silicone: o nariz continua impresso junto.

Em ordem de valor. Os preços são estimativas.

1. **Fundo preto atrás do espelhinho** (R$ 0 a 10). Ao sol, a imagem some: o contraste fica em 1,01, e para ler precisa de uns 1,2. Com o fundo preto a conta dá de 2,7 a 8. Ele tapa um pedaço da visão do olho direito, então **não use andando na rua, de bicicleta ou dirigindo**. Deve ser removível.
2. **Ajuste de foco com parafuso, ±2 mm** (R$ 2). Um milímetro de erro na distância já borra a tela.
3. **Microfone na haste, a 10 cm da boca** (R$ 8 a 40). É o maior ganho para o ouvido da VAMIA: pela conta, uns 20 dB a mais de voz contra o ruído do que com o celular no bolso.
4. **Bateria e placa atrás da orelha** (R$ 0) e **apoio de nariz de silicone** (R$ 5 a 40). O peso no nariz cai de 33 g para uns 26 g.
5. **Dobradiça de metal e arame de aço na haste** (R$ 5 a 15). Num puxão, a dobradiça recebe perto de 400 N. Só de plástico, quebra.
6. **Espelho e lente de acrílico, nunca de vidro.** Dois relatórios sugeriram lamínula de microscópio, que é fina e boa para a imagem. Fica de fora: vidro fino perto do olho é perigoso.
7. **Tampa na lente da tela quando guardar.** A lente concentra o sol e pode queimar o OLED. E nunca deixe o óculos no carro: o painel passa de 70 °C.

## Bateria: a conta que os relatórios não fecham

Os números vão de 3 a 7 horas com o programa de hoje, porque cada um supôs um gasto. Só medindo. O consenso é o caminho:

- Uma bateria "401730 de 200 mAh" costuma ter uns 150 mAh.
- O maior gasto é o processador acordado, não a tela. Fazer o chip cochilar entre as tarefas pode multiplicar o tempo por 5 ou mais.
- A XIAO ESP32-C6 não tem o cristal de 32 kHz que deixa o cochilo com Bluetooth bem econômico.
- Uma segunda bateria na outra haste dobra o tempo e deixa o peso simétrico.
- Nunca carregue com o óculos no rosto.

## Próximos passos, em ordem

1. **Ensinar a VAMIA a ouvir melhor.** Hoje ela erra perto de 18% das letras e metade das palavras de quem nunca treinou. O que mais falta é voz para treinar: o Common Voice tem 181 h livres em português.
2. **App Android de verdade.** O navegador congela a página cerca de 1 minuto depois que a tela apaga. Para a VAMIA ouvir com o celular no bolso, ela precisa virar aplicativo. Dá para fazer de graça, instalando por fora da loja.
3. **Montar um protótipo de bancada** e medir bateria, foco e leitura na luz.
4. **Rota a pé sem internet.** O mapa de uma cidade média cabe em 0,3 MB.
5. **Casa:** um emissor infravermelho para TV e ar-condicionado (R$ 50 a 85). Nada de mexer em fio de tomada.
6. **Tela maior** (0,96 polegada, R$ 50 a 80): 4 vezes mais pontos, mas a armação fica mais grossa.

## O que não vale agora

Câmera no óculos (1 hora de bateria e risco de esquentar o rosto; use a do celular), anel e pulseira de gestos, palavra de ativação sempre ligada no óculos, condução óssea, visão térmica, iPhone (o Safari não tem Bluetooth para páginas).

## Quanto custa

A lista mais barata achada fica entre R$ 102 e R$ 135, sem o microfone, o silicone e a dobradiça. Com eles, algo entre R$ 130 e R$ 200. **Passa dos R$ 100.** Para caber, dá para começar sem o sensor de movimento, mas aí ficam de fora a queda, os acenos e a seta que segue a cabeça.

Enquanto for só para uso próprio, quase não há papelada. Para vender, a homologação da Anatel é obrigatória.
