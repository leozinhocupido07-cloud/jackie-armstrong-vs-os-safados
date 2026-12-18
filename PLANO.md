# Jackie Armstrong VS Os Safados — Plano de desenvolvimento 2.0

**Para:** Claude Code
**Feito em:** 18 de dezembro de 2026
**Pasta do jogo:** `Jogo do jackie` (HTML + JavaScript puro, abre direto pelo `index.html`)

---

## 0. Como usar este documento

Você (Claude Code) vai transformar o jogo atual numa versão "dopaminada": cada tiro dá retorno, tudo tem número, som e brilho, e o jogador sente que está sempre progredindo. O modo infinito vira um roguelike.

**Antes de começar:**

1. Leia o `HISTORICO.md` inteiro. Ele explica o jogo, as decisões tomadas e as **regras de conteúdo** (seção 2). Essas regras continuam valendo para tudo que for criado: inimigos são personagens inventados e adultos apaixonados pelo Jackie; quem leva tiro não morre, leva um fora e sai chorando; nada de pessoas reais nem de grupos de pessoas como alvo.
2. Leia todo o código (`jogo.js`, `infinito.js`, `chefes.js`, `fases.js`, `arma.js`, `cenario.js`, `falas.js`, `som.js`).
3. Trabalhe **uma etapa por vez, na ordem**. Use o modo de planejamento no início de cada etapa, mostre o plano ao dono do jogo e só então implemente.
4. No fim de cada etapa: abra o jogo no navegador, teste o que está na lista "Pronto quando" da etapa, faça um commit e acrescente uma seção ao `HISTORICO.md` contando o que mudou.
5. **Não use vários agentes editando código ao mesmo tempo.** Quase tudo passa pelos mesmos arquivos. Um subagente só pode ser usado em tarefas de leitura, como pesquisar no GitHub ou revisar código.
6. Tudo que estiver simples demais ou mal feito (arte, som, telas, textos), você tem liberdade para retrabalhar, desde que mantenha a estética: tons de roxo, humor do Jackie e o tema "atire para não casar".

**Restrição técnica importante:** o jogo é aberto com dois cliques no `index.html` (endereço `file://`). Nesse modo, o navegador bloqueia `<script type="module">` e `fetch()` de arquivos locais. Então:

- continue usando `<script src="...">` comum, em ordem;
- dados (armas, cartas, skins, conquistas) ficam em arquivos `.js` que definem constantes, nunca em `.json` carregado por `fetch`;
- bibliotecas de terceiros são copiadas para `lib/`, com o arquivo de licença ao lado, e não carregadas de CDN (o jogo precisa funcionar offline);
- não adicione etapa de build (npm, bundler). O jogo deve continuar sendo "só uma pasta".

**Nada no jogo é pago com dinheiro real.** Moedas, baús e skins são todos ganhos jogando. Não pode haver links de compra, anúncios nem nada parecido.

---

## Etapa 0 — Git, GitHub e publicação

**Objetivo:** ter histórico de versões (para desfazer qualquer mudança que quebrar algo) e um link para os amigos jogarem.

- Inicializar o repositório git na pasta do jogo.
- Criar `.gitignore` com o `.zip` e arquivos temporários. O zip passa a ser gerado só quando for distribuir.
- Ajudar o dono a criar o repositório no GitHub e enviar o código (`gh repo create`, se o `gh` estiver autenticado; senão, explicar o passo a passo).
- Ativar o **GitHub Pages** na branch principal. O jogo não precisa de servidor, então funciona direto: os amigos jogam pelo link, sem baixar e extrair zip.
- Atualizar a seção "Distribuição" do `HISTORICO.md` com o link.

**Pronto quando:** o jogo abre pelo link do GitHub Pages e também continua abrindo pelo `index.html` local.

---

## Etapa 1 — Reorganização técnica

**Objetivo:** preparar o código para crescer sem virar bagunça. Nenhuma mudança visível para o jogador.

