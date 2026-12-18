# Jackie Armstrong VS Os Safados — histórico do projeto

Jogo de tiro ao alvo em primeira pessoa, feito em HTML + JavaScript, para jogar com os amigos do RPG de mesa.
Para jogar: abra o `index.html` no navegador. Não precisa instalar nada nem hospedar servidor.

Este arquivo conta, na ordem, tudo o que foi feito e decidido até agora.

---

## 1. A ideia original

- Um jogo bobo e fácil, só entre amigos, como piada do RPG (Ordem Paranormal).
- O Jackie (personagem de roupa roxa e preta, com metralhadora) fica parado e os inimigos vêm até ele.
- A tela mostra só a arma; o jogador controla a mira e atira.
- Campanha com fases cada vez mais difíceis, inimigos que andam de forma aleatória e têm cada vez mais vida.
- Três tipos de melhoria: da arma, das balas (com dinheiro das fases) e paranormais (mais caras, farmadas num modo infinito).
- O Jackie aparece antes de cada fase e fala alguma coisa.

## 2. Como o tema dos inimigos foi definido

A primeira proposta era atirar em grupos de pessoas reais (gays, femboys, petistas). Eu não aceitei fazer isso, nem de zoeira, porque transforma um grupo de pessoas em alvo.
Depois de várias conversas chegamos a esta versão, que mantém a piada do RPG (o pessoal dando em cima do Jackie e ele fugindo):

- Os inimigos são **personagens inventados e adultos, apaixonados pelo Jackie**, que querem beijar e casar com ele.
- Quem leva tiro **não morre**: fica de coração partido e sai chorando.
- Se eles chegam no Jackie, a **barra de solteiro** cai. Zerou, ele casa e perde.
- Nada no jogo marca os inimigos como gays ou femboys, e não entram pessoas reais nem amigos.
- O nome foi mudando até ficar **Jackie Armstrong VS Os Safados**. Títulos com a palavra "molestado" foram recusados.
- Imagens com símbolo de povo ou religião (como a bandeira de Israel) não foram usadas.
- Personagens só entram depois de confirmada a maioridade (foi perguntado a idade do Dakry; é maior de idade).

## 3. Primeira versão (10 fases)

- Menu inicial com a arte do Jackie, escolha de fase, modo infinito e loja de melhorias.
- 10 fases, Jackie falando antes de cada uma, progresso salvo no navegador.
- Imagens do Jackie recortadas dos desenhos enviados (fundo removido com script em Python).
- Inimigos desenhados pelo próprio código, com sistema de perspectiva (andam do fundo para perto).

## 4. Segunda rodada

- **Nome** trocado para "Jackie Armstrong VS Os Safados".
- **Piadas** do Jackie entre as fases e durante o tiroteio, com humor negro e piada de relacionamento.
- **Arma**: virou uma M16, depois redesenhada.
- **Cenários**: cidade, cemitério, boate e salão de casamento, desenhados uma vez e guardados em cache.
- **Chefes**: um por fase, cada um com habilidade diferente.

| Chefe | Habilidade |
|---|---|
| Touro Safadão | para, raspa o pé e dispara correndo |
| O Seresteiro | chama mais inimigos |
| Antonella, a Ex | teleporta |
| O Marombeiro | fica imune quando flexiona |
| Dakry em Dobro | cria clones |
| Medusa Cupida | atira flechas que precisam ser derrubadas |
| Medusa Viúva-Negra | se cura se você parar de acertar |
| Medusa Ghosting | fica invisível |
| A Fusão (Medusa + Dakry) | flash que cega e chama reforço |
| Medusa, a Rainha Noiva | invoca, joga buquês e fica furiosa |

## 5. Personagens do RPG no jogo

- **Medusa**: várias versões (vestido vermelho, jaqueta, demônio, máscara de corvo, rainha, aranha), como inimiga comum e como chefe.
- **Dakry**: versões de terno preto, sem e com a máscara de corvo.
- **A Fusão** dos dois.
- **Antonella**, ex do Jackie, como chefe da fase 3.
- Todos recortados dos desenhos enviados. Uma versão da Medusa com fundo escuro não coube e ficou de fora.

## 6. Arma e jogabilidade

