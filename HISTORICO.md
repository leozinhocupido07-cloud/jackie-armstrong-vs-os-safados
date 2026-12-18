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
- Também dá para gerar o pacote `Jackie Armstrong VS Os Safados.zip` (cerca de 3 MB; só o jogo e os créditos). Ele não vai mais para o GitHub: é gerado só quando for distribuir.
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

## 12. Plano 2.0, Etapa 2: "suco" (18/12/2026)

Cada ação agora tem retorno imediato, nos dois modos. Dificuldade, save e semente não mudaram.

- **Número de dano** em todo acerto (normal, na cabeça em rosa, crítico em dourado com "FORA!"), saltando e sumindo.
- **Marcador de acerto** (um X na mira) com "tic"; na cabeça o X é maior e vem com um "TOC" grave.
- **Hitstop**: o jogo congela 80 ms ao derrubar um chefe e 40 ms numa cabeça crítica.
- Inimigo piscando e levando um tranco para trás ao ser atingido. Tremor de tela proporcional (tiro leve, cabeça média, chefe e bomba fortes).
- **Moedas e fragmentos** saem do inimigo e voam até o contador, com um "plin" que sobe de tom em sequência. O contador **gira** em vez de pular. O ganho real é salvo na hora; só o número na tela acompanha as moedas.
- **Combo na campanha**: agora há pontos (placar no HUD e no resultado, sem dinheiro extra). O som de abate sobe por uma escala musical; ao perder um combo de 5 ou mais toca um vidro quebrando baixinho e aparece "COMBO PERDIDO".
- **Tela de resultado** conta linha por linha (foras, tiros na cabeça, maior combo, pontos, ganho) com som a cada linha e um "ding" no fim. Clicar fora dos botões pula a contagem.
- **Raridades** definidas em `dados/raridades.js` com o brilho pronto em `suco.js` (raro azul, épico roxo pulsando com partículas, lendário dourado com raios e tremor). Ainda não aparecem no jogo: entram com cartas, baús e skins.
- Testado: sem erros no console; um robô mostrou a mesma curva de dificuldade (fases 1 a 7 vencidas, 9 perdida, infinito até a onda 6); mesma semente com tiros dá o mesmo resultado; o pior quadro (30 inimigos, 20 números, 40 moedas) desenha em menos de 1 ms.

## 13. Plano 2.0, Etapa 3: nível do Jackie, Bullet Time e habilidades (18/12/2026)

- **Nível do Jackie**: o XP vem de abates (2, chefe 40), fases concluídas (60 + 10 por fase) e ondas do infinito (15 por onda). O nível N custa 80 + 25×N XP para o próximo; o nível 30 pede cerca de 13 mil XP. O menu mostra a barra de XP, e a tela de resultado ganhou a linha XP.
- **Recompensas** (`dados/niveis.js`, níveis 2 a 30): espaço do Q e Bloquear Contato no nível 3; Fúria no 5; Óculos no 8; Granada no 12; Ligação da Ex no 15; Visualizou e Não Respondeu no 18; dinheiro ou fragmentos de bônus em vários níveis. Armas (níveis 4, 9, 13, 20, 25) e baús grátis aparecem na lista como *em breve* e passam a valer quando as Etapas 4 e 6 chegarem. Ao subir de nível, uma tela mostra o que foi desbloqueado e entrega os bônus uma única vez.
- **Bullet Time**: a câmera lenta foi renomeada. Ganhou vinheta roxa, rastro das balas, batida grave e um som ao acabar. Na loja, aba **BULLET TIME** (dinheiro): duração (+1 s por nível), carga da barra (+20% por nível) e tempo parado (no nível máximo os inimigos andam a 3% da velocidade).
- **Habilidades do Q** (6): Bloquear Contato, Ligação da Ex (a Antonella liga), Fúria do Solteiro, Óculos Escuros, Visualizou e Não Respondeu e Granada de Confete. Cada uma tem recarga, ícone e som próprios e uma melhoria na aba **HABILIDADES Q** da loja (efeito maior e recarga 15% menor por nível). A escolha é feita na tela de fala de cada fase e numa tela de preparo antes do Modo Infinito, e fica salva.
- **Save v3**: novos campos `xp`, `nivelVisto` e `habQ`. Quem já tinha progresso ganha XP estimado e vê a tela de desbloqueios com tudo que já merecia (o backup do save antigo continua automático).
- Testado: migração de saves v1 e v2; curva de XP; as 6 habilidades por script (bloqueio, atordoamento, fúria, óculos, recuo e granada em área); Bullet Time a 3%; um robô sem usar o Q manteve a mesma dificuldade e a mesma semente dá o mesmo resultado; sem erros no console.