- Quebrar o `jogo.js` (cerca de 780 linhas) em arquivos menores, por assunto. Sugestão:
  - `nucleo.js` — constantes, canvas, laço principal, entrada de mouse e teclado;
  - `save.js` — salvamento, versão e migração;
  - `partida.js` — estado da partida, tiro, dano, inimigos;
  - `hud.js` — tudo que é desenhado por cima da partida;
  - `telas.js` — menu, loja, fases, resultados;
  - `dados/armas.js`, `dados/habilidades.js`, `dados/cartas.js`, `dados/skins.js`, `dados/conquistas.js` — listas de dados editáveis, no mesmo espírito do `falas.js`.
- Usar um objeto global por arquivo ou um namespace único (por exemplo `JACKIE.armas`) para evitar colisão de nomes, já que não dá para usar módulos.
- **Save com versão:** adicionar `save.versao`. Ao carregar um save antigo, migrar os campos sem apagar o progresso de ninguém. Toda etapa que mudar o formato do save precisa de uma migração.
- **Gerador de números aleatórios com semente** (por exemplo `mulberry32`), usado em tudo que for sorteio da partida. Isso é necessário para o desafio diário (Etapa 6).
- Contador de FPS opcional (tecla `F3`) para medir desempenho. Pode usar o `stats.js` (ver Anexo A).

**Pronto quando:** o jogo funciona exatamente como antes, um save antigo carrega sem perder nada e nenhum arquivo passa de uns 400 linhas.

---

## Etapa 2 — Camada de "suco" (vale para os dois modos)

**Objetivo:** cada ação dá retorno visual e sonoro imediato. É a etapa mais importante para a sensação viciante.

**Acerto e dano**
- Número de dano em **todo** acerto, saltando para cima e sumindo. Crítico (Sobrecarga) e tiro na cabeça vêm maiores, com contorno e cor própria.
- Marcador de acerto na mira (um "X" rápido) com um "tic" curto. Tiro na cabeça tem um "TOC" mais grave e o marcador maior.
- Inimigo pisca e recua um pouco ao ser atingido.
- **Congelamento de quadro** (hitstop) de 40 a 80 ms ao derrubar um chefe ou acertar uma cabeça crítica.
- Tremor de tela proporcional ao evento (fraco no tiro, médio no abate de chefe, forte na bomba).

**Recompensa**
- Moedas e fragmentos saem do inimigo, voam em curva até o contador no HUD e somam com um "plin". Em sequência rápida o "plin" sobe de tom.
- O contador de dinheiro gira (o número sobe aos poucos, não pula).
- No fim da fase ou da partida, a tela de resultado **conta os números um por um**: foras, tiros na cabeça, maior combo, dinheiro ganho, com som a cada linha e um "ding" final.

**Raridade**
Definir um padrão único de raridade, usado em cartas, baús, skins e conquistas:

| Raridade | Cor | Efeito |
|---|---|---|
| Comum | branco/cinza | nenhum |
| Raro | azul | brilho leve |
| Épico | roxo | brilho pulsante + partículas |
| Lendário | dourado | raios de luz, tremor, som especial |

**Combo** (já existe no infinito)
- Levar o combo também para a campanha (sem multiplicador de moeda na campanha, só pontos e som).
- O som de abate sobe de tom com o combo (já existe; refinar).
- Ao perder o combo, um som de "vidro quebrando" baixinho.

**Pronto quando:** atirar em um inimigo, mesmo sem derrubar, dá número, som e marcador; abater um chefe congela a tela por um instante; a tela de resultado conta os números.

---

## Etapa 3 — Nível do Jackie e habilidades

O jogo tem **um só personagem jogável: o Jackie**. A progressão é o Jackie subindo de nível e ganhando habilidades e armas.

### 3.1 Nível do Jackie

- O Jackie tem um **nível de conta** que sobe com XP ganho nos dois modos (por inimigo, chefe, fase concluída e onda alcançada).
- Barra de XP no menu principal, com som de "subiu de nível" e uma tela curta mostrando o que foi desbloqueado.
- Cada nível desbloqueia algo: uma arma, uma habilidade, um espaço de habilidade, um baú grátis. Fazer uma tabela de recompensas em `dados/` cobrindo pelo menos até o nível 30.