- **M16 vista por trás e por cima**, centralizada, com alça de mira, pino da frente e as duas mãos do Jackie. Ela acompanha a mira.
- **Recuo**: a mira sobe e balança enquanto você atira; é preciso puxar o mouse para baixo.
- **Espalhamento**: as balas caem dentro de um círculo que abre durante a rajada.
- Melhorias que **pioram** o controle: munição pesada, bala perfurante e gatilho leve.
- Melhorias que **melhoram**: Compensador (menos recuo) e Cano de precisão (menos espalhamento).
- **Tiro na cabeça** vale 2,2 vezes o dano.
- **Câmera lenta**: uma barra enche conforme você derruba inimigos; com ela cheia, `Espaço` ou `E` deixa todos lentos por 6 segundos.
- **Sons e música** feitos no próprio navegador (sem arquivos de áudio): musiquinha da fase, toque de vitória e, quando perde, a marcha nupcial seguida de corneta triste. `M` liga e desliga o som.

## 7. Tema roxo e Energia

- O jogo todo passou para tons de roxo (cenários, barras, efeitos, chefes).
- As quatro melhorias paranormais viraram poderes de **Energia**:
  - Descarga: os tiros explodem em área.
  - Distorção: o alvo fica lento.
  - Sobrecarga: chance de dano triplo.
  - Corrente: o raio pula para outro inimigo.

## 8. Versão atual: 25 fases e modo infinito turbinado

- **25 fases**, cada uma com chefe e uma piada diferente do Jackie. Da fase 11 em diante os chefes voltam mais fortes (flechas e reforço).
- **Mais difícil**: mais inimigos, mais rápidos e com mais vida; a fase 25 praticamente exige as melhorias de Energia.
- **Melhorias mais caras** e com mais níveis. Dinheiro vem das fases; fragmentos de Energia só vêm do modo infinito.
- **Modo infinito**:
  - muito mais inimigos, chegando cada vez mais rápido;
  - combo que multiplica os fragmentos (até 5 vezes), com gritos tipo "INSANO!";
  - caixas de poder para atirar: munição infinita, dano triplo, bomba e câmera lenta;
  - estilhaços, tela tremendo e recorde de combo salvo.

Para calibrar a dificuldade foram feitas simulações automáticas (um robô jogando as fases comprando melhorias). Elas dão uma ideia da curva, mas só jogando na mão dá para saber se ficou gostoso.

## 9. Distribuição

- O jogo é só uma pasta: não precisa de servidor.
- **Link para jogar (GitHub Pages):** https://leozinhocupido07-cloud.github.io/jackie-armstrong-vs-os-safados/
- **Código no GitHub:** https://github.com/leozinhocupido07-cloud/jackie-armstrong-vs-os-safados
- Também dá para gerar o pacote `Jackie Armstrong VS Os Safados.zip` (cerca de 3 MB). Ele não vai mais para o GitHub: é gerado só quando for distribuir.
- Pelo zip, eles baixam, **extraem tudo** (não abrir de dentro do zip) e abrem o `index.html`.
- Funciona só no computador (usa mouse e teclado). Cada pessoa tem seu próprio progresso, salvo no navegador.

## 10. Plano 2.0, Etapa 0: Git, GitHub e publicação (18/12/2026)

O plano de desenvolvimento 2.0 está no `PLANO.md` e será seguido uma etapa por vez. A primeira etapa foi:

- A pasta virou um repositório **git**, com histórico de versões para desfazer qualquer mudança que quebre algo.
- Criado o `.gitignore` (deixa de fora o zip, a pasta `.claude/` e o PDF duplicado do plano).
- Os commits usam o e-mail privado `noreply` do GitHub, para o e-mail pessoal não aparecer no repositório público.
- Instalado o GitHub CLI (`gh`) e criado o repositório **público** `jackie-armstrong-vs-os-safados`.
- Ativado o **GitHub Pages**: o jogo abre direto pelo link da seção 9, sem baixar nada. Conferido no navegador: o menu e a fase 1 carregam e não há erros no console.
- O `index.html` local continua funcionando do mesmo jeito.

## 11. Plano 2.0, Etapa 1: reorganização técnica (18/12/2026)

Nada mudou para quem joga. A arrumação serve para as próximas etapas (armas, cartas, baús, desafio diário) caberem sem bagunça.