## 14. Plano 2.0, Etapa 4: armas novas (18/12/2026)

Cinco armas além da M16. A escolha aparece antes da fase e antes do modo infinito (a tela de preparo agora abre sempre).

| Arma | Nível | Como joga |
|---|---|---|
| M16 | 1 | equilibrada; ficou exatamente como era |
| Escopeta "Separação Total" | 4 | oito chumbos por tiro, empurra o alvo, forte de perto e fraca de longe |
| Sniper "Visualizou e Não Respondeu" | 9 | atravessa todo mundo na linha, cabeça vale 4x, zoom segurando o botão direito |
| Uzis duplas | 13 | uma em cada mão, cadência altíssima e muito espalhamento |
| Lança-buquê | 16 (era 20 até a Etapa 9) | o buquê voa até a mira e explode em área; ótimo contra grupos |
| Besta do Anticupido | 20 (era 25 até a Etapa 9) | a flecha prende o inimigo por 2 s (chefes 1 s, com intervalo de 4 s entre uma prisão e outra) |

- **Loja**: a aba ARMA virou ARMAS, com um botão por arma no topo. Cada arma tem cadência, recuo, precisão, pente e recarga, e as cinco novas têm uma melhoria só delas. Balas, Energia e Bullet Time valem para todas. O que já estava comprado ficou na M16.
- **Bala perfurante** dá +10% de dano na Sniper e no Lança-buquê, que já acertam vários de uma vez.
- **Granada de Confete** passou a usar um dano-base próprio, para valer o mesmo com qualquer arma.
- **Save versão 4**: guarda a arma escolhida. Saves antigos são convertidos.
- **Equilíbrio**: ajustado com um robô que joga as fases e o infinito com cada arma, com e sem melhorias.
- **Desbloqueio por conquista** fica para a Etapa 6, quando as conquistas existirem.

## 15. Plano 2.0, Etapa 5: modo infinito roguelike (18/12/2026)

Só o modo infinito mudou; a campanha continua igual. As melhorias da loja continuam valendo no infinito (decisão do dono) e as cartas somam em cima, zerando a cada partida.

- **XP da partida**: cada fora dá XP; ao subir de nível o jogo para e mostra 3 cartas. Dá para sortear outras (1 vez por partida, mais com a árvore e o bar). Clique no primeiro meio segundo é ignorado, para o tiro não escolher carta sem querer.
- **34 cartas**: 25 normais, 4 evoluções e 5 amaldiçoadas (borda vermelha, bônus grande com um custo).
- **Evoluções**, quando as duas cartas do par estão no máximo:

| Cartas | Evolução |
|---|---|
| Descarga + Corrente | Tempestade Roxa |
| Distorção + Tempo de sobra | Pausa Dramática |
| Cupido-drone + Ricochete | Esquadrão do Desamor |
| Corações em órbita + Casca grossa | Coração Blindado |

