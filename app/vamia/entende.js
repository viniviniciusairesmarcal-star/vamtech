/* Entender pedidos ditos de outro jeito: quando nenhuma habilidade reconhece a frase, o núcleo testa estas outras formas
   de dizer a mesma coisa e fica com a que alguma habilidade entende com mais certeza. Nada aqui responde sozinho. */
(R => {
  const V = R.VAMIA; if (!V) return;
  /* cada regra troca um jeito de falar por um jeito que as habilidades já conhecem */
  const T = [
    [/^(?:(?:ei|oi|ola|olá)\s+)?(?:vamia|vamtech)[\s,!:.-]+/i, ''],
    [/\s*\b(?:por favor|por gentileza|pfv|pf)\b[\s,!.]*/gi, ' '],
    [/\s+(?:pra mim|para mim|aí|ai|rapidinho)(?=\s*(?:[:?.!,]|$))/gi, ''],
    [/^(?:(?:você|voce|vc|cê|ce|tu)\s+)?(?:pode|poderia|podia|consegue|conseguiria|sabe|saberia)\s+(?:me\s+)?/i, ''],
    [/^(?:será que (?:você|voce|vc) )?(?:dá pra|da pra|tem como|rola)\s+/i, ''],
    [/^(?:eu\s+)?(?:quero|queria|gostaria de|gostaria|preciso)\s+(?:que (?:você|voce|vc)\s+)?/i, ''],
    [/^(?:me\s+)?(?:escreve|escreva|escrever|cria|crie|criar|inventa|invente|inventar|gera|gere|gerar|compõe|componha|compor|bola|elabora|elabore|redige|redija|produz|produza|monta|monte|prepara|prepare)\b/i, 'faz'],
    [/\b(?:uns|umas|alguns|algumas|uns poucos)\s+(?:versos|versinhos|poesias|poemas|rimas)\b|\buma\s+poesia\b|\bum\s+poeminha\b|\buma\s+rima\b/i, 'um poema'],
    [/\b(?:uma\s+)?(?:historinha|estorinha|hist[óo]ria curta|conto|contos)\b/i, 'uma história'],
    [/\s+\b(?:curto|curta|curtinho|curtinha|pequeno|pequena|pequenininho|bonito|bonita|legal|r[áa]pido)\b/gi, ''],
    [/^(?:me\s+)?(?:transforma|transforme|transformar|converte|converta|converter|passa|passe|passar|muda|mude)\s+(.+?)\s+(?:em|para|pra|pro)\s+(.+)$/i, '$1 em $2'],
    [/^(?:tira|tire|calcula|calcule|faz|faça|me d[áa]|me diz|diz|qual [ée])\s+(?:a\s+|o\s+)?(raiz|porcentagem|m[ée]dia|metade|dobro|triplo)\b/i, '$1'],
    [/^(?:me\s+)?(?:fala|fale|conta|conte|diz|diga|manda|mande|solta|solte)\s+(?:uma|um)\s+/i, 'conta uma '],
    [/^(?:me\s+)?(?:fala|fale|conta|conte|diz|diga)\s+(?:a[ií]\s+)?/i, ''],
    [/^(?:me\s+)?(?:d[áa]|quero|manda|passa|fala)\s+(?:umas?\s+|alguma\s+)?(receitas?\s+(?:com|usando|de)\s)/i, '$1'],
    [/^se\s+(tod[oa]s?\s+.+)$/i, '$1'],
    [/^(tod[oa]s?\s+\S+(?:\s+\S+)?\s+(?:é|são|e)\s+\S+)\s*(?:;|e)\s+(\S+)\s+(?:é|e)\s+(?:um\s+|uma\s+)?(\S+)[.,;]?\s+(?:então\s+)?(\2|\S+)\s+(.+?)\??$/i, '$1, $2 é $3, então $4 $5?'],
    [/^(?:e\s+)?(?:qual|quanto|quantos|quantas)\s+(?:é|e)\s+/i, 'quanto é '],
    [/^(?:continu[ea]|complet[ae])(?:\s+(?:a|essa|esta))?(?:\s+(?:sequ[êe]ncia|lista|s[ée]rie))?\s*:\s*(?=-?\d)/i, 'qual o próximo número: '],
    [/\bpr[óo]xim[oa]\s*(?:da sequ[êe]ncia|da lista)?\s*:/i, 'próximo número:'],
    [/\b(?:mano|cara|véi|vei|tipo assim|tipo)\b[,\s]*/gi, ''],
    [/^(?:me\s+)?(?:ajuda|ajude)\s+(?:a|com)\s+/i, ''],
    [/^(?:me\s+)?(?:explica|explique|explicar)\s+(?:pra mim\s+)?(?:como funciona|o que é|o que e)\s+/i, 'o que é '],
  ];
  const limpa = s => s.replace(/\s{2,}/g, ' ').replace(/\s+([?.!,])/g, '$1').trim();
  V.reescreve(t => {
    const o = []; let tudo = t;
    for (const [re, por] of T) { const x = limpa(t.replace(re, por)); if (x !== t) o.push(x); tudo = limpa(tudo.replace(re, por)); }
    if (tudo !== t) o.unshift(tudo);
    for (const x of [...o]) { const y = limpa(x.replace(/[?!.]+$/, '')); if (y !== x) o.push(y); }
    return o;
  });
  V.servico('entende', { regras: T.length });
})(typeof window !== 'undefined' ? window : globalThis);