### 3.2 Bullet Time

- A câmera lenta atual passa a se chamar **Bullet Time**. Continua na tecla `Espaço`/`E`, com a barra que enche derrubando inimigos.
- Efeito visual de Bullet Time: tela roxa, rastro atrás das balas, sons graves e música mais lenta (já existe; reforçar).
- Ganha melhorias próprias (na loja e como cartas do roguelike): duração maior, barra que enche mais rápido e, no nível máximo, **o tempo para quase completamente** (os inimigos ficam praticamente parados).

### 3.3 Habilidades desbloqueáveis

- O Jackie ganha um **segundo espaço de habilidade** (tecla `Q`), liberado por nível.
- Antes de cada fase ou partida, o jogador escolhe qual habilidade levar no `Q`.
- Sugestões (pode criar outras no mesmo tom):

| Habilidade | Efeito |
|---|---|
| Bloquear Contato | os próximos 3 inimigos que chegarem no Jackie não tiram barra de solteiro |
| Ligação da Ex | a Antonella liga; todo mundo na tela fica atordoado 2 s |
| Fúria do Solteiro | munição infinita e cadência alta por 6 s |
| Óculos Escuros | por 8 s, as cabeças ficam marcadas e todo acerto conta como tiro na cabeça |
| Visualizou e Não Respondeu | os inimigos param, ficam confusos e recuam um pouco |
| Granada de Confete | joga uma granada onde a mira estiver; fora em área |

- Cada habilidade tem tempo de recarga, ícone e som próprios, e pode ser melhorada na loja.

**Pronto quando:** o nível do Jackie sobe jogando, a câmera lenta aparece como Bullet Time e dá para escolher e usar pelo menos 4 habilidades no `Q`.

---

## Etapa 4 — Armas novas

- Cada arma é um registro em `dados/armas.js` com atributos (dano, cadência, pente, recuo, espalhamento, perfuração), comportamento especial e função de desenho em primeira pessoa (como a `desenharM16`).
- Antes da fase ou partida, o jogador escolhe a arma. A loja ganha uma aba por arma, com suas melhorias. As melhorias de **Balas** e de **Energia** continuam valendo para todas.
- Armas desbloqueadas por nível do Jackie ou por conquista.
- Sugestões (pode ajustar e criar outras):

| Arma | Como joga |
|---|---|
| M16 (atual) | equilibrada, recuo para controlar |
| Escopeta "Separação Total" | vários projéteis, empurra o inimigo para trás, ótima de perto, péssima de longe |
| Sniper "Visualizou e Não Respondeu" | lenta, atravessa todo mundo na linha, tiro na cabeça vale 4x, mira com zoom segurando o botão direito (recarregar passa para `R` só) |
| Uzis duplas | duas armas na tela, cadência absurda, espalhamento enorme |
| Lança-buquê | buquê que explode em área, recarga lenta |
| Besta do Anticupido | flecha que prende o inimigo no lugar por 2 s |

- Cada arma precisa de som próprio de tiro, de recarga e de clarão.
- Atualizar o robô de simulação de dificuldade para testar com cada arma.

**Pronto quando:** existem pelo menos 4 armas jogáveis, cada uma com sensação diferente, desenho próprio e loja própria.

---

## Etapa 5 — Modo infinito roguelike

O **modo normal (campanha) não muda**: continua com a loja de dinheiro e sem roguelike. Nada do roguelike passa para a campanha.

### 5.1 Dentro da partida (começa do zero a cada vez)

