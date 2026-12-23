# Como funciona

A **VAMIA** é a inteligência do óculos VAMTECH, criada do zero. Não usa Ollama, ChatGPT nem outro modelo pronto, e escuta e pensa dentro do celular, sem internet. Ela atende por "VAMIA" e por "VAMTECH".

## O ouvido

1. O app espera alguém falar e recorta só o trecho com voz.
2. O som vira um desenho de graves e agudos, 100 colunas por segundo.
3. Uma rede de 3,5 milhões de conexões olha esse desenho e diz qual letra soa em cada instante.
4. Um dicionário de português, com as palavras que costumam andar juntas, escolhe a frase mais provável.

A sua voz não sai do celular.

## O cérebro

1. A frase vira palavras, e cada palavra vira pedaços ("farmácia" → "far", "arm", "mác"…). Assim ele entende mesmo com um erro de escrita.
2. Duas camadas olham cada palavra junto com as vizinhas.
3. A frase inteira é resumida, e a rede dá uma nota para cada comando.
4. Outra saída marca as palavras que são lugar, texto ou nome.
5. Duas redes treinadas separadas votam juntas: 435 mil conexões.

## Ensinar a sua voz

No app, toque em **Ensinar minha voz** e leia as 20 frases em voz alta. Ela separa algumas para conferir e só guarda o ajuste se passar a errar menos. As gravações ficam no celular, e **Esquecer** apaga tudo.

## Ensinar frases novas

**No celular:** quando ele errar, toque em "Não era isso" e escolha o comando certo.

**No Obsidian:** abra o comando em `IA/Comandos` e escreva uma linha nova, como `- bora colar no parque`. Ao conectar o cofre, o app aprende.

**Treino completo, no computador:** rode `python ia/treina.py 0`, `python ia/treina.py 1` e `python ia/exporta.py`. Nas frases, `(a|b|)` é uma escolha, e `{lugar}` é trocado por palavras de `IA/Palavras`.

Se um ensino fizer ele esquecer o que já sabia, principalmente emergência, ele desfaz sozinho.
