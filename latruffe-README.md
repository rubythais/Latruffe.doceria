# La Truffe Doceria Artesanal — Cardápio Digital

Site estático (HTML/CSS/JS puro, sem build) que funciona como cardápio digital
com carrinho de compras. Ao finalizar o pedido, o cliente é redirecionado para
o WhatsApp da loja com a mensagem do pedido já pronta.

## Estrutura

```
latruffe-site/
├── index.html      → estrutura das telas (splash, cardápio, carrinho, checkout...)
├── styles.css      → cores, tipografia e layout
├── script.js       → cardápio (itens/preços), carrinho e lógica do WhatsApp
└── assets/
    ├── logo.png      → logo oficial, fundo já removido
    └── favicon.png   → ícone da aba do navegador
```

## Como testar localmente

Basta abrir `index.html` com dois cliques no seu navegador. Não precisa de
servidor, Node, nem instalar nada — é tudo estático.

## Como publicar (GitHub → Vercel)

1. Crie um repositório novo no GitHub (ex.: `latruffe-cardapio`).
2. Suba os arquivos desta pasta pra raiz do repositório (mantendo a pasta
   `assets/` junto) — pelo Codespace, upload direto no GitHub, ou `git push`.
3. Entre em [vercel.com](https://vercel.com) → **Add New Project** → importe
   o repositório.
4. Não precisa configurar nada: é um site estático, o Vercel detecta sozinho
   e o `index.html` já é o ponto de entrada. Clique em **Deploy**.
5. Pronto — você recebe uma URL tipo `latruffe.vercel.app`. Essa é a URL que
   vai na bio do Instagram.

## Como editar o cardápio (itens e preços)

Abra `script.js` e edite o array `MENU_DATA` no topo do arquivo. Cada item
tem `categoryId`, `name`, `desc` e `price` — é só ajustar.

## Como trocar as fotos

As fotos usadas hoje são de banco livre (Wikimedia Commons), definidas no
objeto `CATEGORY_IMG` no topo do `script.js` (uma foto por categoria). Quando
tiver fotos reais dos produtos, troque a URL pela foto real — pode ser um
link (ex.: de uma pasta no Google Drive/Imgur) ou um arquivo dentro de
`assets/`, referenciando como `assets/nome-da-foto.jpg`.

## Como trocar o número de WhatsApp

No topo do `script.js`, a constante `WHATSAPP_NUMBER` (formato: código do
país + DDD + número, sem espaços ou símbolos).

## Como trocar a logo

Substitua `assets/logo.png` por um PNG com fundo transparente. Ele é usado
tanto na tela inicial (grande) quanto no cabeçalho (pequeno, 28px).