- **XP da partida:** cada inimigo dá XP. Ao subir de nível, o jogo pausa e mostra **3 cartas para escolher uma**, com animação de virar e brilho de raridade.
- **Rerrolar:** botão para sortear outras 3 cartas (quantidade limitada; aumenta pela árvore permanente).
- **Tipos de carta:**
  - atributos: dano, cadência, pente, recarga, calibre, perfuração, vida máxima, cura;
  - Energia: Descarga, Distorção, Sobrecarga, Corrente (os poderes atuais viram cartas aqui);
  - Bullet Time: duração e recarga;
  - mecânicas novas: ricochete; cupido-drone que atira sozinho; corações orbitando o Jackie que dão fora em quem encosta; "ex-namorada fantasma" que espanta inimigos próximos; balas que se dividem; chance de moeda dupla.
- **Evoluções:** quando duas cartas certas chegam ao máximo, aparece uma carta lendária de evolução. Exemplos:
  - Descarga + Corrente → **Tempestade Roxa**
  - Distorção + Bullet Time → **Pausa Dramática**
  - Cupido-drone + Ricochete → **Esquadrão do Desamor**
  - Corações orbitando + Vida máxima → **Coração Blindado**
- **Cartas amaldiçoadas** (raras, com borda vermelha): bônus grande com um custo. Exemplos: "+60% de dano, inimigos 20% mais rápidos"; "pente dobrado, recarga 50% mais lenta".
- **A cada 5 ondas:** chefe de elite. Ao vencer, cai um **baú da partida** com 1 a 3 cartas.
- **A cada 10 ondas:** o **Bar do Jackie**, uma lojinha entre ondas onde se gasta a moeda da partida ("gorjetas") em cartas, cura e rerrolagens.
- Mostrar no HUD as cartas que o jogador já tem, em ícones pequenos.

### 5.2 Fim da partida

- Tela de resumo com os números contando: onda alcançada, foras, maior combo, cartas pegas, fragmentos ganhos, XP do Jackie ganho.
- Recorde de onda e de combo continuam salvos.

### 5.3 Progressão permanente (entre partidas)

- Os fragmentos ✦ continuam sendo a moeda do infinito. Além das melhorias de Energia que já existem, passam a comprar uma **Árvore Paranormal** permanente, com nós como:
  - vida inicial maior;
  - uma carta a mais para escolher (4 em vez de 3);
  - mais rerrolagens por partida;
  - começar a partida com uma carta comum aleatória;
  - mais chance de carta rara;
  - Bullet Time começa com a barra cheia.
- A árvore é desenhada como uma árvore de verdade na tela (nós ligados por linhas, os comprados acesos).

**Pronto quando:** uma partida do infinito tem escolha de cartas a cada nível, pelo menos 25 cartas diferentes, 4 evoluções, elite a cada 5 ondas, bar a cada 10 e uma árvore permanente com pelo menos 12 nós.

---

## Etapa 6 — Baús, skins, conquistas e desafio diário

### 6.1 Moeda de baú

- Nova moeda: **Corações Partidos**. Ganha nos dois modos: conquistas, desafio diário, subir de nível o Jackie, fases concluídas pela primeira vez e marcos do infinito.
- Usada só para abrir baús. Nada é comprado com dinheiro real.

### 6.2 Baús (estilo gacha)

- Abrir um baú tem que ser um momento: o baú treme, brilha na cor da raridade, explode em partículas, a skin aparece girando, e o som muda conforme a raridade.
- Chances sugeridas: comum 60%, raro 28%, épico 10%, lendário 2%.
- **Garantia:** se passar 30 baús sem lendário, o próximo é lendário. Mostrar esse contador na tela.
- Item repetido vira Corações Partidos de volta (uma parte do valor).

### 6.3 Skins

- Tipos: **skin de arma** (cor e material da arma em primeira pessoa), **efeito de tiro** (cor da bala e do clarão), **efeito de fora** (corações, confete, raio roxo, pétalas) e **mira**.
- Formas de ganhar:
  - **baú** (a maioria);
  - **conquista ou desafio** (exclusivas). Exemplos: 500 tiros na cabeça → M16 Dourada; zerar a fase 25 → "Aliança Quebrada"; chegar à onda 30 → "Roxo do Outro Lado" animada; desafio diário 7 dias seguidos → mira especial.