- **Elite a cada 5 ondas**, com aura dourada; derrubar abre um baú com 1 a 3 cartas.
- **Bar do Jackie a cada 10 ondas**: cartas, cura e sorteios pagos com gorjetas, que só valem na partida.
- **Árvore Paranormal**: 14 nós permanentes pagos com fragmentos. Abre pelo preparo do infinito e pela aba PARANORMAL da loja.
- **Dificuldade**: da onda 8 em diante a vida dos inimigos cresce 25% por onda (`crescimentoInfinito`, em `base.js`). Sem isso, quem tinha melhorias nunca perdia.
- **Desempenho**: o brilho do inimigo atingido usa uma imagem pronta em vez de um filtro por quadro.
- **Save versão 5**: guarda a árvore. Saves antigos são convertidos.

## 16. Plano 2.0, Etapa 6: baús, skins, conquistas e desafio diário (18/12/2026)

Coisas para colecionar e um motivo para voltar todo dia. Nada disso deixa o Jackie mais forte e nada se paga com dinheiro real.

- **Corações Partidos 💔**: só servem para abrir baús de skin (100 cada). Vêm de conquistas (40/80/150), nível (25), fase concluída pela primeira vez (30), cada 5 ondas novas no infinito (50) e desafio do dia (100, mais 20 por dia seguido, até +120).
- **Baús**: 60% comum, 28% raro, 10% épico, 2% lendário, com as chances na tela. Depois de 30 baús sem lendário, o próximo é garantido. Repetida devolve 25/40/80/200. Os baús da tabela de níveis agora existem; o do nível 30 é lendário.
- **33 skins**: 13 de arma, 7 de efeito de tiro, 7 de efeito de fora e 6 de mira. O plano dizia 32, mas a lista aprovada somava 33.
- **Exclusivas** (não saem em baú):

| Skin | Como ganhar |
|---|---|
| M16 Dourada | 500 tiros na cabeça |
| Aliança Quebrada (efeito de fora) | zerar a fase 25 |
| Roxo do Outro Lado (arma) | chegar à onda 30 |
| Mira do Compromisso | 7 desafios diários seguidos |

- **Álbum de Foras**: o que falta aparece em silhueta, com a raridade. Clicar em uma skin sua equipa; as de arma são escolhidas para cada arma.
- **36 conquistas**: 12 temas com bronze, prata e ouro. O aviso desliza no canto sem pausar o jogo. Foras, tiros na cabeça e chefes contam a partir desta versão, porque antes o total não era guardado.
- **Desafio do dia**: a data sorteia a partida, a arma, a habilidade e uma de oito regras. Loja e árvore não valem nele (decisão do dono), então todos jogam iguais. Só a primeira tentativa do dia conta, já ao começar. Um botão copia o resultado para mandar no grupo.
- **Save versão 6**: saves antigos são convertidos e recebem uma vez os prêmios atrasados de níveis, fases e ondas.

## 17. Plano 2.0, Etapa 7: arte (18/12/2026)

**Recortes.** As 13 imagens pintadas tinham restos brancos entre braços, cabelo, chifres e pés. Foram limpas uma a uma, sem apagar o que é branco de verdade (máscara, camisa, cabelo prateado). As versões antigas estão em `assets/originais/`.

**Chefes redesenhados.** Touro Safadão, O Seresteiro e O Marombeiro eram retângulos e círculos. Agora têm corpo, roupa, sombra, rosto, animação de andar, pose de ataque e choro. A área de acerto deles ficou mais larga, para o tiro no ombro desenhado contar; o efeito na dificuldade foi mínimo (a fase 1 ficou meio segundo mais curta no robô).

**Quatro inimigos comuns novos**, inventados e adultos, misturados com a Medusa e o Dakry nos dois modos, com três combinações de cores cada:

| Tipo | Como joga | Estreia |
|---|---|---|
| O Emocionado | rápido e fraco | fase 4, onda 2 |
| O Grude | lento e resistente, com um urso gigante | fase 7, onda 4 |
| A Saltitante | anda aos pulos | fase 11, onda 6 |
| O Manda-Beijo | para de longe e joga dois beijos, que dá para estourar | fase 14, onda 8 |

Com todos liberados, são 40% dos comuns. As ondas das fases 1 a 3 e a onda 1 são as mesmas de antes.