- O `jogo.js` (780 linhas) foi dividido em arquivos pequenos, nenhum com mais de 190 linhas (tabela em *Arquivos do projeto*). Continuam scripts comuns, em ordem, sem build: o jogo abre com duplo clique no `index.html`.
- Listas editáveis foram para `dados/` (melhorias, armas, habilidades). A `stats()` agora lê os valores-base da arma em `dados/armas.js`, com os mesmos números de antes.
- **Save com versão** (`save.js`): o save atual é a versão 2. Um save antigo, sem versão, é migrado sem perder nada e uma cópia do original fica guardada em `jackie-save-backup`. Save corrompido não trava o jogo (vai para o backup e começa do zero), valores absurdos são corrigidos, e um save vindo de um jogo mais novo não é sobrescrito. Para mudar o formato no futuro: aumentar `VERSAO` e somar uma função em `MIGRACOES`.
- **Aleatório com semente** (`base.js`, mulberry32): sorteios de ondas/inimigos, de cada inimigo e do tiro usam fluxos separados, então a mesma semente gera as mesmas ondas mesmo que o jogador atire diferente. É a base do desafio diário (Etapa 6). Efeitos só visuais continuam com `Math.random`. Por enquanto a semente é aleatória a cada partida.
- **FPS**: tecla `F3` liga e desliga o contador (código próprio, sem biblioteca).
- Testado: sintaxe de todos os arquivos; menu, loja, pausa, fases 1 a 25 com chefes e modo infinito sem erro no console; mesma semente = mesmos inimigos; save antigo, corrompido, absurdo e futuro; um robô mostrou a mesma curva de dificuldade de antes.

---

## Arquivos do projeto

| Arquivo | O que tem |
|---|---|
| `index.html` | página que carrega tudo |
| `base.js` | espaço de nomes `JACKIE`, números aleatórios com semente, contador de FPS (tecla F3) |
| `dados/melhorias.js` | lista de melhorias da loja e a fórmula de preço |
| `dados/armas.js` | valores-base das armas (hoje só a M16) |
| `dados/habilidades.js` | duração e carga da câmera lenta |
| `save.js` | progresso salvo, com versão, migração e cópia de segurança |
| `nucleo.js` | constantes, imagens, estado global, mouse/teclado e laço principal |
| `desenho.js` | funções de desenho usadas por todas as telas |
| `partida.js` | início da partida, ondas, criação de inimigos e atualização a cada quadro |
| `tiro.js` | acerto, dano, tiro na cabeça, habilidade e recarga |
| `desenho_inimigos.js` | desenho dos inimigos e chefes |
| `hud.js` | desenho da partida e da interface |
| `telas.js` | menu, fases, fala do Jackie, loja, resultados e pausa |
| `main.js` | liga o jogo (carrega por último) |
| `fases.js` | nomes das 25 fases e qual chefe aparece em cada uma |
| `chefes.js` | os chefes e suas habilidades |
| `infinito.js` | combo, estilhaços, caixas de poder |
| `arma.js` | desenho da M16 em primeira pessoa |
| `cenario.js` | os quatro cenários |
| `falas.js` | **todas as piadas do Jackie** (pode editar à vontade) |
| `som.js` | sons e música |
| `assets/` | imagens recortadas do Jackie, Medusa, Dakry, Antonella e da Fusão |

## Controles

| Tecla | Ação |
|---|---|
| Mouse | mirar |
| Clique (segurar) | atirar |
| `R` ou botão direito | recarregar |
| `Espaço` ou `E` | câmera lenta (quando a barra estiver cheia) |
| `M` | ligar/desligar o som |
| `F3` | mostrar/esconder o contador de FPS |
| `Esc` | pausar |

## Como mexer

- **Trocar piadas**: edite `falas.js`.
- **Adicionar um personagem**: coloque a imagem recortada (fundo transparente) em `assets/`, registre-a na lista `SPRITES` no começo do `nucleo.js` e use o nome em `chefes.js` ou na lista de inimigos comuns. Só entram personagens adultos e inventados, no mesmo espírito da seção 2.
- **Mudar dificuldade e preços**: a vida dos inimigos (`vidaBase`) está em `partida.js`; preços e melhorias estão em `dados/melhorias.js`; valores da arma em `dados/armas.js`.
- **Apagar o progresso**: botão no menu do jogo.

## Ideias para depois

- Jogar com os amigos e ver quais fases ou chefes ficaram chatos ou fáceis demais.
- Ajustar sons e música (ainda são bem simples).
- Mais chefes e mais personagens do RPG.
