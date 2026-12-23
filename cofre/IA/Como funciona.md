# Como funciona

O VAMTECH usa uma rede neural própria, criada do zero. Não usa Ollama, ChatGPT nem outro modelo pronto, e pensa dentro do celular, sem internet.

1. A frase vira palavras, e cada palavra vira pedaços ("farmácia" → "far", "arm", "mác"…). Assim ele entende mesmo com um erro de escrita.
2. Duas camadas olham cada palavra junto com as vizinhas.
3. A frase inteira é resumida, e a rede dá uma nota para cada comando.
4. Outra saída marca as palavras que são lugar, texto ou nome.
5. Duas redes treinadas separadas votam juntas: 435 mil conexões.

Quem transforma a sua **voz em texto** ainda é o Chrome. O cérebro começa a trabalhar depois disso.

## Ensinar frases novas

**No celular:** quando ele errar, toque em "Não era isso" e escolha o comando certo.

**No Obsidian:** abra o comando em `IA/Comandos` e escreva uma linha nova, como `- bora colar no parque`. Ao conectar o cofre, o app aprende.

**Treino completo, no computador:** rode `python ia/treina.py 0`, `python ia/treina.py 1` e `python ia/exporta.py`. Nas frases, `(a|b|)` é uma escolha, e `{lugar}` é trocado por palavras de `IA/Palavras`.

Se um ensino fizer ele esquecer o que já sabia, principalmente emergência, ele desfaz sozinho.