**Ícones, molduras e árvore.** Os emojis das cartas, da árvore, das conquistas, das regras do desafio e das habilidades viraram 65 ícones próprios. Cartas, baús e álbum ganharam molduras por raridade. A Árvore Paranormal tem tronco, casca, folhas, névoa e energia correndo nos galhos comprados.

**Ficou de fora.** O pacote de partículas da Kenney (grátis, CC0): o site pede uma confirmação de salvar no computador, e o arquivo não chegou. Os efeitos atuais continuam.

**Conferido.** Robô nas 25 fases com as 6 armas e no infinito, antes e depois: duração e vida que sobra perto das anteriores, com mais variação da fase 20 em diante. Os novos estreiam na hora certa, o beijo estoura, a cabeça acompanha o pulo e o desafio do dia sai igual em saves diferentes.

## 18. Plano 2.0, Etapa 8: som e música (18/12/2026)

**Efeitos.** Os "bips" antigos viraram 77 efeitos próprios, calculados pelo ZzFX (MIT, em `lib/`). Tiro em camadas e recarga para cada arma, sons diferentes para acerto, cabeça, abate, moeda, cartas, baús por raridade, conquistas, habilidades e um toque de entrada para cada um dos dez chefes. Os repetidos variam de tom, e no Bullet Time tudo fica mais grave.

**Músicas.** Seis trilhas em synthwave sombrio, compostas para o jogo: menu, cidade, cemitério, boate, igreja e chefe. Combo 5 acrescenta o arpejo e combo 15 a melodia; Bullet Time abafa e desacelera; pausa e cartas abafam; o chefe troca a trilha.

**Volumes.** Música e efeitos separados, na pausa e no botão de alto-falante do menu. A tecla M desliga tudo. O save passou para a versão 7 e guarda os volumes; "apagar tudo" não mexe neles.

**Para ouvir e ajustar.** Abra `sons.html`: toca cada som e música separadamente. Os valores ficam em `dados/sons.js` e `dados/musicas.js`.

**Corrigido de passagem.** A explosão do lança-buquês ainda usava a largura antiga dos inimigos largos da Etapa 7.

**Conferido.** Trocar os sons não mudou nenhum resultado do robô, na campanha e no infinito. Todos os efeitos e músicas foram gravados e medidos: nenhum mudo, nenhum estourado, nem com tudo em 100%. Se soa bem, só ouvindo.

## 19. Plano 2.0, Etapa 9: equilíbrio e testes finais (18/12/2026)

**Robô novo.** Começa do zero, compra na loja com o que ganhou e tenta de novo quando perde. Tem três perfis: bom, mediano e fraco (reage devagar, mira tremida).

**Campanha desafiadora** (escolha do dono). Média de derrotas nas 25 fases, com as seis armas:

| Perfil | Antes | Depois |
|---|---|---|
| Bom | 0 | 1,4 |
| Mediano | 2,1 | 8,2 |
| Fraco | 9,2 | 20,9 |

As fases 1 a 5 ficaram mais leves e os picos da Cupida e da Rainha foram suavizados. Nenhuma fase trava. Quem tem mira fraca sofre mais com a Escopeta (38 a 59 derrotas) e menos com as Uzis (3 a 7). São robôs: servem para comparar, não para prever uma partida.

**Preços e armas.** O preço das melhorias sobe 42% por nível (era 32%). As melhorias das Uzis ficaram mais caras e as das outras armas novas, mais baratas. O Lança-buquê libera no nível 16 (era 20) e a Besta no 20 (era 25). Ninguém perde nada do que já tem.

**Infinito.** Continua igual, então recordes e desafio do dia valem. Comprar toda a Energia e a árvore leva de 1h30 a quase 3 horas, conforme a arma.