- Tela de **Coleção** ("Álbum de Foras"): o que não foi desbloqueado aparece em silhueta, com a raridade visível.
- Tela para equipar skins por arma.

### 6.4 Conquistas

- Lista em `dados/conquistas.js`, com pelo menos 30 conquistas em níveis (bronze, prata, ouro). Exemplos: foras totais, tiros na cabeça, combo máximo, ondas, chefes derrotados sem perder barra de solteiro, zerar com cada arma.
- Ao conquistar: aviso deslizando no canto, com som, durante a própria partida.

### 6.5 Desafio diário

- Uma partida do modo infinito com **semente baseada na data** (por exemplo `2026-12-18`): todos os jogadores enfrentam as mesmas ondas e recebem as mesmas ofertas de carta no mesmo dia.
- Pode ter uma regra especial por dia (só escopeta, sem Bullet Time, inimigos rápidos...), sorteada pela mesma semente.
- Uma tentativa valendo recompensa por dia; outras tentativas são só por diversão.
- Botão **"Copiar resultado"**, que copia um texto para colar no grupo dos amigos, por exemplo: `Desafio do Jackie 18/12 · onda 23 · combo 87 · 54.320 pts`.
- Não há placar online (precisaria de servidor). A comparação é pelo texto copiado.

**Pronto quando:** dá para abrir baús com animação por raridade, equipar pelo menos 20 skins, ver a coleção, ganhar conquistas jogando e jogar o desafio do dia com o botão de copiar resultado.

---

## Etapa 7 — Arte: retrabalhar o que está fraco

**Diagnóstico atual:**
- As artes recortadas (Jackie, Medusas, Dakry, Antonella, Fusão) estão boas, mas alguns recortes têm sobras brancas, principalmente perto dos pés e das sombras.
- Os **inimigos comuns desenhados por código** (retângulos e círculos) e os **chefes sem imagem** (Touro Safadão, O Seresteiro, O Marombeiro) destoam muito das artes pintadas. São a prioridade.

**O que fazer:**

1. **Refazer os recortes.** Usar o `rembg` (ver Anexo A) a partir das imagens originais, se o dono tiver; senão, limpar os PNGs atuais: tirar o halo branco das bordas, apagar restos de fundo e cortar o espaço vazio. Guardar os originais em `assets/originais/`.
2. **Redesenhar em código os inimigos e chefes sem imagem**, com mais detalhe: contorno escuro, sombreado, dois ou três tons por cor, animação de andar melhor, rosto expressivo (olhos de coração, lágrimas ao levar fora). Pode ser canvas direto ou SVG desenhado uma vez e guardado em cache, como os cenários.
3. **Criar variedade de inimigos comuns**: vários tipos (rápido e fraco, lento e resistente, um que pula, um que joga beijo como projétil), cada um com visual próprio.
4. **Buscar arte livre** (CC0 ou equivalente) para ícones de cartas, efeitos, partículas e interface. Fontes no Anexo A. Toda arte de terceiros fica registrada num `CREDITOS.md` com nome, autor, link e licença.
5. **O que não der para fazer bem por código** (por exemplo, uma ilustração pintada nova de um chefe), listar em `PEDIDOS_DE_ARTE.md`: qual personagem, pose, tamanho em pixels e fundo transparente. O dono do jogo providencia a imagem, e você faz o recorte e a integração quando ela chegar.
6. Ícones de habilidade e de carta, molduras de raridade e o visual da Árvore Paranormal também entram nesta etapa.

**Regras:** só personagens inventados e adultos; nenhuma pessoa real; nenhum símbolo de povo ou religião (ver `HISTORICO.md`, seção 2).

**Pronto quando:** nenhum inimigo ou chefe na tela parece "feito de retângulos" ao lado das artes pintadas, os recortes não têm sobras brancas e o `CREDITOS.md` existe.

---

## Etapa 8 — Som e música

