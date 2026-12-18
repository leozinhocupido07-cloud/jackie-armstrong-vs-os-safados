# Pedidos de arte (opcional)

O jogo está completo sem isto. Os personagens abaixo são desenhados em código; se alguém da mesa fizer uma ilustração, ela entra no lugar do desenho.

**Para todas**
- PNG com **fundo transparente de verdade** (sem branco entre braços, pernas e cabelo).
- Corpo inteiro, de frente, em pé, pés encostando na borda de baixo. Sem sombra no chão.
- Altura de **900 a 1100 pixels**, com a imagem cortada rente ao corpo.
- Mesmo estilo da Medusa e do Dakry: pintura, luz vinda da esquerda, sombras puxando para o roxo.
- Só personagens inventados e adultos. Nenhuma pessoa real, nenhum símbolo de povo ou religião.
- A cabeça precisa ocupar mais ou menos o quinto de cima da imagem (é onde o tiro na cabeça vale).

| Arquivo | Personagem | Pose |
|---|---|---|
| `assets/touro.png` | **Touro Safadão**: homem enorme com cabeça de touro, camisa vermelha aberta, corrente de ouro com coração, jeans, cinto de fivela, botas | punhos fechados, bufando, pronto para correr |
| `assets/seresteiro.png` | **O Seresteiro**: terno azul-petróleo com debrum dourado, camisa de babado, gravata-borboleta, bigode enrolado, chapéu de palhinha com rosa | tocando violão e cantando |
| `assets/marombeiro.png` | **O Marombeiro**: fisiculturista, regata amarela com coração, bermuda escura, faixa vermelha na testa | braços flexionados, sorrindo |
| `assets/emocionado.png` | **O Emocionado**: rapaz adulto e magro, moletom aberto, camiseta de coração | correndo de braços abertos |
| `assets/grude.png` | **O Grude**: homem grande e barbudo, suéter de tricô | abraçando um urso de pelúcia gigante |
| `assets/saltitante.png` | **A Saltitante**: mulher adulta, dançarina de discoteca, cabelo volumoso, macacão boca de sino, sapato plataforma | pulando de braços para cima |
| `assets/beijo.png` | **O Manda-Beijo**: galã de blazer de veludo, gola alta, rosa na lapela, bigodinho | mandando beijo com a mão |

## Como colocar no jogo
1. Salve o arquivo em `assets/` com o nome da tabela.
2. Em `nucleo.js`, acrescente o nome (sem `.png`) na segunda lista de `SPRITES`, junto de `'dakry'`.
3. Inimigo comum: em `dados/inimigos.js`, escreva esse nome em `imagem`. Chefe: em `chefes.js`, troque `figura: 'touro'` por `sprite: 'touro'`.
