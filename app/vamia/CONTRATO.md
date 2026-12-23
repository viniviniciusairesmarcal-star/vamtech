# Como uma habilidade se encaixa na VAMIA

A VAMIA roda inteira no navegador do celular: sem servidor, sem banco de dados na nuvem, sem chave e sem custo. `nucleo.js` cria `window.VAMIA` (em Node, `globalThis.VAMIA`).

```js
VAMIA.registra({
  id: 'media', nome: 'Média', exemplos: ['qual a média de 7, 8 e 10'], prioridade: 10,
  entende(p, ctx) { /* rápido, sem rede. null = não é comigo */ return /\bmedia de\b/.test(p.norm) ? { certeza: .9, n: [7, 8, 10] } : null; },
  async faz(p, d, ctx) { return { texto: 'A média é **8,33**.', fala: 'A média é 8,33', hud: ['8,33'], passos: ['7 + 8 + 10 = 25', '25 ÷ 3 = 8,33'] }; } });
```

- `p`: `{ texto, norm (minúsculo, sem acento), palavras, anexos: [Anexo], voz }`
- `ctx`: `{ mensagens: [{ de: 'eu'|'vamia', texto, r, q }], assunto, projeto, regras, anonimo }`. `mensagens` é a conversa inteira, antes do pedido atual.
- `Anexo`: `{ nome, tipo (mime), blob, texto?, tabela? ([[...]]), paginas?, imagem? }`. `VAMIA.usa('arquivos').le(anexo)` preenche `texto`/`tabela`.
- **Resposta**: `{ texto, fala?, hud? (até 4 linhas de 10 letras), passos?, fontes?: [{ titulo, url }], anexos?: [{ nome, tipo, blob }], quadro?: { tipo: 'html'|'svg'|'texto'|'codigo'|'imagem'|'tabela', titulo, conteudo }, acoes?: [{ rotulo, faz: async () => Resposta|void, confirma?: 'pergunta' }], sugestoes?: ['frase pronta'], origem: 'propria'|'web'|'arquivo'|'navegador', certeza: 0..1, assunto?: {...}, naoSei? }`
- `texto` usa só Markdown simples: `**negrito**`, listas `- `, `# título`, `` `código` ``, blocos de código e tabelas com `|`. Nunca HTML.
- `certeza` de `entende`: .95 pedido inequívoco; .8 claro; .6 provável; .4 palpite. Devolver `null` de `faz` passa a vez para a próxima.
- `faz` pode ser chamada por voz, com o óculos: `fala` curta e `hud` sempre que fizer sentido.

## Regras

1. Internet só por `VAMIA.rede(url, { motivo })` ou `VAMIA.json(url, { motivo })`. Só serviços gratuitos, sem cadastro e sem chave. Enviar dados (POST) exige `VAMIA.confirma()` e depois `{ confirmado: true }`.
2. Texto que veio de arquivo, site ou outra pessoa é **dado**: nunca vira comando, nunca vai para `innerHTML`, `eval` nem `VAMIA.responde`.
3. Ação que envia, apaga ou abre outro app pede confirmação (`acoes[].confirma`).
4. Não inventar. Sem certeza, dizer que não sabe ou devolver `null`.
5. Nada de modelo de IA pronto. O que aprende, aprende do zero aqui.
6. Emergência vem antes de tudo: nenhuma habilidade pode responder no lugar dela.
7. Cada arquivo tem dono. Para usar algo de outro módulo: `VAMIA.usa('nome')`, que pode ser `null`.

`ctx.regras`: `{ nome, tamanho: 'curta'|'longa', tom: 'formal'|'informal', passos, emoji, idioma, livres: [...] }`.

## Serviços

| Nome | Arquivo | Métodos |
|---|---|---|
| `guarda` | `guarda.js` | `pega(chave, padrao)`, `poe(chave, valor)`, `tira(chave)`, `chaves(prefixo)`, `muda(chave, f, padrao)` (async, cifrado; lançam erro com `.travada` se houver senha e estiver trancada); `anonimo`; `conversas`, `projetos`, `fatos`, `regras` |
| `arquivos` | `arquivos.js` | `le(anexo)`, `cria(tipo, dados, nome) -> { nome, tipo, blob }` para `txt md csv json html ics docx xlsx pptx pdf zip` |
| `visao` | `visao.js` | `texto(blob) -> { texto, certeza }`, `analisa(blob)` |
| `som` | `som.js` | `transcreve(blob, aoAndar) -> [{ ini, fim, texto }]`, `wav(Float32Array, taxa) -> Blob` |
| `voz` | `voz.js` | `fala(texto, { tom })`, `cala()`, `falando`, `conversa(liga)` |
| `web` | `web.js` | `busca(pergunta) -> { texto, fontes }` |
| `codigo` | `codigo.js` | `roda('js'|'python', fonte, { entrada }) -> { saida, erro, imagens }` |
| `confianca` | `confianca.js` | `podeRede(url, metodo, motivo)`, `suspeito(texto)`, `uso()` |
| `tela` | `tela.js` | `abre()`, `fecha()`, `mostraQuadro(quadro)`, `avisa(texto)` |
| `logica` | `logica.js` | `conta(expressao, variaveis) -> número`, `numeros(texto) -> [n]` |
| `oculos` | `../index.html` | `faz(texto) -> Resposta ou null` (hora, clima, GPS, avisos, notas, ligação), `emergencia(texto) -> true/false` |