**Desempenho.** Todos os efeitos passam pela função `efeito()` (`suco.js`), com um limite único. Textos e avisos sempre aparecem. Com 60 inimigos e as Uzis cheias de cartas, o pior quadro levou 8 ms de processador no computador do dono (o limite para 60 FPS é 16,7).

**Saves.** Testados do zero, das versões 1 a 7 e apagando tudo.

## 20. Dinheiro no modo infinito (18/12/2026)

Pedido do dono: há muita coisa para comprar. O infinito agora dá dinheiro além dos fragmentos: por inimigo, por chefe ou elite e ao terminar cada onda, subindo com a onda. O combo não multiplica o dinheiro.

Com os robôs, uma partida até a onda 9 a 12 rendeu de $3 mil a $6 mil em 5 a 9 minutos. A campanha continua pagando mais por minuto. As ondas não mudaram, e a dificuldade da campanha ficou perto da anterior (derrotas: bom 1,4, mediano 7,1, fraco 17,9).

Os valores ficam em `dados/dificuldade.js`, em `dinheiroInfinito`.

---

## Arquivos do projeto

| Arquivo | O que tem |
|---|---|
| `index.html` | página que carrega tudo |
| `base.js` | espaço de nomes `JACKIE`, números aleatórios com semente, contador de FPS (tecla F3) |
| `dados/dificuldade.js` | **dificuldade de cada fase da campanha** |
| `dados/melhorias.js` | lista de melhorias da loja e a fórmula de preço |
| `dados/armas.js` | valores de todas as armas e as melhorias de cada uma |
| `dados/habilidades.js` | Bullet Time e as 6 habilidades do Q (nomes, recargas, valores) |
| `dados/niveis.js` | curva de XP e tabela de recompensas do nível 2 ao 30 |
| `dados/cartas.js` | as 34 cartas do infinito e os preços do bar |
| `dados/arvore.js` | os 14 nós da Árvore Paranormal (efeito, preço e lugar na tela) |
| `dados/skins.js` | as 33 skins: nome, raridade, cores e como ganhar as exclusivas |
| `dados/baus.js` | preço do baú, garantia, devolução e tudo que dá Corações Partidos |
| `dados/conquistas.js` | as 36 conquistas, metas e prêmios |
| `dados/desafios.js` | as oito regras do desafio diário |
| `skins.js` | skin equipada, cores da arma e do tiro, efeitos de fora e miras |
| `baus.js` | sorteio dos baús de skin |
| `conquistas.js` | contagem das conquistas, skins exclusivas e o aviso no canto |
| `desafio.js` | desafio diário: sorteio pela data, sequência de dias, prêmio e copiar resultado |
| `telas_colecao.js` | telas de baús, álbum, conquistas e desafio |
| `cartas.js` | XP da partida, sorteio e efeito das cartas, elite, baú, bar e árvore |
| `cartas_efeitos.js` | cartas que agem sozinhas: ricochete, drone, corações, fantasma, raios |
| `telas_infinito.js` | telas de cartas, baú, bar e árvore, e as cartas no HUD |
| `conta.js` | XP, nível do Jackie, desbloqueios e a tela "subiu de nível" |
| `habilidades.js` | uso e efeitos das habilidades do Q e o botão Q do HUD |
| `dados/raridades.js` | as quatro raridades (Comum, Raro, Épico, Lendário), cores e chance nos baús |
| `suco.js` | números de dano, marcador de acerto, hitstop, moedas voando, resultado contando, brilho de raridade, sons de combo |
| `save.js` | progresso salvo, com versão, migração e cópia de segurança |
| `nucleo.js` | constantes, imagens, estado global, mouse/teclado e laço principal |
| `desenho.js` | funções de desenho usadas por todas as telas |
| `partida.js` | início da partida, ondas, criação de inimigos e atualização a cada quadro |
| `tiro.js` | acerto, dano, tiro na cabeça, habilidade e recarga |
| `desenho_inimigos.js` | desenho dos inimigos e chefes |
| `dados/inimigos.js` | os quatro inimigos comuns novos: vida, velocidade, estreia e tamanho |
| `inimigos.js` | como eles andam, pulam e mandam beijo, e o tamanho do alvo de cada um |
| `figuras.js` | ferramentas de pintura e o desenho dos quatro inimigos novos |
| `figuras_chefes.js` | desenho do Touro, do Seresteiro e do Marombeiro |
| `icones.js` | todos os ícones do jogo |
| `molduras.js` | molduras de raridade e a arte da Árvore Paranormal |
| `CREDITOS.md` | quem fez o quê e as licenças |
| `PEDIDOS_DE_ARTE.md` | pedidos opcionais de ilustração e como colocar no jogo |
| `hud.js` | desenho da partida e da interface |
| `telas.js` | menu, fases, fala do Jackie, loja, resultados e pausa |
| `main.js` | liga o jogo (carrega por último) |
| `fases.js` | nomes das 25 fases e qual chefe aparece em cada uma |
| `chefes.js` | os chefes e suas habilidades |
| `infinito.js` | combo, estilhaços, caixas de poder |
| `arma.js` | desenho da M16 em primeira pessoa |
| `arma_desenhos.js` | desenho das outras cinco armas e da luneta |
| `arsenal.js` | arma escolhida, buquê, flecha que prende, sons e ícones das armas |
| `cenario.js` | os quatro cenários |
| `falas.js` | **todas as piadas do Jackie** (pode editar à vontade) |
| `som.js` | liga o áudio e separa os canais de música e de efeitos |
| `efeitos_som.js` | toca os efeitos (tiro, recarga, abate, raridade, chefe) |
| `musica.js` | instrumentos e tocador das trilhas |
| `volume.js` | controles de volume e a tela SOM |
| `dados/sons.js` | **todos os efeitos sonoros** e o volume de cada um |
| `dados/musicas.js` | notas, ritmo e velocidade das seis músicas |
| `lib/zzfx.js` | calculadora de sons ZzFX (de terceiros, licença MIT) |
| `sons.html` | página para ouvir cada som e música |
| `assets/` | imagens recortadas do Jackie, Medusa, Dakry, Antonella e da Fusão |

