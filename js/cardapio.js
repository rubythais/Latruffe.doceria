/* ==========================================================================
   DADOS DA LOJA. Para mudar preço, nome ou descrição, edite só este arquivo.
   Fotos: assets/fotos/<id>.webp (troque o arquivo pela foto real, mesmo nome).
   ========================================================================== */
const WHATSAPP = '5584991225789';

const CATEGORIAS = [
  { id: 'brigadeiros', nome: 'Brigadeiros', cor: '#f7b9c6', texto: 'Do tradicional com granulado belga ao de pistache, enrolados na forminha.' },
  { id: 'tortas', nome: 'Tortas', cor: '#f8d75a', texto: 'Limão siciliano com merengue, ninho com morango e holandesa, por fatia.' },
  { id: 'bolos', nome: 'Bolos', cor: '#f59a83', texto: 'Inteiros, para 8 a 12 pessoas. Chocolate, red velvet e frutas vermelhas.' },
  { id: 'finos', nome: 'Doces finos', cor: '#b5d67a', texto: 'Cajuzinho, beijinho e bem-casado para a mesa da festa.' },
  { id: 'trufas', nome: 'Trufas', cor: '#eeb06c', texto: 'Chocolate belga, maracujá e café, com ganache por dentro.' }
];

const ITENS = [
  { id: 'b1', cat: 'brigadeiros', nome: 'Brigadeiro tradicional', desc: 'Chocolate ao leite cremoso com granulado belga.', preco: 5 },
  { id: 'b2', cat: 'brigadeiros', nome: 'Brigadeiro de pistache', desc: 'Recheio de pistache com lascas por cima.', preco: 6.5 },
  { id: 'b3', cat: 'brigadeiros', nome: 'Brigadeiro de Ninho com Nutella', desc: 'Leite Ninho cremoso com coração de Nutella.', preco: 6.5 },
  { id: 'b4', cat: 'brigadeiros', nome: 'Brigadeiro de churros', desc: 'Canela e doce de leite em cada mordida.', preco: 6 },
  { id: 't1', cat: 'tortas', nome: 'Torta de limão siciliano', desc: 'Base amanteigada, creme de limão e merengue maçaricado. Fatia.', preco: 12 },
  { id: 't2', cat: 'tortas', nome: 'Torta de Ninho com morango', desc: 'Camadas de leite Ninho, morango fresco e chantilly. Fatia.', preco: 13 },
  { id: 't3', cat: 'tortas', nome: 'Torta holandesa', desc: 'Biscoito, doce de leite e chocolate meio amargo. Fatia.', preco: 12.5 },
  { id: 'c1', cat: 'bolos', nome: 'Bolo de chocolate com brigadeiro', desc: 'Massa fofinha com cobertura de brigadeiro. Serve de 8 a 10 pessoas.', preco: 68 },
  { id: 'c2', cat: 'bolos', nome: 'Bolo red velvet', desc: 'Massa aveludada com recheio de cream cheese. Serve de 8 a 10 pessoas.', preco: 78 },
  { id: 'c3', cat: 'bolos', nome: 'Naked cake de frutas vermelhas', desc: 'Chantilly, frutas frescas e geleia. Serve de 10 a 12 pessoas.', preco: 95 },
  { id: 'd1', cat: 'finos', nome: 'Cajuzinho', desc: 'Docinho de amendoim com açúcar cristal.', preco: 4.5 },
  { id: 'd2', cat: 'finos', nome: 'Beijinho gourmet', desc: 'Coco fresco com toque de leite condensado.', preco: 5 },
  { id: 'd3', cat: 'finos', nome: 'Bem-casado', desc: 'Massa fofinha recheada com doce de leite.', preco: 4 },
  { id: 'r1', cat: 'trufas', nome: 'Trufa de chocolate belga', desc: 'Ganache cremoso envolto em chocolate belga.', preco: 7 },
  { id: 'r2', cat: 'trufas', nome: 'Trufa de maracujá', desc: 'Recheio azedinho com cobertura de chocolate branco.', preco: 7 },
  { id: 'r3', cat: 'trufas', nome: 'Trufa de café', desc: 'Ganache de café finalizado com cacau em pó.', preco: 7.5 }
];
const reais = n => 'R$ ' + n.toFixed(2).replace('.', ',');
