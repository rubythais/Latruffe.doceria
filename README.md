# La Truffe: site com cenas 3D guiadas pelo scroll

HTML, CSS e JavaScript puros, sem build. Abra o `index.html` com dois cliques ou publique a pasta na Vercel.

| Arquivo | O que tem |
|---|---|
| `js/cardapio.js` | Itens, preços, categorias, cores e WhatsApp |
| `js/doces.js` | A trufa e o brigadeiro modelados em Three.js |
| `js/cena.js` | A cena 3D: transforma a posição do scroll em movimento |
| `js/site.js` | Scroll suave (Lenis), textos animados (GSAP ScrollTrigger) e troca de página |
| `js/pedidos.js` | Carrinho, formulário e mensagem do WhatsApp |

## Como o scroll vira animação
1. Cada cena é uma `<section class="cena">` bem alta com um `.quadro` preso na tela (`position: sticky`).
2. `ler()` em `cena.js` calcula de 0 a 1 quanto da seção já passou.
3. Posição, giro e abertura dos doces são contas em cima desse número. Por isso, ao subir, tudo volta.

## Para treinar
- Mude a altura de `#corte` no CSS (360vh) e veja a trufa abrir mais devagar ou mais rápido.
- Em `cenaTrufa`, troque os valores de `faixa(c.p, 0.16, 0.6)` para mudar quando ela abre.
- Em `site.js`, na parte do dono, mude os números da linha do tempo para os brigadeiros caírem antes ou depois.

## Trocar pelas fotos reais
Substitua os arquivos de `assets/fotos/` mantendo o nome: `b1`, `t1`, `c1`... são os itens; `brigadeiros`, `tortas`... são as fotos grandes da vitrine. A história está na seção `#historia` do `index.html`.

## Créditos das fotos (licença Unsplash, uso livre)
Autores no Unsplash: ediglecio, pires128, jkakaroto, rrodriguesim, alexlvrs, grissphoto, takuya_n, rosasepanta, __kaouther_, micheile, alinasagirova, bermixstudio, delfinaiacub, kyawthutun, jankao, nicowijaya, jessicaloaizar, jonathanborba, rosy_, thomasbormans e jojoyuen. O red velvet é a foto `photo-1586788680434-30d324b2d46f`.
As fotos foram capturadas em 455 e 911 px. Para um site definitivo, use as fotos reais da loja.

O mascote (`assets/mascote.webp`) foi ilustrado com IA a partir da foto do dono, com a logo aplicada depois. Peça a autorização dele antes de divulgar.