## Controles

| Tecla | Ação |
|---|---|
| Mouse | mirar |
| Clique (segurar) | atirar |
| `R` ou botão direito | recarregar (na Sniper, só `R`) |
| Botão direito (segurar), na Sniper | zoom |
| `Espaço` ou `E` | Bullet Time (quando a barra estiver cheia) |
| `Q` | habilidade escolhida (libera no nível 3 do Jackie) |
| `1` a `5` | escolher carta no modo infinito (`R` sorteia outras) |
| `M` | ligar/desligar todo o som (volumes na pausa e no menu) |
| `F3` | mostrar/esconder o contador de FPS |
| `Esc` | pausar |

## Como mexer

- **Trocar piadas**: edite `falas.js`.
- **Adicionar um personagem**: coloque a imagem recortada (fundo transparente) em `assets/`, registre-a na lista `SPRITES` no começo do `nucleo.js` e use o nome em `chefes.js` (`sprite`) ou em `dados/inimigos.js` (`imagem`). O passo a passo está em `PEDIDOS_DE_ARTE.md`. Só entram personagens adultos e inventados, no mesmo espírito da seção 2.
- **Mudar dificuldade e preços**: a dificuldade de cada fase está em `dados/dificuldade.js`; a vida base dos inimigos (`vidaBase`) está em `partida.js`; preços e melhorias estão em `dados/melhorias.js`; valores da arma em `dados/armas.js`.
- **Criar uma skin**: acrescente uma linha em `dados/skins.js`. Mira nova também precisa do desenho em `skins.js`.
- **Apagar o progresso**: botão no menu do jogo.

## Ideias para depois

- Jogar com os amigos e ver quais fases ou chefes ficaram chatos ou fáceis demais.
- Ajustar sons e música (ainda são bem simples).
- Mais chefes e mais personagens do RPG.