- Trocar os sons de oscilador solto por efeitos feitos com o **ZzFX** (ver Anexo A): tiro com camadas (estalo + grave + mecânica), acerto, tiro na cabeça, abate, moeda, nível, carta, baú por raridade, conquista.
- Usar o **jsfxr** como ferramenta para desenhar os sons e copiar os parâmetros para o código.
- Variar levemente o tom de sons repetidos (tiro, moeda) para não cansar.
- Música: uma trilha por cenário (cidade, cemitério, boate, igreja), uma de chefe mais intensa e uma de menu. Ainda feitas no navegador, mas com mais camadas que hoje.
- Controle de volume separado para música e efeitos no menu de pausa.

**Pronto quando:** cada ação importante tem um som próprio e reconhecível, e dá para ajustar o volume da música e dos efeitos separadamente.

---

## Etapa 9 — Equilíbrio e testes finais

- Atualizar o robô de simulação para jogar a campanha com cada arma e o infinito com cartas sorteadas, e ajustar a curva de dificuldade e os preços.
- Conferir desempenho: o jogo deve manter 60 FPS com muitos inimigos e partículas. Limitar partículas se precisar.
- Testar o save: começar do zero, carregar um save antigo, apagar progresso.
- Testar pelo `index.html` local e pelo link do GitHub Pages.
- Atualizar o `HISTORICO.md` (arquivos, controles, como mexer) e gerar o zip novo para distribuição.

---

## Anexo A — Repositórios do GitHub para usar

Conferidos em 18 de dezembro de 2026. Antes de usar qualquer um, confira a licença na página do repositório. Prefira MIT, Unlicense ou CC0. Copie só o arquivo necessário para `lib/`, junto com a licença.

| Repositório | Para quê | Licença |
|---|---|---|
| `KilledByAPixel/ZzFX` | efeitos sonoros minúsculos gerados por código, ideal para este jogo | MIT |
| `grumdrig/jsfxr` | ferramenta para desenhar sons de jogo e exportar os parâmetros | Unlicense |
| `goldfire/howler.js` | tocar arquivos de áudio, **só se** o jogo passar a ter músicas em arquivo | MIT |
| `tweenjs/tween.js` | animações suaves (números saltando, contadores, cartas virando). Também dá para escrever funções de suavização próprias, que são poucas linhas | conferir no repositório |
| `mrdoob/stats.js` | contador de FPS para testar desempenho | MIT |
| `KilledByAPixel/LittleJS` | **só como referência** de código de partículas, tremor de tela e efeitos; não trocar o jogo para esse motor | MIT |
| `danielgatis/rembg` | remover fundo de imagens para refazer os recortes (ferramenta em Python, usada no computador; não vai dentro do jogo) | MIT |
| `Tiddybub/2d-assets` | lista de artes 2D livres (CC0) por gênero, para ícones e efeitos; conferir a licença de cada arte | conferir por arte |

Também vale o site **kenney.nl** (artes e sons de jogo em CC0), que não é do GitHub.

**Evitar:** `imgly/background-removal-js` dentro do jogo, porque a licença AGPL obrigaria a liberar o jogo inteiro nas mesmas condições.

**Como pesquisar mais:** quando precisar de algo que não está aqui, procure no GitHub, leia o README e a licença, e prefira projetos pequenos, sem dependências e mantidos recentemente. Registre o que usar no `CREDITOS.md`.

---

## Anexo B — Resumo das decisões do dono do jogo

- Personagem jogável: **só o Jackie**. Ele sobe de nível e desbloqueia habilidades e armas.
- **Bullet Time** é a habilidade de parar/desacelerar o tempo (a câmera lenta atual) e continua no jogo.
- Roguelike **só no modo infinito**. A campanha continua como está.
- Skins por **conquista, desafio e baú** com raridade estilo gacha.
- **Nada pago com dinheiro real.**
- Desafio diário: sim.
- GitHub para versionar, publicar e buscar ferramentas e artes.
- Uma sessão do Claude Code seguindo as etapas, sem vários agentes editando ao mesmo tempo.
- Liberdade para retrabalhar tudo que estiver simples ou mal feito, mantendo a estética.
