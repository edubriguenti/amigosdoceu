# Histórico de alterações

Registro cumulativo, mais recente primeiro. Planejamento em `docs/proximas-etapas.md`.

## 2027-01-02: páginas de igreja e de aparição com mapa, ficha e lugares próximos

- **PR:** #125
- **Problema:** (1) as páginas de igreja e de aparição não mostravam onde o lugar fica; a de igreja não tinha nem link para um mapa. (2) Estilo, tipo, capacidade, cidade e temas estavam cadastrados e não apareciam. (3) Nenhuma data do calendário, e Nossa Senhora de Lourdes (11/02) e de Fátima (13/05) nem estavam nele. (4) Fora as conexões, a visita acabava ali: nenhuma sugestão de outro lugar. (5) No celular, a foto ocupava 60% da tela antes do título. (6) Para o Google, cada aparição era um evento com data marcada, organizado por "Amigos do Céu", e as igrejas usavam um tipo que não existe no schema.org. (7) Miniaturas que falhavam em "Conexões" viravam o ícone de imagem quebrada.
- **Solução:** página comum em `components/lugares/PaginaLugar.js`, com regras puras em `lib/fichaLugar.js`: ficha com links para a galeria filtrada, mapa do lugar, lugares mais próximos com a distância, "Conheça também" com o motivo e as datas do calendário com link para o próximo dia. `/mapa?lugar=tipo:slug` abre o mapa geral no lugar, com o balão aberto. SEO em `lib/seoLugares.js`.
- **Benefício:** quem abre uma igreja ou aparição vê onde ela fica, quando é celebrada e o que visitar em seguida.
- **Mudanças de comportamento:** Lourdes e Fátima entram no calendário, na busca, em Santos do Dia e no feed `/calendario.ics?tipos=todas`, como "Memória" (no calendário romano, são facultativas). São Pedro e São Paulo e São Tiago passam a citar também a Basílica de São Pedro e a Catedral de Santiago. O mapa pequeno só é baixado quando a seção chega perto da tela e, no celular, não prende o dedo ao rolar. O JavaScript inicial das duas páginas subiu cerca de 10 kB.
- **Testes:** `tests/fichaLugar.test.mjs` (10 testes novos; 176 no total), lint sem erros, build e os quatro validadores. No navegador, em 390 px e 1280 px: sem rolagem lateral nem erros, alvos de toque de 44 px, mapa, balão e links do calendário.
- **Limitações:** neste ambiente o acesso ao OpenStreetMap e ao Wikimedia é bloqueado, então o fundo do mapa e as fotos não foram vistos. Seis das sete aparições ainda usam uma ilustração provisória.

## 2027-01-01: caderno de intenções que não perde nada, ligado ao terço e à novena

- **PR:** #124
- **Problema:** (1) perda de dados: com `/intencoes` aberta em duas abas, anotar na segunda apagava o que foi anotado na primeira; conteúdo corrompido era apagado ao abrir a página. (2) Não dava para corrigir uma intenção, desfazer uma remoção nem fazer cópia de segurança. (3) No celular, a primeira intenção aparecia depois de 1.512 px de texto. (4) Tocar duas vezes em "Rezei" apagava a data da última oração. (5) O caderno não conversava com a oração: quem rezava o terço ou a novena por alguém tinha de voltar e marcar à mão.
- **Solução:** regras puras em `lib/intencoesRegras.js` e estado único em `hooks/useIntencoes.js`. Página refeita no tema do site: editar, "Rezei por todas", "Desfazer", filtro só com as categorias em uso, graças alcançadas à parte, baixar e restaurar cópia (a restauração soma). Ao começar o terço, a pessoa escolhe por quais intenções o oferece; elas aparecem durante a oração, também no modo contemplativo, e o dia é anotado ao chegar ao fim. Na novena, a intenção pode vir do caderno, e o "Amém" de cada dia também é anotado.
- **Benefício:** o que a pessoa anota fica guardado, e rezar por alguém vira parte do terço e da novena.
- **Mudanças de comportamento:** remover não pede mais confirmação (tem "Desfazer"); numa graça alcançada, "Rezei" some até tocar em "Voltar a rezar". Intenções antigas continuam valendo. `AvisoDesfazer` e `baixarArquivo` saíram de `/favoritos` para uso comum.
- **Testes:** `npm test` 166/166 (10 novos); `npm run lint` 0 erros (8 avisos preexistentes); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, caderno em 390px e 1280px, terço e novena em 390px): duas abas, dados corrompidos, armazenamento cheio, cópia baixada e restaurada, arquivo errado, terço inteiro com recarga no meio, novena com intenção do caderno editada depois, `/favoritos`; no caderno, alvos de 44px e sem rolagem horizontal. A primeira intenção passou de 1.512 para 358 px do topo no celular.
- **Limitações:** sem leitor de tela. O que já foi apagado pelo erro antigo não volta. Desmarcar um dia da novena não desfaz a anotação no caderno. O primeiro `npm run build` voltou a falhar em `next/font` (Google Fonts) e passou ao repetir.

## 2026-12-31: Conexões da Bíblia com progresso que confere, e trilhas que se concluem

- **PR:** #123
- **Problema:** (1) nenhuma trilha podia ser concluída: o bônus de 50 XP nunca foi programado, e quem lia as 28 conexões continuava com "0 trilhas concluídas". (2) Ler a página de uma trilha não contava nada. (3) O dia virava às 21h no Brasil (data em UTC): o desafio trocava no meio da noite e a sequência somava um dia a mais. (4) A sequência antiga continuava aparecendo depois de semanas sem uso. (5) Abrir `/conexoes` já dava a primeira conexão como descoberta, e a página abria sempre na mesma. (6) Errar o desafio não dizia "errou", e ao recarregar sumia a alternativa marcada. (7) Duas abas abertas apagavam o progresso uma da outra.
- **Solução:** regras puras em `lib/conexoesProgresso.js` e estado único em `hooks/useProgresso.js`, no dia civil da pessoa. `hooks/useLeitura.js` conta uma conexão quando o fim do texto fica três segundos na tela, em `/conexoes` e nas trilhas. A página da trilha mostra o progresso, "✓ Lida" em cada conexão e, no fim, a próxima trilha. `/conexoes` abre na primeira conexão ainda não lida; Minha Jornada leva direto à trilha em andamento.
- **Benefício:** a trilha tem começo, meio e fim, e os números mostrados correspondem ao que a pessoa leu.
- **Mudanças de comportamento:** passar depressa pelas conexões não dá mais XP. Quem já tinha lido uma trilha inteira recebe a conclusão e os 50 XP na próxima visita. O que já foi descoberto continua valendo.
- **Testes:** `npm test` 156/156 (8 novos); `npm run lint` 0 erros (8 avisos preexistentes); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px, fuso de São Paulo): 20h30 e 21h30 do mesmo dia, virada com a aba aberta, errar, recarregar e acertar, trilha do começo ao fim, rolagem rápida, duas abas, `?ref=`, dados antigos e corrompidos, sem rolagem horizontal e sem erros de página.
- **Limitações:** "lida" é uma estimativa pelo tempo na tela. Quem respondeu ao desafio depois das 21h na véspera da atualização pode encontrar o do dia seguinte já respondido. Sem leitor de tela.

## 2026-12-30: novena rezada um dia de cada vez, e terço que sempre conta

- **PR:** #122
- **Problema:** (1) Terminar o terço e sair por "Voltar ao Início" ou "Minha Jornada" não o registrava: só o botão "Finalizar" contava, e Minha Jornada mostrava "0 completos · Terço em andamento". (2) Para rezar um dia da novena no celular era preciso rolar cerca de 1.400 px, abrir o dia numa lista e depois marcar um círculo. (3) Rezar a novena não contava na sequência de oração, ao contrário do terço e das orações. (4) Os textos dos dias só existiam depois de iniciar a novena: não dava para ler antes, nem os buscadores os viam. (5) Marcar dias fora de ordem apontava o próximo dia errado; desmarcar um dia fazia o site dizer que a pessoa já tinha rezado hoje; duas abas abertas apagavam o progresso uma da outra. (6) "Resetar" apagava as estatísticas do rosário num toque, sem perguntar.
- **Solução:** `components/novenas/RezarNovena.js`, um painel com a intenção da pessoa, leitura, meditação, oração do dia, Pai-Nosso, Ave-Maria e Glória, e "Amém" para marcar o dia. A página mostra primeiro o dia de hoje, e a home e Minha Jornada abrem direto na oração (`?rezar=1`). `components/novenas/DiasDaNovena.js` deixa os nove dias legíveis para todos e no HTML. Regras puras em `lib/novenasRegras.js`; `hooks/useNovena.js` virou estado único. O terço conta uma vez, ao chegar ao fim, e o relógio para ali.
- **Benefício:** rezar a novena de hoje leva um toque a partir da home, e nada do que a pessoa rezou se perde.
- **Mudanças de comportamento:** começar a novena já abre o 1º dia; "Finalizar" do terço virou "Concluir" e "Voltar ao Início" saiu (faziam o mesmo caminho). Marcar um dia na lista também conta como oração de hoje. Novenas em andamento continuam de onde estavam.
- **Testes:** `npm test` 148/148 (12 novos); `npm run lint` 0 erros (8 avisos preexistentes, eram 9); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px): novena inteira do começo à conclusão, Esc sem marcar, duas abas, novena no formato antigo parada há três dias, dados corrompidos, `?rezar=1`, terço do primeiro passo ao fim, saída por Minha Jornada, recarregar e retomar; alvos de 44px, sem rolagem horizontal e sem erros de página.
- **Limitações:** a leitura bíblica aparece só como referência (o site não tem o texto). Terços perdidos antes desta correção não podem ser recuperados. Sem teste com leitor de tela.

## 2026-12-29: página do santo com ficha, relações legíveis e caminho para outros santos

- **PR:** #121
- **Problema:** (1) "Santos Relacionados" era um bloco branco do tema antigo, com o filtro em texto quase branco sobre branco. (2) A visão "Agrupado" ignorava as relações cadastradas no outro santo: a de Frei Galvão dizia não haver nenhuma, embora existam duas. (3) 35 dos 59 santos não levavam a nenhum outro. (4) Nascimento, morte, canonização, país, ordem e padroados estavam nos dados, mas não na página; os temas não eram links. (5) Cada página de santo baixava os dados de todos os santos. (6) No topo de `/conexoes`, no celular, as legendas do pergaminho e da Bíblia ficavam em cima do título.
- **Solução:** `lib/fichaSanto.js` (lógica pura, no `getStaticProps`) monta a ficha, os temas, as relações nos dois sentidos e as sugestões. `components/FichaSanto.js` leva a `/santos` já filtrada e a `/padroeiros`; um valor que só aquele santo tem fica sem link. "Santos relacionados" foi refeita no tema do site, com a explicação inteira. "Conheça também" sugere até três santos e diz o que há em comum; característica rara pesa mais. No topo de `/conexoes`, o parallax anulava a centralização das imagens; agora fica num elemento interno.
- **Benefício:** quem abre um santo vê quem ele foi e tem para onde seguir. JavaScript da página: de 173 para 147 kB.
- **Mudanças de comportamento:** saíram o filtro por tipo e a troca Lista/Agrupado (nenhum santo tem mais de quatro relações). No JSON-LD, datas aproximadas ("~256") deixam de ser enviadas como data.
- **Testes:** `npm test` 136/136 (6 novos); `npm run lint` 0 erros (9 avisos preexistentes); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção): as 59 páginas de santo em 390px e 1280px, sem erros de página, sem rolagem horizontal, alvos de 44px na ficha e nos cartões e todas com caminho para outro santo; links de ordem, padroado e sugestão clicados; topo de `/conexoes` em 320, 390, 768 e 1280px, parado e rolando.
- **Limitações:** imagens do Wikimedia bloqueadas no ambiente de teste, então parte dos cartões foi vista só com o placeholder. Sem leitor de tela. As sugestões vêm dos dados cadastrados, sem curadoria; Santo Antônio não tem nenhuma além das suas relações.

## 2026-12-28: lembretes que não derrubam o site e calendário para assinar

- **PR:** #120
- **Problema:** (1) no Chrome para Android, `new Notification()` lança erro. Quem tinha ativado os lembretes no celular via "Application error" no lugar de qualquer página em todo dia de festa ou solenidade (reproduzido em quatro rotas). (2) Os lembretes só funcionavam com o site aberto, o que o convite não dizia, e não havia como desativá-los. (3) Por causa deles, todas as páginas baixavam o calendário e os dados de todos os santos. (4) O convite ainda era o cartão branco do tema antigo.
- **Solução:** `/calendario.ics` (`lib/ics.js`), um calendário para assinar com solenidades, festas e começo das novenas, ou também as memórias; cobre o ano atual e o próximo. Nova seção "Lembretes na sua agenda" em `/calendario` (`components/LembretesCalendario.js`), com Google Agenda, iPhone/iPad/Mac, copiar endereço e o botão que liga e desliga os avisos do navegador. `lib/notificacoes.js` nunca lança erro, desativa os avisos onde o aparelho não permite e só baixa o calendário para quem os ativou. Convite no tema do site.
- **Benefício:** o site volta a abrir para quem ativou lembretes no Android; as festas aparecem na agenda sem precisar abrir o site; cada página baixa cerca de 35 kB a menos (JS compartilhado de 173 para 139 kB).
- **Mudanças de comportamento:** o convite não pede mais a permissão do navegador: leva à seção de lembretes.
- **Testes:** `npm test` 130/130 (8 novos); `npm run lint` 0 erros (9 avisos preexistentes, eram 10); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Os dois arquivos `.ics` lidos pela biblioteca Python `icalendar` (117 e 259 eventos, sem erros, identificadores únicos). Playwright (build de produção, 390px e 1280px): Android simulado em quatro rotas, sem suporte a notificações, ligar, recarregar, avisar uma vez por dia, desligar, copiar endereço, teclado, convite, alvos de 44px e sem rolagem horizontal.
- **Limitações:** o Android foi simulado (construtor que lança erro), não testado em aparelho. A assinatura não foi feita numa conta real do Google ou da Apple. O horário do lembrete depende da agenda de cada pessoa. O primeiro `npm run build` do dia falhou em `next/font` (Google Fonts) e o seguinte passou sem mudança no código.

## 2026-12-27: galerias que guardam os filtros e cabem no celular

- **PR:** #119
- **Problema:** (1) filtrar `/santos` ou `/igrejas`, abrir um item e voltar perdia os filtros e a ordem; recarregar também. (2) Tocar em "Santos" no menu com uma categoria ligada limpava a URL, mas a lista continuava filtrada. (3) "francisco assis" dava 0 resultados: a busca exigia as palavras coladas. (4) No celular, `/santos` tinha 35 mil px de altura, um santo por linha. (5) Busca, filtros e barra de resultados ainda eram blocos brancos do tema antigo, com até 70 caixas de seleção empilhadas e opções que não levavam a nada. (6) "Canonização mais antiga" começava por quem não tem data. (7) "Mártir"/"Mártires" e "Idade Média"/"Medieval" eram opções separadas.
- **Solução:** `components/GaleriaFiltrada.js`, uma galeria só para santos, igrejas e aparições. Busca, categoria, filtros e ordem moram na URL (`hooks/useGaleriaNaUrl.js`), que também é relida quando muda por fora. Painel no tema do site, com a contagem de cada opção já considerando os outros filtros; o que daria zero fica desabilitado; filtros ligados viram chips removíveis. Dois cartões por linha no celular e quatro santos por linha no desktop. Regras puras em `lib/filtrosGaleria.js` e `lib/searchUtils.js`.
- **Benefício:** dá para explorar os santos abrindo um por um sem refazer a busca, e mandar uma lista filtrada por link.
- **Mudanças de comportamento:** a ordem por nome ignora o tratamento ("São Bento" fica em B). A caixa "Apenas Doutores da Igreja" saiu: a categoria "Doutores da Igreja" e o tema "Doutor da Igreja" fazem o mesmo.
- **Testes:** `npm test` 122/122 (11 novos, 3 removidos com as funções antigas); `npm run lint` 0 erros (10 avisos preexistentes); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px): 62 checagens, entre elas voltar, recarregar, menu, cliques rápidos nos filtros, URL inválida, estado vazio, Esc e foco, alvos de 44px em `/santos`, sem rolagem horizontal e sem erros de página. Altura de `/santos` no celular: de 35.241 para 10.256px; no desktop, de 13.227 para 8.284px.
- **Limitações:** imagens do Wikimedia bloqueadas no ambiente de teste, então os cartões foram vistos só com o placeholder. Sem leitor de tela. No celular, a descrição não aparece mais no cartão.

## 2026-12-26: favoritos que não se perdem, e /favoritos refeita

- **PR:** #118
- **Problema:** (1) perda de dados: cada botão de coração guardava a própria cópia dos favoritos, então favoritar três santos seguidos na galeria deixava salvo só o último. (2) Orações favoritas nunca ficavam salvas: o botão não passava o tipo, e o item sumia na página seguinte. (3) Conexões favoritas eram guardadas, mas não apareciam em `/favoritos` nem na contagem da Minha Jornada. (4) `/favoritos` com itens ainda usava o tema claro antigo (título escuro sobre fundo escuro, modais brancos sem foco preso nem Esc), com o botão de lista em cima do coração. (5) Exportava JSON, mas não havia como trazê-lo de volta. (6) Na página de igreja, "Importância" era texto branco sobre branco, e em imagens claras o botão "Favoritar" sumia.
- **Solução:** `lib/favoritosRegras.js` (lógica pura) e um estado único em `hooks/useFavoritos.js`, que relê e grava o localStorage na hora, também entre abas. Guarda só a identidade do item; nome, imagem e detalhe vêm do catálogo atual. As chaves são as mesmas: favoritos antigos continuam, e orações que ainda estavam na chave errada são recuperadas. Página refeita no tema do site: cinco tipos e listas como chips, com `?ver=` na URL; "Listas" em cada item, criando lista ali mesmo; "Desfazer" no lugar de `confirm()`; baixar e restaurar cópia (a restauração soma, não substitui). Nas galerias do desktop, o coração de um item favoritado fica sempre visível.
- **Benefício:** o que a pessoa favorita fica guardado, e pode ser levado a outro aparelho.
- **Testes:** `npm test` 114/114 (7 novos, um exige tipo válido em todo `<FavoritoButton>`); `npm run lint` 0 erros (10 avisos preexistentes); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px): três favoritos seguidos (antes salvava 1, agora 3), os cinco tipos, duas abas, contagem na Minha Jornada, remover e desfazer, listas, Esc e foco, recarga, cópia baixada e restaurada, arquivo inválido e dados antigos ou corrompidos, sem erros de página, sem rolagem horizontal e sem alvo menor que 44px na aba "Todos".
- **Limitações:** o que já foi perdido pelo erro antigo não volta. Imagens do Wikimedia bloqueadas no ambiente de teste, então só os placeholders foram vistos; sem leitor de tela. Com o localStorage cheio ou bloqueado, `/favoritos` avisa nas remoções, mas o coração das galerias não.

## 2026-12-25: Vida de Cristo refeita, com progresso de verdade e links que funcionam

- **PR:** #117
- **Problema:** (1) quatro cenas usavam a pintura de outra: o Nascimento de Jesus mostrava "A Fuga para o Egito", o Retorno do Egito a Apresentação no Templo, a Tentação a Agonia no Horto e a Ascensão a Transfiguração. (2) O link compartilhado (`#slug`) não abria evento nenhum. (3) "Progresso da Jornada" marcava só a posição do último evento aberto. (4) O botão de parar a apresentação ficava atrás do modal. (5) Modal mais alto que a tela, sem rolagem: em 1280×900 o topo saía da tela. (6) Página no tema claro antigo, com 24.865px de altura no celular e navegação rápida só no desktop e com o mouse. (7) Imagem que falhava deixava um vazio, e a imagem de compartilhamento apontava para um arquivo inexistente.
- **Solução:** eventos em quatro fases (as mesmas do Álbum), com atalhos fixos e contagem por fase; cartões compactos no celular. O progresso conta os eventos contemplados, igual à Minha Jornada, e o botão principal continua do próximo. A URL guarda o evento aberto e a apresentação: dá para compartilhar, recarregar e fechar com o "voltar". Modal no tema escuro, que cabe na tela, com foco preso, pausa da apresentação e aviso de figurinha e de link copiado dentro dele. Os links antigos com `#` são convertidos. Obras novas: Honthorst (Nascimento), La Tour (Nazaré), Immenraet (Tentação) e Garofalo (Ascensão).
- **Benefício:** no Natal, quem toca em "Conhecer" na home chega à cena do Nascimento com a pintura do Nascimento e segue dali.
- **Testes:** `npm test` 107/107 (5 novos, um impede imagem repetida entre cenas); `npm run lint` 0 erros (10 avisos preexistentes, eram 12); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, 390px, 844×390 e 1280px): fases, abrir, setas, copiar link, Tab, voltar, Esc, foco, links antigos e inválidos, apresentação até o fim, imagem que falha e modal do Álbum, sem erros de página.
- **Limitações:** o Wikimedia está bloqueado no ambiente de teste. O nome dos quatro arquivos novos foi achado em buscas e o endereço calculado pela regra do Commons (que confere com as 38 imagens anteriores), mas as fotos não foram vistas carregando; se uma falhar, aparece o placeholder. Sem leitor de tela.

## 2026-12-24: calendário no tema do site e páginas que sobrevivem à virada do ano

- **PR:** #116
- **Problema:** (1) o rodapé calculava o ano durante a renderização: com o relógio em 02/01/2027, as 21 rotas testadas davam erro de hidratação e eram refeitas por inteiro no navegador. (2) O Rosário fazia o mesmo com o dia da semana, e `/calendario` com o dia de hoje: em qualquer dia depois do build, o HTML trazia o mês ou o "hoje" antigo. (3) O calendário seguia no tema claro antigo, com blocos brancos, verdes e azuis. (4) Na lista do mês, só o primeiro santo tinha link: Natal, Imaculada, Guadalupe e Santos Inocentes não levavam a lugar nenhum.
- **Solução:** ano, dia da semana e "hoje" entram depois do mount. `/calendario` recebe `hojeServidor` e é regenerado de hora em hora (ISR). Calendário no tema escuro, com a cor de cada tipo de celebração, "hoje" em dourado e a faixa do tempo litúrgico com branco de verdade. `linksDaCelebracao()` (`lib/calendarioLink.js`, pura) gera todos os links de uma celebração, com o nome da página de destino. A lista ganhou "Ver o dia"; as setas do teclado andam pela grade; no celular, os botões de mês viram setas de 44px.
- **Benefício:** nenhuma página pisca nem é refeita na virada do ano; o calendário abre no mês certo e leva a todo o conteúdo ligado a cada celebração.
- **Testes:** `npm test` 102/102 (3 novos, um deles sobre os dados reais); `npm run lint` 0 erros (12 avisos preexistentes); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção): 21 rotas com o relógio em 02/01/2027, de 21 com erro para 0; calendário em 390px e 1280px (seleção, teclado, recarga, troca de mês, lista → dia, transferências, celebração que cede lugar, antífona do Ó), sem rolagem horizontal, sem alvo menor que 44px na página e sem erros.
- **Limitações:** as setas do teclado não passam de um mês para o outro; sem leitor de tela. O ano do rodapé aparece só com JavaScript. A seleção de mistério do Rosário foi aberta e conferida, mas o terço não foi rezado até o fim nesta rodada.

## 2026-12-23: a seção Rezar no mesmo tema do site

- **PR:** #115
- **Problema:** Orações, Novenas e Rosário (listas, detalhes e o tracker) continuavam no tema claro antigo: blocos brancos e azuis dentro do site escuro. Além disso: a barra de categorias de `/oracoes` era fixa no topo e, no celular, ocupava boa parte da tela enquanto se rolava; a busca de orações não ignorava acentos ("coracao" não achava "coração") nem olhava o texto da oração; imagem do Wikimedia que falhava deixava texto alternativo solto ou um espaço vazio; salvar a intenção da novena abria um `alert()`.
- **Solução:** toda a seção passa para o tema escuro (cartões, botões dourados, campos, player, "Favoritar"). Categorias viram chips com contagem em uma linha rolável (os mesmos de `/santos`), com `?categoria=` e, nas orações, `?q=` na URL. `lib/filtroOracoes.js` (lógica pura) busca sem acento em nome, descrição, texto e tags. Imagens passam por `ImagemSagrada`, com placeholder temático escuro. Avisos de "Intenção salva" e de erro ao copiar na própria página. No tracker da novena, marcar e expandir o dia têm alvo de 44px.
- **Benefício:** o fluxo diário de oração (aba "Rezar") fica com a mesma cara do resto do site, legível à noite, e filtros e buscas podem ser compartilhados por link.
- **Testes:** `npm test` 99/99 (4 novos); `npm run lint` 0 erros (12 avisos preexistentes, eram 18); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px): busca, categorias, deep-link, recarga, estado vazio, novena (iniciar, salvar intenção, marcar dia, expandir), rosário (iniciar, avançar, modo contemplativo) e "Rezei", sem rolagem horizontal, sem `alert` e sem erros de página. Varredura de contraste antes e depois nas páginas da seção.
- **Limitações:** imagens externas ficaram bloqueadas no ambiente de teste, então só o placeholder foi visto, não as fotos; a tela de rosário concluído não foi percorrida; sem leitor de tela. As imagens de orações e novenas (PR #113) não têm `imagemCredito`: falta conferir a licença de cada uma no Wikimedia. O calendário, `/favoritos` e a Vida de Cristo não entraram nesta rodada.

## 2026-12-22: o tempo litúrgico nos dias sem santo e correção de datas do calendário

- **PR:** #114
- **Problema:** (1) o calendário tratava datas biográficas como memórias: Frei Galvão em 10/05 (nascimento) e 23/12 (morte), Santa Paulina em 16/12 (nascimento) e São Bento em 21/03; o site anunciaria no dia 23/12 uma memória que não existe, e a memória de Frei Galvão (25/10) não aparecia. Em 30/09 constava Santa Teresinha (cuja memória é 01/10) no lugar de São Jerônimo. (2) Todo dia sem santo dizia "Um dia comum", inclusive no Advento, na Oitava do Natal, na Quaresma e no Tempo Pascal.
- **Solução:** calendário corrigido. `lib/diaDoTempo.js` (lógica pura) apresenta o dia pelo tempo litúrgico na home, em Santos do Dia e no painel do `/calendario`; de 17 a 23/12 mostra a antífona do Ó do dia (`components/AntifonaDoDia.js`). Três orações tradicionais novas (Angelus, Regina Caeli, Oração diante do Crucifixo) são a oração do dia, quando o dia não tem oração própria nem de santo, no Advento/Natal, Tempo Pascal e Quaresma/Tríduo; ficam fora da rotação do Tempo Comum. A leitura orante do bloco Hoje passa a respeitar as quebras de linha.
- **Benefício:** as datas deixam de anunciar memórias inexistentes, e os dias sem santo passam a ter conteúdo ligado ao que a Igreja vive.
- **Testes:** `npm test` 95/95 (4 novos); `npm run lint` 0 erros (18 avisos preexistentes); validadores de álbum, relações, imagens e peregrinações sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px, 22/12/2026): home, Santos do Dia, painéis de 23/12, 25/10, 29/12 e 07/07/2027 e as três orações, sem rolagem horizontal e sem erros de página; em 390px o Angelus foi rezado até o fim e liberou a figurinha.
- **Limitações:** textos das orações digitados de memória a partir da forma tradicional, e tradução das antífonas de redação própria: revisar com o responsável editorial antes de publicar. São Jerônimo está sem santo cadastrado. Só as datas listadas acima foram corrigidas; o calendário não foi conferido contra uma fonte oficial.

## 2026-12-21: dez santos do calendário (jun–out) cadastrados e ligados aos dias

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** 45 dias do calendário ainda não tinham santo ou lugar ligado; entre eles os evangelistas, apóstolos e santos de grande devoção (Etapa 2 de `docs/proximas-etapas.md`).
- **Solução:** cadastro de São Marcos, São Lucas e São Mateus (evangelistas), São Tomé, São Tiago Maior, Santa Maria Madalena, Santa Marta de Betânia, São Joaquim e Santa Ana (uma entrada, pais de Nossa Senhora), São Vicente de Paulo e São Luís Gonzaga em `data/santos.json`, ligados a 25/04, 18/10, 21/09, 03/07, 25/07, 22/07, 29/07, 26/07, 27/09 e 21/06. Relações: Marcos → discípulo de Pedro, Lucas → discípulo de Paulo e Luís Gonzaga → mesma ordem de Inácio (em `santos.relacionamentos`); Tiago ↔ João Evangelista, Tiago ↔ Catedral de Santiago de Compostela, e apóstolos/discípulos ↔ eventos da Vida de Cristo (`data/relacoes.json`). As figurinhas entram sozinhas no Álbum (49 → 59 santos).
- **Benefício:** dez dias do ano passam a ter santo com página, figurinha, busca e link no calendário; Tiago passa a aparecer na rota do Caminho Francês e na Conexões.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `data/relacoes.json`, `docs/proximas-etapas.md`, `docs/CHANGELOG.md`.
- **Testes:** `npm test` 91/91; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens`, `validate:peregrinacoes` sem erros; `npm run build` ok. Build de produção em 390px e 1280px: `/santos/sao-tiago-maior`, `/santos/santa-maria-madalena`, `/calendario?dia=2027-07-25`, `/busca?q=lucas` e `/album-sagrado` respondem 200, sem rolagem horizontal e 0 erros de página; captura de 390px de `/santos/sao-tiago-maior` conferida (placeholder temático, chip "Festa: 25 de julho").
- **Limitações:** os 10 santos estão sem imagem (`imagem: null`) porque o Wikimedia Commons não é acessível deste ambiente; textos de redação própria, a revisar com o responsável editorial (em especial o que é tradição e não Evangelho: Joaquim e Ana vêm do Protoevangelho de Tiago; relíquias e mortes de apóstolos); sem leitor de tela. Ainda sem santo: 35 dias (Timóteo e Tito, Estanislau, Atanásio, Filipe e Tiago, Matias, Justino, Carlos Lwanga, Bonifácio, Barnabé, São João Batista, Irineu, Boaventura, Afonso de Ligório, Domingos, Lourenço, Assunção, Bernardo, Pio X, Bartolomeu, Gregório Magno, Natividade de Maria, João Crisóstomo e outros).

## 2026-12-20: dez santos do calendário cadastrados (fev–ago) e ligados aos dias

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** 55 dias do calendário ainda não tinham santo ou lugar ligado; nesses dias o bloco "Hoje", Santos do Dia, o "Conhecer" e o Álbum não tinham o que mostrar (Etapa 2 de `docs/proximas-etapas.md`).
- **Solução:** cadastro de Santa Águeda, São Paulo Miki e Companheiros, Santos Cirilo e Metódio, Santas Perpétua e Felicidade, São Filipe Néri, Santo Inácio de Loyola, São João Maria Vianney, Santa Clara de Assis, São Maximiliano Kolbe e Santa Mônica em `data/santos.json`, ligados às memórias de 05/02, 06/02, 14/02, 07/03, 26/05, 31/07, 04/08, 11/08, 14/08 e 27/08. Relações: Inácio → mentor de Francisco Xavier, Clara → discípula de Francisco de Assis, Kolbe → canonizado por João Paulo II (em `santos.relacionamentos`) e Mônica ↔ Agostinho (`data/relacoes.json`). As figurinhas entram sozinhas no Álbum (39 → 49 santos).
- **Benefício:** dez dias do ano passam a ter santo com página, figurinha, busca e link no calendário.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `data/relacoes.json`, `docs/proximas-etapas.md`, `docs/CHANGELOG.md`.
- **Testes:** `npm test` 91/91; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens`, `validate:peregrinacoes` sem erros; `npm run build` ok. Build de produção: páginas dos santos, `/calendario?dia=2027-08-27`, `/busca?q=vianney` e `/album-sagrado` respondem 200; em 390px e 1280px sem rolagem horizontal e 0 erros de página (1280px com espera `load`, pois `networkidle` estoura com imagens externas bloqueadas pelo proxy). Captura de tela não conferida.
- **Limitações:** os 10 santos estão sem imagem (`imagem: null`, placeholder temático) porque o Wikimedia Commons não é acessível deste ambiente; textos de redação própria, a revisar com o responsável editorial; sem leitor de tela. Ainda sem santo: 26/01 (Timóteo e Tito), apóstolos e evangelistas, festas marianas de agosto/setembro, entre outros (45 dias).

## 2026-12-19: /padroeiros, "qual santo protege quem?"

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** o padroado dos santos (estudantes, músicos, causas impossíveis…) só aparecia como texto solto na página de cada santo; quem procura "a quem pedir ajuda" não tinha como navegar por causa. A busca de `/santos` achava por padroado, mas sem mostrar os tópicos.
- **Solução:** `lib/padroeiros.js` (lógica pura) deriva um índice de `santos.padroeiro[]`: tópicos sem duplicata por acento/caixa, santos ordenados, filtro por tópico ou nome do santo. Nova página `/padroeiros` com busca, `?q=` na URL (link compartilhável), contagem, estado vazio com "Limpar busca", alvos de 44px e JSON-LD `ItemList`. Ligada em `/santos` (link acima das categorias), no menu "Mais", na busca global (seção "Padroeiros", com sinônimos como "protetor") e no sitemap.
- **Benefício:** 62 padroados navegáveis; santos novos entram sozinhos.
- **Arquivos:** `lib/padroeiros.js`, `pages/padroeiros.js`, `pages/santos/index.js`, `lib/navegacao.js`, `lib/busca.js`, `pages/sitemap.xml.js`, `tests/padroeiros.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`, `docs/CHANGELOG.md`.
- **Testes:** `npm test` 91/91 (5 novos, incluindo dados reais); `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright (build de produção, 390px e 1280px): busca filtra, `?q=` abre filtrado, estado vazio, link em `/santos` e resultado em `/busca?q=padroeiro`, sem rolagem horizontal, 0 erros de página; captura de 390px conferida.
- **Limitações:** o campo `padroeiro` mistura causas, profissões e lugares (ex.: "Rio de Janeiro"), sem agrupar por tipo; 4 santos (Leão Magno, Josafá, Basílio, Gregório Nazianzeno) estão sem padroado cadastrado; sem leitor de tela.

## 2026-12-18: cinco santos de janeiro cadastrados e ligados ao calendário

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** em janeiro, as memórias de 2, 17, 21 e 24/01 não tinham santo cadastrado, então o bloco "Hoje", Santos do Dia, o "Conhecer" e o Álbum não tinham o que mostrar nesses dias (Etapa 2 de `docs/proximas-etapas.md`).
- **Solução:** cadastro de Santo Antão Abade, Santa Inês, São Francisco de Sales, São Basílio Magno e São Gregório Nazianzeno em `data/santos.json` (descrição, oração, padroeiro, datas e, entre Basílio e Gregório, relação `contemporaneo`) e `santos: [...]` ligado nas memórias de 02, 17, 21 e 24/01 em `data/calendario-liturgico.json`. As figurinhas entram sozinhas no Álbum (34 → 39 santos).
- **Benefício:** quatro dias de janeiro passam a ter santo com página, figurinha, busca e link no calendário.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`, `docs/CHANGELOG.md`.
- **Testes:** `npm test` 86/86; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album` (39 santos), `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok (uma primeira tentativa falhou ao baixar a fonte do Google e passou ao repetir). Playwright (build de produção, 390px e 1280px): páginas dos santos, `/calendario?dia=2027-01-02` e `/santos?q=basilio` respondem 200, sem rolagem horizontal e 0 erros de página.
- **Limitações:** os 5 santos estão sem imagem (`imagem: null`, placeholder temático) porque o Wikimedia Commons não é acessível deste ambiente; textos de redação própria, a revisar com o responsável editorial; sem leitor de tela. Dias de janeiro ainda sem santo: 26/01 (Timóteo e Tito).

## 2026-12-17: categorias rápidas, busca e URL compartilhável em /igrejas e /aparicoes

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** `/santos` ganhou categorias, busca e filtros na URL (PR #103), mas `/aparicoes` era só uma grade sem busca nem filtro, e `/igrejas` tinha filtros que se perdiam ao recarregar ou compartilhar o link. Item aberto em `docs/proximas-etapas.md` (Etapa 5: "resta aplicar o mesmo em `/igrejas` e `/aparicoes`").
- **Solução:** `lib/categoriasLugares.js` (lógica pura): categorias derivadas dos campos existentes (igrejas: Basílicas, Catedrais, Santuários, Marianas, Peregrinação, Patrimônio UNESCO, Brasil; aparições: Século XX, Século XIX, Antes de 1800, Américas, Europa), `buscarAparicoes` (sem acento, em nome, local, data, história e tags) e `hrefDaGaleria`. `hooks/useGaleriaNaUrl.js` lê e grava `?q=` e `?categoria=`. O chip de categoria virou `components/CategoriasRapidas.js` (genérico; `CategoriasSantos` é um wrapper). `/aparicoes` ganha busca, categorias, contagem e estado vazio com "Limpar"; `/igrejas` ganha categorias e URL compartilhável, combinadas com busca e filtros existentes.
- **Benefício:** achar uma aparição ou igreja em um toque e compartilhar o link já filtrado; itens novos entram nas categorias sozinhos.
- **Arquivos:** `lib/categoriasLugares.js`, `hooks/useGaleriaNaUrl.js`, `components/CategoriasRapidas.js`, `components/santos/CategoriasSantos.js`, `pages/igrejas/index.js`, `pages/aparicoes/index.js`, `tests/categoriasLugares.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 86/86 (8 novos, incluindo dados reais: toda categoria tem item, toda aparição cai em Américas ou Europa e em um século); `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:peregrinacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px): deep-links `?categoria=` e `?q=`, clique em categoria atualiza a URL, busca + categoria combinadas, chips de 44px, sem rolagem horizontal, 0 erros de página; captura de 390px conferida.
- **Limitações:** só 7 aparições e 13 igrejas, então as categorias são curtas; "Europa" é "o que não é Américas" (revisar ao cadastrar aparições na Ásia/África); sem leitor de tela; não cobre `/oracoes` nem `/novenas`.

## 2026-12-16: Novena de Natal e sugestão da novena certa na época certa

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a Novena de Natal começa hoje (16/12) e o site não tinha nenhuma; as 5 novenas existentes não sabiam em que época do ano se rezam, então o bloco "Hoje" nunca as sugeria (só mostrava uma novena já iniciada). Itens abertos em `docs/proximas-etapas.md` (3.2, Advento sem oração própria).
- **Solução:** (1) nova novena `novena-de-natal` em `data/novenas.json`: 9 dias (16 a 24/12) com leitura do Advento/Natal (Is 9, Is 7, Mq 5, Lc 1, Mt 1, Is 11, Lc 1, Lc 2), meditação, oração e intenção. (2) `lib/novenasDaEpoca.js` (lógica pura): `novenaDaEpoca(iso)` diz qual novena está em época e em que dia (Natal 16/12, São José 10/03, Santo Antônio 04/06, Aparecida 03/10, Espírito Santo 9 dias antes de Pentecostes e Divina Misericórdia a partir da Sexta-feira Santa, ambas calculadas por `datasMoveis`). (3) Home: bloco "🕯️ Novena da época" no painel Hoje, com "Começar a novena", que some quando a novena já está em andamento. (4) `/novenas`: a novena em época vem primeiro, com o selo "Em época: dia X de 9".
- **Benefício:** quem abre a home em 16/12 vê o convite certo; a novena do Natal entra no Rosário/Novenas, busca, SEO e sitemap automaticamente.
- **Arquivos:** `data/novenas.json`, `lib/novenasDaEpoca.js`, `components/HojeNoCeu.js`, `pages/novenas/index.js`, `tests/novenasDaEpoca.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 78/78 (5 novos: slugs existem com 9 dias, Natal de 16 a 24/12, novenas fixas e móveis em 2027, datas inválidas); `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens`, `validate:peregrinacoes` ok; `npm run build` ok. Playwright (build de produção, fuso de São Paulo, 16/12/2026): home e `/novenas` mostram a sugestão e o selo em 390px e 1280px, botão com 44px, sem rolagem horizontal, 0 erros de página; ao iniciar a novena a sugestão some e aparece "Novena em andamento" (verificado em 390px; em 1280px a navegação final da checagem estourou o tempo e não foi repetida). Captura de 390px conferida.
- **Limitações:** as novenas de época fixas usam as datas tradicionais (não consideram transferências da festa); a sugestão não distingue quem já concluiu a novena em anos anteriores; novena sem imagem (placeholder temático); textos das orações são de redação própria, a revisar com o responsável editorial; sem leitor de tela.

## 2026-12-15: Rosário em modo contemplativo (tela cheia, conta por conta)

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** o Rosário em andamento era uma página comum (cabeçalho, barra, texto, sidebar de mistérios): ruim para rezar no celular, com distrações, texto pequeno e sem noção de "em que conta estou". Item aberto em `docs/proximas-etapas.md` (3.1: "Modo contemplativo em tela cheia").
- **Solução:** `components/rosario/ModoContemplativo.js`, aberto pelo botão "🕯️ Modo contemplativo (tela cheia)" nos controles do terço: fundo escuro na cor do mistério, texto grande, rótulo do passo ("Ave-Maria 3/10", "2ª Década"), contas da década (feitas, atual, pendentes), barra de progresso, botões Anterior/Pausar/Próximo de 56px, teclado (→ ou espaço avança, ← volta, Esc sai), foco no diálogo e devolvido ao sair, rolagem da página travada e tela acesa via Wake Lock quando o navegador permite. Ao terminar a última oração o modo fecha sozinho e aparece a tela de conclusão de sempre (figurinha, sequência). `lib/rosarioContas.js` (lógica pura) calcula rótulos e contas a partir dos passos existentes; o hook `useRosario` não mudou.
- **Benefício:** rezar o terço no celular com uma mão, sem distração e com a posição sempre visível.
- **Arquivos:** `components/rosario/ModoContemplativo.js`, `components/RosarioVirtual.js`, `lib/rosarioContas.js`, `tests/rosarioContas.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 73/73 (4 novos: 3 Ave-Marias iniciais, 10 por década com contas coerentes, Pai-Nosso/Glória, passo inexistente); `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright (build de produção, 390px e 1280px): abrir o modo, →, espaço, ← e Esc funcionam (Sinal da Cruz → Credo → Pai-Nosso → Ave-Maria 1/3 → volta → Ave-Maria 2/10), sem rolagem horizontal, nenhum botão do diálogo abaixo de 44px, 0 erros de página; captura em 390px conferida.
- **Limitações:** o modo não persiste entre visitas (abre só pelo botão); Wake Lock não foi verificável no Chromium headless; sem leitor de tela; não cobre Novenas.

## 2026-12-14: datas do calendário brasileiro (Epifania no domingo) e transferência de solenidades

- **PR:** #105
- **Problema:** o site mostrava as solenidades sempre no dia do mês. No Brasil, a Epifania é celebrada no domingo entre 2 e 8 de janeiro: daqui a 20 dias o site diria "Epifania" na quarta-feira, 06/01/2027, quando as paróquias a celebram no domingo, 03/01. O mesmo com São Pedro e São Paulo (29/06/2026 é segunda; celebrada em 05/07), Assunção e Todos os Santos. As solenidades impedidas também não mudavam: em 2024 a Anunciação apareceria na Segunda-feira Santa (é celebrada em 08/04), e o Sagrado Coração de 2033, no mesmo dia que São João Batista (24/06), sumiria (empate de grau: a fixa vencia e escondia a móvel). O Batismo do Senhor caía no mesmo dia da Epifania quando ela é em 7/01 (2029). Item aberto em `docs/proximas-etapas.md` ("transferência de solenidades coincidentes, Epifania no domingo").
- **Solução:** `lib/tempoLiturgico.js` ganha `transferenciasFixas(ano)`, `transferenciaNoDia(iso)`, `dataCelebradaDaFixa()` e `textoTransferencia()`; Epifania como âncora (domingo 2–8/01) e Batismo no domingo seguinte ou na segunda (Epifania em 7 ou 8/01), com a numeração do Tempo Comum ajustada. `getCelebracaoDoDia()` aplica as transferências: o dia de destino recebe a celebração (com santos, links e figurinha do dia) e a memória do dia cede lugar; o dia de origem mostra "Epifania do Senhor: neste ano, celebrada em domingo, 3 de janeiro" com link para o dia, na home (bloco Hoje), em Santos do Dia e no painel do `/calendario`. Na busca, "epifania" leva ao dia em que é celebrada de fato.
- **Benefício:** as datas batem com as das paróquias no Brasil; nenhuma solenidade some por coincidência.
- **Testes:** `npm test` 69/69 (5 novos: regras de 2000 a 2100, casos históricos 2008/2016/2018/2022/2023/2024, link da busca); `npm run lint` 0 erros; `validate:album`, `validate:relacoes`, `validate:peregrinacoes`, `validate:imagens` ok; `npm run build` ok. Conferido no navegador (390px e 1280px, build de produção): `/calendario?dia=2027-01-06`, `2027-01-03` e `2026-06-29`, botão "Ir para o dia" leva a 03/01, sem rolagem horizontal e 0 erros de página. `montarDia()` conferido para 10 datas (Epifania 2027/2028, Pedro e Paulo 2026/2027, Todos os Santos 2027, Imaculada 2024, Anunciação 2024).
- **Limites:** não trata Corpus Christi em 24/06 (2038, sem precedente oficial); o chip "Festa" do santo continua mostrando a data do calendário (29/06).

## 2026-12-13: tempo litúrgico e datas móveis (Advento, Quaresma, Páscoa, Pentecostes…)

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** o site só conhecia celebrações de data fixa. Hoje (13/12/2026, 3º Domingo do Advento, Gaudete) nada no site dizia que estamos no Advento; Páscoa, Cinzas, Ramos, Tríduo, Pentecostes, Corpus Christi e Cristo Rei não existiam no calendário nem na busca ("pentecostes" só achava a cena da Vida de Cristo; "advento" e "quaresma" não achavam nada). Item aberto em `docs/proximas-etapas.md` ("Falta painel para tempos litúrgicos móveis"). Varredura antes da mudança (390px e 1280px, build de produção): `/`, `/santos-do-dia`, `/calendario`, `/busca` sem rolagem horizontal e 0 erros de página.
- **Solução:** `lib/tempoLiturgico.js` (lógica pura, sem JSON): cômputo da Páscoa, 1º Domingo do Advento, tempo do dia com semana e rótulo ("Segunda-feira da 3ª semana do Advento", "34º Domingo do Tempo Comum"), cor do dia (rosa no Gaudete e no Laetare), contagem até o Natal/Páscoa, e 17 celebrações móveis com cor, descrição e link para a Vida de Cristo. `getCelebracaoDoDia()` passa a incluí-las com precedência simplificada (a móvel só vence com grau mais alto; a fixa vencida aparece como "cede lugar"). UI: selo do tempo (`components/SeloTempo.js`) no bloco Hoje da home e em Santos do Dia; no `/calendario`, faixa colorida do tempo em cada dia, tempos do mês sob o título, legenda e o tempo/semana no painel do dia. Busca: datas móveis e tempos entram no índice e o link vai ao próximo dia em que caem.
- **Benefício:** o usuário sabe em que tempo da Igreja está e quanto falta para o Natal ou a Páscoa; as maiores solenidades do ano passam a existir no calendário, na home (no dia), na busca e nas "próximas celebrações".
- **Arquivos:** `lib/tempoLiturgico.js`, `lib/calendarUtils.js`, `lib/hoje.js`, `lib/busca.js`, `components/SeloTempo.js`, `components/HojeNoCeu.js`, `components/CalendarioMensal.js`, `pages/santos-do-dia.js`, `pages/busca.js`, `tests/tempoLiturgico.test.mjs`, `tests/busca.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 64/64 (14 novos: Páscoa conferida com tabelas 2000–2285, Advento 2000–2100, tempo e semana de todo dia 2000–2060, datas móveis de 2026, precedência, slugs da Vida de Cristo existem, links da busca); `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (build de produção, 390px e 1280px, fuso de São Paulo): home e Santos do Dia mostram "3º Domingo do Advento · Gaudete — faltam 12 dias para o Natal"; `/calendario?dia=2027-05-16` mostra Pentecostes com "Ver na Vida de Cristo"; `2026-12-27` mostra a Sagrada Família e que São João cede lugar (com link para ele); `2027-03-25` mostra a Quinta-feira Santa sobre a Anunciação; `2027-01-20` mostra "Quarta-feira da 2ª semana do Tempo Comum"; busca "advento" → `/calendario?dia=2026-12-13`, "quaresma" → `2027-02-10`; sem rolagem horizontal e 0 erros de página. Capturas conferidas.
- **Limitações:** precedência simplificada: domingos não substituem as memórias dos santos (o domingo aparece só no selo), e solenidades que coincidem não são transferidas (ex.: a Anunciação de 2027 vai para 05/04, o site só diz que ela cede lugar). Epifania segue em 06/01 (no Brasil é no domingo entre 2 e 8/01). Tempos e festas móveis não têm figurinha nem oração própria; sem leitor de tela.

## 2026-12-12: /santos com categorias rápidas, busca/categoria na URL e filtro de tags sem duplicatas

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** com 34 santos, `/santos` abria com um parágrafo longo e um painel de filtros fechado; ao abrir, uma parede de ~60 checkboxes de tags com grafias duplicadas ("Mistica"/"Mística"). Não havia atalho para "Mártires", "Doutores" etc.; `?q=` era ignorado (o link da busca global não filtrava); o estado vazio não tinha ação. Medido em 390px e 1280px (build de produção): sem rolagem horizontal e 0 erros de página antes da mudança.
- **Solução:** `lib/santosCategorias.js` (lógica pura) deriva 7 categorias dos campos existentes (Apóstolos, Mártires, Doutores da Igreja, Papas, Místicos, Ordens religiosas, Brasil), então santo novo entra sozinho; `components/santos/CategoriasSantos.js` (chips com contagem, `aria-pressed`, 44px, rolagem horizontal no celular, chip ativo centralizado); `pages/santos/index.js` lê e grava `?q=` e `?categoria=` (link compartilhável, sem histórico por tecla, id inválido ignorado); texto de abertura reduzido; estado vazio com "Limpar busca e filtros" (`SearchResults` ganhou `onClear` opcional); `filterSaints` compara tags sem acento e o filtro lista cada tag uma vez. `package-lock.json` regenerado: `npm ci` voltava a falhar (item aberto desde 2026-11-12).
- **Benefício:** chegar a "mártires" ou "doutores" é um toque; a página é compartilhável por link; o estado vazio tem saída; o filtro de tags fica coerente.
- **Arquivos:** `lib/santosCategorias.js`, `lib/searchUtils.js`, `components/santos/CategoriasSantos.js`, `components/SearchResults.js`, `pages/santos/index.js`, `tests/santosCategorias.test.mjs`, `package-lock.json`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 50/50 (9 novos, incluindo dados reais: nenhuma categoria vazia, contagem confere, sem tag duplicada por acento); `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok; `npm ci --dry-run` ok. Playwright (390px e 1280px): clicar em Mártires dá 7 santos e `?categoria=martires`; recarregar mantém; `?q=teresa&categoria=doutores` dá 2; `?categoria=xyz` ignorada (34); busca sem resultado + "Limpar" volta a 34; filtro de tag "Mística" dá 3; chips com 44px; sem rolagem horizontal; `/igrejas`, `/` sem regressão; 0 erros de página. Capturas conferidas em 390px.
- **Limitações:** as imagens do Wikimedia respondem 500 neste ambiente (proxy), então os cards aparecem sem foto nas capturas; no primeiro render a lista mostra todos e só então aplica `?q`/`?categoria` (pequeno salto); categorias por tag não cobrem "Mulheres" (não há campo de gênero); `/igrejas` não ganhou o mesmo tratamento; sem leitor de tela. Em testes anteriores um servidor antigo na porta serviu o build velho: encerrado por nome antes de medir.

## 2026-12-11: São Paulo Apóstolo cadastrado e ligado a 25/01 e 29/06

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** o apóstolo Paulo não tinha página: a festa da Conversão (25/01) estava sem link e a solenidade de 29/06 (São Pedro e São Paulo) levava só a Pedro. Varredura de 17 rotas (390px e 1280px, build de produção) antes da mudança: sem rolagem horizontal, 0 erros de página, 0 imagens sem `alt`.
- **Solução:** entrada `sao-paulo-apostolo` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente), relação `contemporaneo` com `sao-pedro` registrada só nele, e `santos` ligado nas celebrações de 25/01 e 29/06. Nenhum código alterado.
- **Benefício:** nesses dias a home, Santos do Dia, o calendário e a busca levam à página de Paulo; entra no Álbum Sagrado; a página de Pedro passa a apontar para ele.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`, `docs/CHANGELOG.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (390px e 1280px): `/calendario?dia=2027-01-25` e `2027-06-29` mostram o link para `/santos/sao-paulo-apostolo` (44px), a página tem h1 e "Festa", a busca por "paulo apostolo" acha o santo, `/santos/sao-pedro` linka Paulo; sem rolagem horizontal e 0 erros de página. (Uma primeira checagem de 29/06 falhou porque meu primeiro edit atingiu 22/02 por engano; corrigido e refeito. Servidor antigo na porta também precisou ser encerrado.)
- **Limitações:** sem imagem; texto biográfico e oração a revisar; Paulo não tem relações com Estêvão, Barnabé etc. (sem página); sem captura comparada nem leitor de tela.

## 2026-12-10: Mãe de Deus (01/01) ligada à Santa Maria Maggiore; nova memória de 05/08

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a Solenidade de Santa Maria, Mãe de Deus (01/01) era a próxima solenidade do calendário sem nenhum link: no dia, o "Conhecer" da home e o painel do calendário não levariam a página nenhuma. Varredura de 17 rotas (390px e 1280px, build de produção) antes da mudança: sem rolagem horizontal, 0 erros de página, 0 imagens sem `alt`; único alvo pequeno de conteúdo foi o link "Pular para conteúdo" (oculto até o foco) e, no desktop, os links do cabeçalho da home (36px).
- **Solução:** `"igrejas": ["santa-maria-maggiore"]` na celebração de 01/01 (a basílica mariana mais antiga de Roma, erguida logo após o Concílio de Éfeso, que proclamou Maria Mãe de Deus) e nova memória em 05/08, "Dedicação da Basílica de Santa Maria Maior", ligada à mesma igreja. Só dados; nenhum código alterado.
- **Benefício:** em 01/01 e 05/08 a home, Santos do Dia, o calendário e a busca levam à página da basílica.
- **Arquivos:** `data/calendario-liturgico.json`, `docs/proximas-etapas.md`, `docs/CHANGELOG.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album` sem erros; `npm run build` ok. Playwright (390px e 1280px): `/calendario?dia=2027-01-01` e `2027-08-05` mostram "Conhecer a igreja →" (44px) com href `/igrejas/santa-maria-maggiore`; o clique abre a página (h1 "Basílica de Santa Maria Maggiore", 0 erros); `/busca?q=maria maior` acha a basílica; sem rolagem horizontal. (Um servidor antigo ocupava a porta e a primeira checagem não viu a mudança; refeita após encerrá-lo.)
- **Limitações:** a descrição da igreja não menciona o vínculo com Éfeso (texto não alterado); o bloco "Hoje" em 01/01 não foi exercitado (a janela de dias vem do servidor); sem captura comparada nem leitor de tela. Restam solenidades/festas sem link, entre elas 25/01 Conversão de São Paulo, 15/08 Assunção, 08/09 Natividade de Maria, 01/11 Todos os Santos e festas de apóstolos/evangelistas.

## 2026-12-09: "Próxima celebração" do bloco Hoje com alvo de toque de 44px

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** em dias sem celebração, o link da "Próxima celebração" (ex.: Nossa Senhora de Guadalupe) no bloco "Hoje" da home era um link em linha de 17px de altura, abaixo do mínimo de 44px dos demais alvos do fluxo diário. Varredura de 21 rotas em 390px antes da mudança: sem rolagem horizontal, 0 erros de página, 0 imagens sem `alt`; esse era o único alvo pequeno de conteúdo na home (os demais: link "Pular para conteúdo", e o zoom do Leaflet no `/mapa`, já conhecido).
- **Solução:** a linha vira duas: texto "Próxima celebração, em N dias (data) · tipo" e, abaixo, o link com `min-h-[44px]` e seta "→".
- **Benefício:** acertar o link no celular deixa de depender de precisão; o destino segue o de `hrefCelebracao()`.
- **Arquivos:** `components/HojeNoCeu.js`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright (build de produção, 390px e 1280px): link com 44px de altura, href `/igrejas/basilica-guadalupe`, sem rolagem horizontal; captura em 390px conferida. (Um servidor antigo ocupava a porta e a primeira medição ainda deu 17px; refeita após matá-lo.)
- **Limitações:** só aparece em dias sem celebração; sem teste automatizado de componente (o projeto só testa lógica pura); sem leitor de tela. O "Conhecer" desse estado continua levando a `/santos-do-dia`, não à próxima celebração. Próxima oportunidade de conteúdo: 01/01 Mãe de Deus sem link.

## 2026-12-08: São João Evangelista cadastrado e ligado à festa de 27/12

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a festa de São João, Apóstolo e Evangelista (27/12) era a próxima do calendário sem santo ligado; no dia, a home, "Santos do Dia" e o "Conhecer" não levariam a página nenhuma. Varredura de 11 rotas (390px) antes da mudança: sem rolagem horizontal e 0 erros de página; só o `/mapa` com 6 imagens externas bloqueadas pelo proxy.
- **Solução:** entrada `sao-joao-evangelista` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente) e `"santos": ["sao-joao-evangelista"]` na celebração de 27/12.
- **Benefício:** em 27/12 a home, Santos do Dia e o calendário levam à página dele; entra no Álbum Sagrado e na busca.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (390px e 1280px, build de produção): `/santos/sao-joao-evangelista` com h1 e chip "Festa", `/busca?q=joao evangelista` e `/calendario?dia=2026-12-27` linkam a página; sem rolagem horizontal e 0 erros de página. (Uma primeira checagem deu 404 porque um servidor antigo ocupava a porta; refeita com o build novo.)
- **Limitações:** sem imagem; texto biográfico e oração a revisar; sem relações registradas (Maria, Pedro e Tiago sem relação direta cadastrada); sem captura comparada nem leitor de tela. Próximo sem santo: 01/01 Mãe de Deus.

## 2026-12-07: Santo Estêvão cadastrado e ligado à festa de 26/12

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a festa de Santo Estêvão (26/12), primeiro mártir, era a próxima do calendário sem santo ligado; no dia, a home, "Santos do Dia" e o "Conhecer" não levariam a página nenhuma.
- **Solução:** entrada `santo-estevao` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente) e `"santos": ["santo-estevao"]` na celebração de 26/12.
- **Benefício:** em 26/12 a home, Santos do Dia e o calendário levam à página dele; entra no Álbum Sagrado e na busca.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (390px e 1280px, build de produção): `/santos/santo-estevao` com h1 e chip "Festa: 26 de dezembro", `/busca?q=estevao` e `/calendario?dia=2026-12-26` linkam a página; sem rolagem horizontal e 0 erros de página.
- **Limitações:** sem imagem; texto biográfico e oração a revisar; sem relações registradas (Paulo ainda não tem página); sem captura comparada nem leitor de tela. Próximas memórias sem santo: 27/12 São João Evangelista, 01/01 Mãe de Deus.

## 2026-12-06: São João da Cruz cadastrado e ligado à memória de 14/12

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a memória de São João da Cruz (14/12), Doutor da Igreja, era a próxima do calendário sem santo ligado; no dia, a home, "Santos do Dia" e o "Conhecer" não levariam a página nenhuma. Varredura de 16 rotas (390px e 1280px) antes da mudança: sem rolagem horizontal e 0 erros de página.
- **Solução:** entrada `sao-joao-da-cruz` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente), `"santos": ["sao-joao-da-cruz"]` na celebração de 14/12 e relação `mesmaOrdem` com `santa-teresa-de-avila` registrada só nele (a página de Teresa mostra o inverso).
- **Benefício:** em 14/12 a home, Santos do Dia e o calendário levam à página dele; entra no Álbum Sagrado e na busca; Santa Teresa passa a apontar para o co-reformador do Carmelo.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (390px e 1280px, build de produção): `/santos/sao-joao-da-cruz` com h1 e chip "Festa: 14 de dezembro", `/busca?q=joao da cruz` e `/calendario?dia=2026-12-14` linkam a página, `/santos/santa-teresa-de-avila` mostra a relação; sem rolagem horizontal e 0 erros de página.
- **Limitações:** sem imagem; texto biográfico e oração a revisar; sem captura comparada nem leitor de tela. `package-lock.json` segue fora de sincronia (`npm install` o altera; revertido, não tocado). Próximas memórias sem santo: 26/12 Santo Estêvão, 27/12 São João Evangelista.

## 2026-12-05: festas do Senhor ligadas à Vida de Cristo (Natal → Nascimento)

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** o Natal (25/12) e outras solenidades e festas do Senhor não tinham santo, igreja nem aparição; o "Conhecer" da home caía em `/santos-do-dia` e o calendário não oferecia link. Apurado no calendário: Epifania, Apresentação, Anunciação, Visitação, Transfiguração, Exaltação da Santa Cruz, Natal e Santos Inocentes.
- **Solução:** novo campo opcional `cristo: [slug]` nas celebrações (evento de `data/vida-cristo.json`), tratado como `aparicoes` (`cristoDaCelebracao` em `lib/hoje.js`; botões em Hoje, Santos do Dia, "próximas celebrações" e painel do calendário). Destino: `/vida-de-cristo?evento=<slug>`, última prioridade em `hrefCelebracao()` (santo > igreja > aparição > Vida de Cristo). Oito celebrações ligadas: 06/01 → adoracao-magos, 02/02 → apresentacao-templo, 25/03 → anunciacao, 31/05 → visitacao, 06/08 → transfiguracao, 14/09 → crucificacao, 25/12 → nascimento, 28/12 → fuga-egito. `validate:album` checa os slugs.
- **Benefício:** no Natal e nas demais festas do Senhor, a home, Santos do Dia e o calendário levam ao evento correspondente da Vida de Cristo (que também cola a figurinha dele no Álbum).
- **Arquivos:** `data/calendario-liturgico.json`, `lib/hoje.js`, `lib/calendarioLink.js`, `components/HojeNoCeu.js`, `components/CalendarioMensal.js`, `pages/santos-do-dia.js`, `scripts/validate-album.mjs`, `tests/calendarioLink.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album` e `validate:relacoes` sem erros; `npm run build` ok. Playwright (390px e 1280px, build de produção): `/calendario?dia=2026-12-25|2027-01-06|2026-12-28` mostram "Ver na Vida de Cristo →" (44px) com o href certo; o clique abre `/vida-de-cristo?evento=nascimento`; `/santos-do-dia` mostra os links nas próximas celebrações; sem rolagem horizontal e 0 erros de página. Varredura de 19 rotas nos dois tamanhos antes da mudança: sem rolagem horizontal; 500 só em imagens externas bloqueadas pelo proxy.
- **Limitações:** o botão "Conhecer" do bloco Hoje e o "Ver na Vida de Cristo" do topo de Santos do Dia só aparecem no próprio dia (não exercitados no navegador; só o href é testado em unidade). Sem captura comparada nem leitor de tela. `package-lock.json` segue fora de sincronia (`npm ci` falha), não tocado. Sem link: 01/01 Mãe de Deus, 14/12 São João da Cruz, 26/12 Estêvão, 27/12 João Evangelista.

## 2026-12-04: celebrações marianas ligadas às aparições (Imaculada Conceição → Lourdes)

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a solenidade da Imaculada Conceição (08/12) não levava a página nenhuma: sem santo nem igreja, o "Conhecer" da home caía em `/santos-do-dia` e o calendário não oferecia link. Aparecida (12/10) e Guadalupe (12/12) só linkavam a basílica, não a aparição.
- **Solução:** novo campo opcional `aparicoes: [slug]` nas celebrações do calendário, tratado como `igrejas` (`aparicoesDaCelebracao` em `lib/hoje.js`; botões em Hoje, Santos do Dia, "próximas celebrações" e painel do calendário). Prioridade do destino: santo > igreja > aparição, centralizada em `hrefCelebracao()` (`lib/calendarioLink.js`), que substitui três ternários repetidos. 08/12 → Lourdes (a "Imaculada Conceição" da fala de Bernadette); 12/10 → Aparecida; 12/12 → Guadalupe. `validate:album` passa a checar os slugs.
- **Benefício:** em 08/12 a home, Santos do Dia e o calendário levam à aparição; as duas festas marianas que já tinham basílica ganham também o link da aparição.
- **Arquivos:** `data/calendario-liturgico.json`, `lib/hoje.js`, `lib/calendarioLink.js`, `components/HojeNoCeu.js`, `components/CalendarioMensal.js`, `pages/santos-do-dia.js`, `scripts/validate-album.mjs`, `tests/calendarioLink.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 41/41; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album` e `validate:relacoes` sem erros; `npm run build` ok (o lint não pegou um import removido por engano em `santos-do-dia`; o build pegou e foi corrigido). Playwright (390px e 1280px, build de produção): `/calendario?dia=2026-12-08|2026-10-12|2026-12-12` mostram "Conhecer a aparição →" (44px) para a aparição certa; o clique abre `/aparicoes/nossa-senhora-de-lourdes`; "próximas celebrações" de `/santos-do-dia` linka Lourdes; sem rolagem horizontal e 0 erros de página.
- **Limitações:** o bloco "Hoje" da home em 08/12 não foi exercitado no navegador (a janela de dias vem do servidor; hoje é 04/12), só o calendário e as "próximas"; sem captura comparada nem leitor de tela. Outras festas marianas sem link (ex.: 21/11 Apresentação, 11/02 Lourdes) não foram tocadas.

## 2026-12-03: Santa Luzia cadastrada e ligada à memória de 13/12

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a memória de Santa Luzia (13/12), uma das mais populares do calendário, era a próxima sem santo ligado; no dia, a home, "Santos do Dia" e o "Conhecer" não levariam a página nenhuma.
- **Solução:** entrada `santa-luzia` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente) e `"santos": ["santa-luzia"]` na celebração de 13/12.
- **Benefício:** em 13/12 a home, Santos do Dia e o calendário levam à página dela; entra no Álbum Sagrado e na busca.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok (a primeira tentativa falhou ao buscar a fonte do Google, a segunda passou). Playwright (iPhone 13 e 1280px, build de produção): `/santos/santa-luzia` com h1 e chip "Festa", `/calendario?dia=2026-12-13` e `/busca?q=luzia` linkam a página; sem rolagem horizontal e 0 erros de página.
- **Limitações:** sem imagem; texto biográfico a revisar; sem relações em `relacoes.json`; sem captura comparada nem leitor de tela. Próximas memórias sem santo: 14/12 São João da Cruz, 26/12 Santo Estêvão, 27/12 São João Evangelista.

## 2026-12-02: Santo Ambrósio cadastrado e ligado à memória de 07/12

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** no Chromium (build de produção) `/busca?q=ambrosio` devolvia só o item "Calendário" e a celebração de 07/12 não levava a página nenhuma; era a próxima do calendário sem santo ligado.
- **Solução:** entrada `santo-ambrosio` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente), `"santos": ["santo-ambrosio"]` na celebração de 07/12 e relação `mentor` → `santo-agostinho` registrada só em Ambrósio (a página de Agostinho mostra o inverso).
- **Benefício:** em 07/12 a home, Santos do Dia e o calendário levam à página dele; entra no Álbum Sagrado e na busca; Agostinho passa a apontar para quem o batizou.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (390px e 1280px, build de produção): `/santos/santo-ambrosio` com h1 e chip "Festa", `/busca?q=ambrosio` e `/calendario?dia=2026-12-07` linkam a página, `/santos/santo-agostinho` mostra a relação; sem rolagem horizontal e 0 erros de página.
- **Limitações:** sem imagem; texto biográfico a revisar; sem captura comparada nem leitor de tela. Observado, não corrigido: `/santos-do-dia` não atinge `networkidle` neste ambiente (requisições a hosts externos bloqueados), sem impacto visível.

## 2026-12-01: São Francisco Xavier cadastrado e ligado à memória de 03/12

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** a memória de São Francisco Xavier (03/12) era a próxima do calendário sem santo ligado; no dia, o bloco "Hoje", "Santos do Dia" e o "Conhecer" não levariam a nenhuma página.
- **Solução:** entrada `sao-francisco-xavier` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente) e `"santos": ["sao-francisco-xavier"]` na celebração de 03/12.
- **Benefício:** em 03/12 a home, Santos do Dia e o calendário levam à página dele; entra no Álbum Sagrado e na busca.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (iPhone 13 e 1280px, build de produção): `/santos/sao-francisco-xavier` com h1 e chip "Festa: 3 de dezembro", `/busca?q=xavier` o encontra, `/calendario?dia=2026-12-03` linka a página; sem rolagem horizontal e 0 erros de página.
- **Limitações:** sem imagem; sem relações em `relacoes.json` (não há tipo em `santos.relacionamentos` para co-padroeiros das missões); texto biográfico a revisar; sem captura comparada nem leitor de tela.

## 2026-11-30: Santo André Apóstolo cadastrado e ligado à festa de 30/11

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** hoje (30/11) é a festa de Santo André, Apóstolo, mas a celebração não tinha santo ligado: o bloco "Hoje", "Santos do Dia" e o calendário não levavam a nenhuma página.
- **Solução:** entrada `santo-andre-apostolo` em `data/santos.json` (`imagem: null`, placeholder temático; Wikimedia bloqueado pelo proxy deste ambiente), `"santos": ["santo-andre-apostolo"]` na celebração de 30/11 e relação "Primeiro chamado por Jesus" com `cristo:chamado-apostolos` em `data/relacoes.json`.
- **Benefício:** no dia da festa a home, Santos do Dia e o calendário levam à página dele; entra no Álbum Sagrado e na busca.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `data/relacoes.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens` sem erros; `npm run build` ok. Playwright (390px, build de produção): página do santo com chip "Festa" e conexão; busca "andre" o encontra; calendário em `?dia=2026-11-30` mostra a celebração com link; sem rolagem horizontal nem erro de página.
- **Limitações:** sem imagem; relação irmão de São Pedro não registrada (não há tipo "irmão" em `santos.relacionamentos`); sem captura comparada nem leitor de tela.

## 2026-11-29: favoritar nas Conexões e Lista/Agrupado com alvo de toque de 44px

- **PR:** a registrar após a abertura (ver histórico do repositório)
- **Problema:** item pendente do PR #87: o botão de favoritar de `/conexoes` (36px) e os botões Lista/Agrupado das relações de santo (36px) ficavam abaixo dos 44px adotados no projeto.
- **Solução:** `h-11 w-11` no favoritar de `ConexaoEmDestaque` e `min-h-[44px]` nos botões de `RelacionamentosSanto`.
- **Benefício:** menos toques errados no celular.
- **Arquivos:** `components/conexoes/ConexaoEmDestaque.js`, `components/RelacionamentosSanto.js`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright (iPhone 13, build de produção): favoritar em `/conexoes` 44×44; Lista 44px e Agrupado 44px em `/santos/sao-francisco-de-assis`.
- **Limitações:** só essas duas rotas foram medidas; sem captura visual comparada nem leitor de tela; `npm ci` falha porque o `package-lock.json` está fora de sincronia (usei `npm install` e descartei a mudança no lock). Resta o zoom do Leaflet (30px).

## 2026-11-28: botões e filtros com alvo de toque de 44px no celular

- **PR:** [#87](https://github.com/edubriguenti/amigosdoceu/pull/87)
- **Problema:** no Chromium (iPhone 13, build de produção, 21 rotas) os botões do bloco "Hoje" da home (Conhecer, Rezar, Rezar agora: 36–38px), de `/santos-do-dia`, os 7 links de ação de `/minha-jornada` (36–38px) e os filtros de categoria de `/oracoes`, `/novenas` e `/intencoes` (36–38px) ficavam abaixo dos 44px adotados no projeto. Sem erro de página nem rolagem horizontal em nenhuma rota.
- **Solução:** `min-h-[44px]` nas constantes de botão (`HojeNoCeu`, `minha-jornada`, `santos-do-dia`), nos chips de filtro e nos botões de `IntencoesOracao`.
- **Benefício:** menos toques errados nas ações do fluxo diário (rezar → figurinha → jornada).
- **Arquivos:** `components/HojeNoCeu.js`, `components/IntencoesOracao.js`, `pages/minha-jornada.js`, `pages/santos-do-dia.js`, `pages/oracoes/index.js`, `pages/novenas/index.js`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright (iPhone 13) no build novo: nenhum link/botão abaixo de 43px em `/`, `/minha-jornada`, `/santos-do-dia`, `/oracoes`, `/novenas`; em `/intencoes` só "+ Nova intenção" media 40px antes do ajuste final e não foi remedido depois dele; sem rolagem horizontal e 0 erros de página.
- **Limitações:** sem captura visual comparada nem teste com leitor de tela; restam alvos de 36px em `/conexoes` (favoritar) e nas relações de santo (Lista/Agrupado), além do zoom do Leaflet.

## 2026-11-22: calendário abre qualquer dia, também os sem celebração

- **PR:** [#86](https://github.com/edubriguenti/amigosdoceu/pull/86)
- **Problema:** em `/calendario` só os dias coloridos eram clicáveis. Um link `/calendario?dia=2026-11-23` (dia sem celebração) abria o mês mas não mostrava painel nenhum, sem explicação; e a dica "Toque em um dia colorido" deixava o resto da grade como botão morto. Visto no Chromium (build de produção, 390px e 1280px).
- **Solução:** todo dia da grade é um botão (`aria-label` "… sem celebração" quando for o caso). Dia sem celebração abre um painel "Dia comum" com o atalho "Próxima: <celebração> (data) →", que muda de mês/ano se preciso e atualiza a URL. O link direto de dia comum agora abre o painel. Nova função `getProximaCelebracaoApos` em `lib/calendarUtils.js`.
- **Benefício:** nenhum toque ou link no calendário cai no vazio; o usuário sempre chega à próxima celebração.
- **Arquivos:** `components/CalendarioMensal.js`, `lib/calendarUtils.js`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright no build de produção, 390px e 1280px: deep link de 23/11 mostra "Dia comum" e a próxima (24/11); clicar nela abre 24/11 e a URL; clicar em dia comum abre o painel e clicar de novo fecha; de 30/12 a próxima atravessa para 1/1/2027 (muda o mês e o ano); sem rolagem horizontal e 0 erros de página.
- **Limitações:** sem teste unitário (`lib/calendarUtils.js` importa JSON, que o runner do Node não carrega sem configuração); só celebrações de data fixa existem no calendário, então "Dia comum" não considera tempos litúrgicos móveis; não testado com leitor de tela.

## 2026-11-21: Santa Cecília cadastrada e ligada à memória de 22/11

- **PR:** [#85](https://github.com/edubriguenti/amigosdoceu/pull/85)
- **Problema:** a memória de Santa Cecília (22/11) era a próxima do calendário sem santo ligado (lista em `docs/proximas-etapas.md`); no dia, o bloco "Hoje", "Santos do Dia" e o botão "Conhecer" não levariam a nenhuma página.
- **Solução:** entrada `santa-cecilia` em `data/santos.json` (padroeira dos músicos; datas incertas marcadas como tradição no texto, `dataFalecimento` "~230", nascimento `null`) e `"santos": ["santa-cecilia"]` na celebração de 22/11. `imagem: null` (placeholder temático): o Wikimedia Commons é bloqueado pelo proxy deste ambiente, então a imagem não pôde ser baixada.
- **Benefício:** em 22/11 a home, Santos do Dia e o calendário levam à página dela; entra no Álbum Sagrado (#071) e na busca ("músicos").
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40; `npm run lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes` e `validate:imagens` sem erros; `npm run build` ok. Playwright no build de produção, relógio simulado em 22/11, 390px e 1280px: `/santos/santa-cecilia` com h1, sem rolagem horizontal e aviso "Nova figurinha colada"; home, `/santos-do-dia` e `/busca?q=musicos` mostram Santa Cecília; 0 erros de página.
- **Limitações:** sem imagem (a adicionar quando houver acesso ao Wikimedia); sem relações em `relacoes.json`; texto biográfico baseado na tradição, revisar. Próximo sem santo ligado: 24/11 (Santo André Dung-Lac e Companheiros).

## 2026-11-20: busca tolera erros de digitação

- **PR:** [#84](https://github.com/edubriguenti/amigosdoceu/pull/84)
- **Problema:** no Chromium (build de produção, 390px e 1280px) `/busca?q=sao fransisco` dava "Nenhum resultado", assim como "ressureição", "fatma" ou "rozario". A busca exigia que cada termo fosse substring exata (sem acento), e a lista de pendências de `docs/proximas-etapas.md` já citava a falta de tolerância a erros de digitação. Em celular, onde se digita rápido e sem correção, o beco sem saída é comum.
- **Solução:** `lib/busca.js` ganhou `buscarAproximado` (+ `distanciaEdicao`, `toleranciaDe`): só roda quando a busca exata não acha nada; cada termo precisa ser exato ou parecido (distância de edição ≤ 1 para 4–7 letras, ≤ 2 para 8+; palavras de até 3 letras só exatas) com alguma palavra do item ou com o começo dela. `pages/busca.js` mostra "N resultados para grafias parecidas com “…”". A busca exata não mudou.
- **Benefício:** "sao fransisco", "ressureição", "fatma", "rozario", "lourdis" e "guadalupi" levam ao item certo em vez de uma tela vazia.
- **Arquivos:** `lib/busca.js`, `pages/busca.js`, `tests/busca.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 40/40 (3 novos: distância/tolerância, regras de `buscarAproximado` e dados reais); `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright no build de produção, 390px e 1280px: "sao fransisco" → 9 resultados com o aviso de grafia parecida; "xyzabc" continua "Nenhum resultado"; "francisco" (exata) sem o aviso; sem rolagem horizontal e 0 erros de página. Medido em Node com os dados reais: ≤ 25 ms por consulta aproximada.
- **Limitações:** só aciona quando a busca exata não acha nada (um erro de digitação num termo de uma consulta que ainda casa outro item não é corrigido); não oferece "Você quis dizer…"; sem teste com leitor de tela.

## 2026-11-19: testes automatizados da sequência de orações

- **PR:** [#83](https://github.com/edubriguenti/amigosdoceu/pull/83)
- **Problema:** a regra de sequência ("rezou hoje → termina hoje; só ontem → continua; senão 0") e o registro idempotente de orações (`lib/oracoesRezadas.js`) alimentam Minha Jornada, o bloco "Hoje" e a figurinha do dia, mas não tinham teste, e era o primeiro candidato listado em `docs/proximas-etapas.md`. A exploração no Chromium (build de produção, 22 rotas em 390px e 1280px) não achou erro de página/console, estouro horizontal, h1 ausente nem imagem sem `alt`; nenhum bug novo foi reproduzido. Também confirmei que "Dia comum" em 19/11 está correto: as memórias obrigatórias de fev–abr já estão no calendário, o que falta são as facultativas (o projeto não tem esse tipo).
- **Solução:** `tests/oracoesRezadas.test.mjs` (12 testes): estado vazio, sequência com/sem hoje e ontem, quebra por dia sem rezar, várias orações no mesmo dia, virada de mês/ano, `somarDias` (29/02), idempotência e imutabilidade do registro, ref vazia e normalização de dado corrompido.
- **Benefício:** protege contra regressões a regra que decide se a pessoa "mantém a sequência".
- **Arquivos:** `tests/oracoesRezadas.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 37/37 (25 anteriores + 12 novos); mutação manual (remover a regra de "ontem") faz 1 teste falhar e o código foi restaurado; `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok.
- **Limitações:** só lógica pura, sem teste do hook nem de interface. Falso positivo da varredura: link da fonte oficial em `<details>` fechado parece sem nome por estar oculto (tem texto).

## 2026-11-18: botão de favoritar visível no celular e com alvo de toque de 44px

- **PR:** [#82](https://github.com/edubriguenti/amigosdoceu/pull/82)
- **Problema:** nos cards de `/santos`, `/igrejas` e `/aparicoes` o botão ❤ ficava com `opacity-0` e só aparecia com `group-hover`. Em telas de toque não existe hover, então quem usa o celular nunca via como favoritar; no teclado, o foco caía num botão invisível. Medido no Chromium (iPhone 13 e 1280px, build de produção): o botão tinha 32px e o seletor "Ordenar por" 35px, abaixo dos 44px adotados no projeto.
- **Solução:** `FavoritoButton` (variante ícone) ganhou área de toque de 44px com o círculo visível dentro dela, `aria-pressed` e anel de foco no círculo. Os três cards usam a classe `.favorito-sobreposto` (`styles/globals.css`): sempre visível sem hover; com mouse, aparece ao passar o mouse sobre o card ou ao receber foco. O seletor de ordenação passou a `min-h-[44px]`.
- **Benefício:** o favoritar passa a ser descobrível e acertável no celular, e acessível por teclado.
- **Arquivos:** `components/FavoritoButton.js`, `components/SaintCard.js`, `components/ChurchCard.js`, `components/AparicaoCard.js`, `components/SearchResults.js`, `styles/globals.css`, `docs/proximas-etapas.md`.
- **Testes:** `npm run lint` 0 erros (18 avisos preexistentes); `npm test` 25/25; `npm run build` ok. Playwright no build de produção: em iPhone 13, botão 44×44 e visível (opacity 1) em `/santos`, `/igrejas` e `/aparicoes`; tocar favorita (`aria-pressed=true`), o favorito persiste após recarregar e aparece em `/favoritos`; em 1280px a opacidade é 0 em repouso, 1 no hover e 1 com foco; 0 erros de página; captura conferida.
- **Limitações:** o build local usou respostas simuladas do Google Fonts (sem acesso a ele no ambiente), então a tipografia da captura não é a real. Imagens remotas do Wikimedia não carregam no ambiente. O coração de um item já favoritado continua oculto em repouso no desktop. Não testado com leitor de tela.

## 2026-11-17: busca encontra as celebrações do calendário e as seções do site

- **PR:** [#81](https://github.com/edubriguenti/amigosdoceu/pull/81)
- **Problema:** no Chromium (build de produção, 390px e 1280px), `/busca?q=` com "natal", "cecília", "todos os santos", "calendário", "álbum" e "mapa" dava **0 resultados**; "rosário" e "terço" não traziam a página `/rosario` (só a Salve Rainha e o Terço da Misericórdia). Pior: "Páscoa", uma das sugestões que a própria busca oferece quando está vazia, levava a "Nenhum resultado". O calendário (112 celebrações) e as páginas de seção simplesmente não estavam no índice, e a Vida de Cristo não indexava a descrição dos eventos.
- **Solução:** `lib/busca.js` ganhou dois tipos. **Calendário** (📅): cada celebração de data fixa (`celebracoesDoCalendario`), com data por extenso, tipo e descrição no resumo; o link aponta para a próxima ocorrência em `/calendario?dia=AAAA-MM-DD` (`hrefResultado` + `proximaOcorrencia` em `lib/calendarioLink.js`, resolvido no navegador porque `/busca` é estática). **Seções do site** (🧭): 16 páginas de entrada (`SECOES_BUSCA`) com sinônimos ("terço" → Rosário, "figurinhas" → Álbum); em empate vêm primeiro. A descrição dos eventos da Vida de Cristo entra no índice ("páscoa" → Ressurreição), e "Natal" virou sugestão. As sugestões saíram da página para `SUGESTOES_BUSCA`.
- **Tamanho:** só incluir os itens levava os dados de `/busca` a 138 kB e o Next passou a avisar (limite 128 kB). O título e o texto normalizados agora são calculados no navegador (uma vez por item) e as celebrações não repetem o texto: `__NEXT_DATA__` foi de ~90 kB para ~114 kB, sem aviso; o HTML comprimido (gzip) tem ~27 kB.
- **Benefício:** quem procura uma festa ("Santa Cecília", "Natal", "22 de novembro") chega direto ao dia certo no calendário; quem procura uma área do site pelo nome ("rosário", "álbum", "mapa") chega a ela; nenhuma sugestão da busca leva mais a uma tela vazia.
- **Arquivos:** `lib/busca.js`, `lib/calendarioLink.js`, `pages/busca.js`, `tests/busca.test.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 25/25 (4 novos: `proximaOcorrencia` com virada de ano e 29/02; celebração → resumo e link; seção antes de página em empate; e um teste com os dados reais: nenhuma celebração perdida, ids únicos, toda sugestão com resultado, "natal"/"todos os santos"/"cecília"/"finados" acham a celebração, "páscoa"/"rosário"/"calendário"/"álbum"/"mapa" abrem a página certa e toda seção aponta para uma página existente); `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok e sem o aviso de tamanho. Playwright no build de produção, 390px e 1280px: as 12 consultas acima com o primeiro resultado esperado; clicar em "Santa Cecília" abre `/calendario?dia=2026-11-22` com o dia selecionado e o painel da celebração; Voltar retorna à busca com o termo; as 8 sugestões trazem resultados; filtro "Calendário" com `aria-pressed=true`; sem rolagem horizontal; 0 erros de página.
- **Limitações:** tempos e festas móveis (Advento, Quaresma, Páscoa, Pentecostes) não estão no calendário, então "advento" continua sem resultado. Em "maria", a seção "Aparições marianas" aparece antes da "Ave Maria" (o bônus de título conta qualquer trecho da palavra). Celebração que tem santo cadastrado aparece duas vezes (santo e dia do calendário), por destinos diferentes. Não testado com leitor de tela.

## 2026-11-16: orações e novenas com título, descrição e prévia de compartilhamento

- **PR:** [#80](https://github.com/edubriguenti/amigosdoceu/pull/80)
- **Problema:** as 17 páginas de oração e as 5 de novena não tinham `<title>`, descrição, URL canônica, Open Graph nem dados estruturados. Elas passavam `title` e `description` ao `Layout`, que ignora essas props (o `Layout` nunca renderizou `<Head>`). Visto no Chromium, build de produção, 390px e 1280px: `document.title` vazio em `/oracoes/pai-nosso` e `/novenas/novena-santo-antonio` (a aba mostra o endereço), 0 elementos `<title>` no HTML do servidor. São páginas que estão no sitemap e têm botões de compartilhar no WhatsApp, Facebook e Telegram: o link ia sem título nem imagem. `/rosario` usava `<Head>` à mão, sem canônica nem `og:image`.
- **Solução:** `lib/seoOracoes.js` (novo, lógica pura) monta as props do `<SEO>`: `seoOracao`, `seoNovena` e `SEO_ROSARIO`. Título ("Pai Nosso: oração completa", "Novena a Santo Antônio: 9 dias de oração"; nomes que já dizem "Oração" ficam como estão), descrição de até 160 caracteres cortada em palavra inteira, canônica, palavras-chave e JSON-LD `Article` + `BreadcrumbList`. As três páginas passam a usar `<SEO>`.
- **Benefício:** quem busca uma oração no Google vê título e descrição; o link compartilhado mostra prévia; a aba e o histórico do navegador mostram o nome da oração.
- **Arquivos:** `lib/seoOracoes.js` (novo), `pages/oracoes/[slug].js`, `pages/novenas/[slug].js`, `pages/rosario.js`, `tests/seoOracoes.test.mjs` (novo), `CLAUDE.md`, `SEO_FOLLOWUP.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 21/21 (6 novos: regras de título e descrição, todas as orações e novenas cadastradas com título ≤ 60, descrição entre 50 e 160 e sem repetição, e uma rede de segurança que falha se alguma página em `pages/` não usar `<SEO>`); `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright no build de produção, 390px e 1280px: `/oracoes/pai-nosso`, `/oracoes/oracao-sao-bento`, `/oracoes/terco-misericordia`, `/novenas/novena-santo-antonio` e `/rosario` com 1 `<title>`, descrição, canônica, `og:title`, `og:image` e JSON-LD; navegação no cliente (lista → Ave Maria → voltar) troca o título nas duas direções; sem rolagem horizontal e 0 erros de página.
- **Limitações:** as prévias usam a imagem padrão do site (orações e novenas não têm imagem própria). Não validei o JSON-LD no Rich Results Test do Google nem a prévia real no WhatsApp (sem acesso externo neste ambiente). O texto da oração entra no JSON-LD (`articleBody`), o que aumenta um pouco o HTML.

## 2026-11-15: link direto para um dia do calendário (`/calendario?dia=AAAA-MM-DD`)

- **PR:** [#79](https://github.com/edubriguenti/amigosdoceu/pull/79)
- **Problema:** em dia sem celebração (hoje, 15/11), a home anuncia "Próxima celebração, em 2 dias: Santa Isabel da Hungria". Como ela ainda não tem página, o link caía em `/calendario` genérico: mês aberto, nenhum dia selecionado e a celebração fora da tela (reproduzido em 390px: 0 dias selecionados, rolagem no topo). Em `/santos-do-dia`, o mesmo dia mostrava só "Dia comum", sem dizer o que vem a seguir, e 9 das 10 "Próximas celebrações importantes" não tinham link nenhum. O painel do dia no calendário também se perdia ao recarregar e não podia ser compartilhado.
- **Solução:** `/calendario?dia=AAAA-MM-DD` abre o mês certo com o painel do dia aberto (`lib/calendarioLink.js`: `hrefDiaCalendario`, `lerDiaDaQuery`). Selecionar um dia atualiza a URL (`router.replace` shallow); desmarcar ou trocar de mês limpa. Data inválida ou dia sem celebração só abre o mês, sem erro. A home e `/santos-do-dia` usam o link quando a celebração não tem santo nem igreja; `/santos-do-dia` passou a mostrar a próxima celebração no "Dia comum" e "Ver no calendário →" nas próximas celebrações sem página.
- **Benefício:** quem toca na próxima celebração chega direto nela, e um dia do calendário pode ser recarregado, favoritado ou enviado a alguém.
- **Arquivos:** `lib/calendarioLink.js` (novo), `components/CalendarioMensal.js`, `components/HojeNoCeu.js`, `lib/hoje.js`, `pages/santos-do-dia.js`, `tests/calendarioLink.test.mjs` (novo).
- **Testes:** `npm test` 15/15 (5 novos); `npm run lint` 0 erros (18 avisos preexistentes); `npm run build` ok. Playwright em 390px e 1280px, build de produção, 19 verificações por largura, todas ok: home → 17/11 selecionado e painel dentro da tela; recarregar mantém; clicar outro dia atualiza a URL; desmarcar e trocar de mês limpam; `?dia=2027-03-19` abre Março 2027 em São José; dia sem celebração e valores inválidos (`abc`, `2026-02-31`, vazio) abrem o mês sem seleção; `/calendario` sem parâmetro inalterado; `/santos-do-dia` com link de 44px, 10/10 próximas celebrações com link, sem overflow; 0 erros de página.
- **Limitações:** dia sem celebração não ganha painel próprio (só abre o mês). As imagens remotas do Wikimedia não carregam no ambiente de teste (proxy), o que não afeta esta mudança. Santa Isabel da Hungria (17/11) e Santa Cecília (22/11) seguem sem página: a busca de imagens no Wikimedia estava bloqueada nesta execução.

## 2026-11-14: Peregrinações com alvos de toque de 44px no celular

- **PR:** [#78](https://github.com/edubriguenti/amigosdoceu/pull/78)
- **Problema:** em 390px (Chromium, build de produção) as páginas de rota tinham, em cada uma das 33 etapas do Caminho Francês, links "Rezar: … →" com 17px e botões "Ver no mapa" com 30px, além de paradas com página própria (21px), trilha de navegação (17px), "História e avisos ao peregrino" (28px), "Ver rota inteira" no mapa (30px) e "Abrir o mapa" em `/peregrinacoes` (20px). É uma tela usada caminhando, com o dedo em movimento: toques errados são frequentes.
- **Solução:** `inline-flex min-h-[44px] items-center` (convenção do projeto) nesses elementos; trilha de navegação virou `flex` com `mb-2` para a faixa não crescer demais.
- **Benefício:** peregrino acerta o toque de "Rezar", "Ver no mapa" e das paradas sem ampliar a tela.
- **Testes:** Playwright (390px) antes/depois em `/peregrinacoes`, `/peregrinacoes/caminho-da-fe` e `/peregrinacoes/caminho-frances-de-santiago?etapa=3`: elementos < 40px caíram de dezenas para apenas o link oculto "Pular para conteúdo" e a atribuição Leaflet/OpenStreetMap; "Ver no mapa" continua focando a etapa, "História e avisos" abre, "Ver rota inteira" mede 44px, sem overflow horizontal e 0 erros de página; captura de uma etapa conferida. `npm run lint` (0 erros, 18 avisos preexistentes), `npm test` (10/10), `validate:peregrinacoes` e `build` ok.
- **Limitações:** as paradas com página agora ocupam mais altura na lista (44px por link). Atribuição do mapa (Leaflet/OSM) mantida pequena. `npm ci` ainda falha por lockfile fora de sincronia (não alterado aqui). Não testado com leitor de tela.
- **Arquivos:** `components/peregrinacoes/EtapaCard.js`, `components/peregrinacoes/RotaMapa.js`, `pages/peregrinacoes/[slug].js`, `pages/peregrinacoes/index.js`, `docs/proximas-etapas.md`.

## 2026-11-13: campo de busca na home

- **PR:** [#77](https://github.com/edubriguenti/amigosdoceu/pull/77)
- **Problema:** a home é renderizada sem header (`<Layout hideHeader>`) e sem barra inferior, então a página de entrada não tinha nenhum caminho até a busca global: a lupa só existe no header das páginas internas, e nem o rodapé nem o "Explore também" levam a `/busca`. Visto no Chromium (390px e 1280px, build de produção). Além disso, o `SearchAction` do JSON-LD da home apontava para `/santos?q=…`, mas `/santos` ignora `?q=` (`hooks/useSearch.js` começa com consulta vazia).
- **Solução:** novo `components/BuscaHome.js`, um formulário de busca logo abaixo do título da home: `role="search"`, rótulo acessível, campo de 52px e botão de 44px, `enterKeyHint="search"`. Envia para `/busca?q=<texto>` com `router.push` (e, sem JavaScript, como formulário GET para o mesmo endereço). Consulta vazia leva a `/busca` com as sugestões. O `SearchAction` passa a apontar para `/busca?q={search_term_string}`.
- **Benefício:** quem chega ao site já sabendo o que procura (um santo, uma oração, uma cidade do Caminho) encontra em um passo, sem precisar descobrir que a busca só aparece nas páginas internas.
- **Testes:** `npm run lint` (0 erros, 18 avisos já existentes), `npm test` (10/10), `npm run build`. Playwright no build de produção, em 390px e 1280px: digitar "pamplona" + Enter abre `/busca?q=pamplona` com o campo preenchido e as etapas do Caminho Francês no topo; enviar vazio abre `/busca`; "voltar" retorna à home; sem rolagem horizontal; nenhum erro de página. Placeholder conferido sem corte em 390px (em 320px o ícone some para caber).
- **Limitações:** sem JavaScript o formulário chega a `/busca?q=…`, mas a própria `/busca` só mostra resultados com JavaScript (comportamento anterior, não alterado).
- **Arquivos:** `components/BuscaHome.js` (novo), `pages/index.js`, `CLAUDE.md`, `docs/proximas-etapas.md`.

## 2026-11-12: busca encontra as peregrinações (rotas, etapas e paradas)

- **PR:** [#76](https://github.com/edubriguenti/amigosdoceu/pull/76)
- **Problema:** as Peregrinações (PR #75) não existiam para a busca global. No Chromium (390px e 1280px, build de produção), `/busca?q=caminho da fé` não trazia a rota (só "Via Sacra" e Santa Teresinha para "caminho") e `/busca?q=santiago` trazia só a catedral. Quem procura uma cidade do percurso ("Pamplona", "Andradas") não achava nada.
- **Solução:** o índice da busca passa a incluir cada rota, cada etapa (título "Origem → Destino", com rota, número e km) e cada parada sem página própria; etapas e paradas abrem direto em `?etapa=<n>`. Novo filtro "Peregrinações" e sugestão "Peregrinação". Na ordenação, em empate a rota vem antes das etapas, e as paradas (78) ficam sempre depois das páginas, para não afogar santos, orações e igrejas (em "maria" elas tomavam as posições 5 a 22 antes desse ajuste).
- **Testes automatizados (novo):** `npm test` roda o runner nativo do Node sobre `tests/*.test.mjs`, sem dependência nova. Primeiro arquivo: `tests/busca.test.mjs` (10 testes de `lib/busca.js`).
- **Arquivos:** `lib/busca.js`, `pages/busca.js`, `tests/busca.test.mjs`, `package.json`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `npm test` 10/10; `lint` 0 erros (18 avisos preexistentes); `validate:album`, `validate:relacoes`, `validate:imagens`, `validate:peregrinacoes` sem erros; `build` ok. Chromium (390px e 1280px) após o build: "caminho da fé" → a rota; "santiago" → rota em 1º, catedral, etapa 33 e 6 paradas; "Pamplona" → etapas 4 e 3 e uma parada; "cruz de ferro" → parada da etapa 24; "andradas" + filtro "Peregrinações" (`aria-pressed=true`) → clicar em "Andradas → Barra" abre `?etapa=2` com a etapa em foco e Voltar retorna à busca com o termo; só com teclado (digitar, Tab, Enter) chega-se à etapa 24; "xyzabc" mantém o estado vazio; varredura de 21 rotas sem overflow e 0 erros de página.
- **Limitações:** o HTML de `/busca` cresceu de 64 KB para 108 KB sem compressão (o índice ganhou 127 itens); não medi o tamanho comprimido. A busca continua sem tolerância a erro de digitação. Não testado com leitor de tela.

## 2026-11-11: São Josafá no site, ligado à memória de 12/11

- **Problema:** a exploração (Chromium, 390px, 18 rotas: sem overflow, sem erros de página, sem alvos < 32px) não achou defeito de UI; a lacuna era de conteúdo: amanhã (12/11) a memória de São Josafá não tinha santo ligado, página nem figurinha (24 santos no site).
- **Solução:** novo santo `sao-josafa` (arcebispo de Polotsk, c. 1580–1623, mártir da unidade da Igreja) ligado à celebração de 12/11. A figurinha entra sozinha no Álbum e a oração dele vira a oração do dia.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album`, `validate:relacoes` e `validate:imagens` sem erros; `lint` 0 erros (18 avisos preexistentes); `build` ok (gera `/santos/sao-josafa`). Chromium (390px) após o build: a página abre com "Festa: 12 de novembro" e a oração; a visita registra `santo:sao-josafa` no álbum; `/busca?q=josafa` lista o santo; sem overflow e 0 erros de página. **Não testado:** o bloco "Hoje" da home em 12/11 (home gerada no build) e o clique em "Rezar".
- **Limitações:** sem imagem (`imagem: null`, placeholder). Texto e oração escritos de memória, vale revisão (datas e título de mártir). Sem teste automatizado (o projeto não tem runner).

## 2026-11-10: mapa e busca com alvos de 44px; rodapé sem links de rede social mortos

- **Problema:** em `/mapa` (Chromium, 390px) os cinco botões de filtro/ação tinham 40px de altura e não informavam qual filtro estava ativo a leitores de tela; o link "os santos" do estado vazio de `/busca` tinha 20px. O rodapé (todas as páginas internas) mostrava ícones de Facebook e Instagram com `href="#"`: não levavam a lugar nenhum e tinham 36px.
- **Solução:** `min-h-[44px]` e `aria-pressed` nos botões do mapa; `py-3` nos links do estado vazio da busca; ícones sociais removidos do rodapé (o projeto não tem perfis reais cadastrados; reintroduzir com a URL oficial quando existir).
- **Arquivos:** `components/MapaInterativo.js`, `pages/busca.js`, `components/Footer.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px) antes e depois: alvos < 44px em `/busca` vazia e `/mapa` caíram de {link 20px, botões 40px, 2 ícones 36px} para só o link oculto "Pular para conteúdo" e os controles do Leaflet (zoom 30px, atribuição 15px); clique em "Igrejas" muda `aria-pressed` (Igrejas true, Todos false) e "Mostrar Rotas" fica `aria-pressed=true`; rodapé com 0 links sociais; 0 erros de página. `lint` (0 erros, 18 avisos preexistentes), `validate:album`, `validate:relacoes`, `validate:imagens` e `build` passaram.
- **Pendências:** botões de zoom (30px) e atribuição do Leaflet seguem pequenos; o mapa ainda usa `alert()` para pedir localização; sem teste automatizado (o projeto não tem runner).

## 2026-11-09: links de ação do fluxo diário com alvo de toque de 44px no celular

- **Problema:** varredura em 24 rotas (Chromium, 390px, build de produção) mostrou links e botões de ação com 17–24px de altura nas telas que o usuário mais percorre: "Continuar minha jornada →" (home), "Rezar agora →" e "Ver igreja →" (`/santos-do-dia`), "Voltar para hoje" e "Ver biografia do santo →" (`/calendario`), "Ver no álbum" e o "×" (28px) do aviso de figurinha nova, "Ver no Google Maps", "Assistir no YouTube" e os breadcrumbs de orações/novenas. Alvos tão pequenos geram toques errados (o PR #69 já tinha corrigido o mesmo problema nas Conexões).
- **Solução:** `inline-flex items-center min-h-11` (convenção já usada em `OracaoCard`/`novenas/index`) nesses links; "×" do aviso passou a 44×44 com margem negativa para não aumentar o card; breadcrumbs viraram `flex` com `py-1` para a faixa não crescer.
- **Arquivos:** `components/HojeNoCeu.js`, `components/CalendarioMensal.js`, `components/YouTubePlayer.js`, `components/album/FigurinhaNoSite.js`, `pages/santos-do-dia.js`, `pages/aparicoes/[slug].js`, `pages/oracoes/[slug].js`, `pages/novenas/[slug].js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px) antes: 17–24px nos links citados; depois: nenhum deles aparece mais com altura/largura < 32px em `/`, `/santos-do-dia`, `/calendario`, `/oracoes/pai-nosso`, `/santos/sao-leao-magno`, `/mapa`, `/aparicoes/nossa-senhora-de-fatima`, `/novenas/novena-sao-jose`; aviso de figurinha: "Ver no álbum" 88×44, "×" 44×44, fecha ao clicar, sem overflow horizontal, 0 erros de página; captura do breadcrumb de `/oracoes/pai-nosso` sem quebra visual. `lint` 0 erros (18 avisos preexistentes) e `build` ok.
- **Limitações:** `/busca` (link "os santos" no estado vazio, 20px) e botões de filtro do `/mapa` (21px) seguem pequenos; imagens remotas retornam 500 no sandbox (proxy sem acesso ao Wikimedia), sem relação com a mudança; sem teste automatizado (o projeto não tem runner). Não rodei `validate:*` (nenhum JSON alterado).

## 2026-11-08: "Conhecer" da home leva à igreja nas celebrações da Dedicação de Latrão, Aparecida e Guadalupe

- **Problema:** na Festa de 09/11 (Dedicação da Basílica de Latrão) o botão "Conhecer" do bloco "Hoje" levava a `/santos-do-dia`, que repete a mesma celebração (beco sem saída), embora a igreja `sao-joao-laterano` exista no site. Em 08/11 a "próxima celebração" apontava para `/calendario`. O mesmo vale para Aparecida (12/10) e Guadalupe (12/12), que também não têm santo ligado.
- **Solução:** campo opcional `igrejas: [slug]` nas celebrações do calendário (3 preenchidas). `lib/hoje.js` o expõe (`igrejas`, `igrejaSlug`); "Conhecer" e a "próxima celebração" da home usam santo → igreja → fallback; `/santos-do-dia` ganha "⛪ Ver igreja" (dia sem santo) e "Ver igreja →" nas próximas celebrações; o painel do dia em `/calendario` ganha "Conhecer a igreja →" (44px). `validate:album` dá erro para igreja inexistente.
- **Arquivos:** `data/calendario-liturgico.json`, `lib/hoje.js`, `components/HojeNoCeu.js`, `components/CalendarioMensal.js`, `pages/santos-do-dia.js`, `scripts/validate-album.mjs`, `CLAUDE.md`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album` e `validate:relacoes` sem erros; slug inválido faz o validador falhar ("igreja inexistente"); `lint` 0 erros (18 avisos preexistentes); `build` ok. Chromium (390px, build de produção, relógio simulado): em 08/11 o link da próxima celebração vai a `/igrejas/sao-joao-laterano`; em 09/11 "Conhecer" abre a Basílica de Latrão; `/santos-do-dia` mostra "Ver igreja"; `/calendario` (dia 9) mostra "Conhecer a igreja →" com 44px; sem overflow. Antes da correção o "Conhecer" apontava para `/santos-do-dia` (reproduzido).
- **Limitações:** com o relógio simulado aparecem erros de hidratação #418 (a data do cliente difere do HTML estático); sem simulação, 0 erros nas 4 páginas testadas. Não testado: "Rezar" e a figurinha em 09/11. Sem teste automatizado (o projeto não tem runner).

## 2026-11-07: Conexões: carrossel com alvos de toque decentes e navegação que não muda de escopo

- **Problema:** em `/conexoes` (Chromium, 390px) o carrossel "Conexão em destaque" tinha 28 bolinhas de 8×8 px como botões (`role=tab`): alvos de toque minúsculos e 28 paradas de Tab. Além disso, o primeiro "Próxima" restringia silenciosamente a lista ao evento da conexão (de "28" para 13): o efeito de deep-link reagia ao próprio `?ref=` que `setConexaoAtiva` escreve, então "Próxima" nunca saía do evento e a volta ao início ocorria em 13.
- **Solução:** acima de 7 conexões, as bolinhas dão lugar a "Conexão N de M" (`aria-live`); com 7 ou menos, as bolinhas ficam com área de toque de 44px; setas anterior/próxima com 44×44px. O contexto passa a ignorar o eco do `?ref=` que ele mesmo escreveu; deep-link externo continua selecionando o evento.
- **Arquivos:** `components/conexoes/ConexaoEmDestaque.js`, `contexts/ConexoesContext.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px, build de produção): contador "1 de 28" → "2 de 28" → volta a "28 de 28"; setas medem 44×44px; eventos com ≤7 conexões mostram bolinhas e os maiores mostram o contador (8 e 13); `?ref=numeros-21-joao-3` abre o evento "Lei" com "2 de 8"; 0 erros de página. `lint` 0 erros (18 avisos preexistentes), `validate:album`, `validate:relacoes`, `validate:imagens` e `build` passaram. Antes da correção (mesmo ambiente) as 28 bolinhas e o salto 28 → 13 foram reproduzidos.
- **Limitações:** navegação só por teclado nas bolinhas (≤7) não foi exercitada; as imagens remotas retornam 500 no sandbox (proxy sem acesso ao Wikimedia), então não deu para avaliar miniaturas; sem teste automatizado (o projeto não tem runner).

## 2026-11-06: São Leão Magno no site, ligado à memória de 10/11

- **Problema:** em 06/11 a home mostrava "Um dia comum" (sem celebração no calendário até 09/11); a próxima memória litúrgica de santo, 10/11 (São Leão Magno, Papa e Doutor), não tinha santo ligado, página nem figurinha (23 santos no site).
- **Solução:** novo santo `sao-leao-magno` (Papa, c. 400–461, Doutor da Igreja) ligado à celebração de 10/11. A figurinha entra sozinha no Álbum e a oração dele vira a oração do dia.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album`, `validate:relacoes` e `validate:imagens` sem erros; `lint` 0 erros (18 avisos preexistentes); `build` ok (gera `/santos/sao-leao-magno`). Chromium (390px) após o build: `/santos/sao-leao-magno` abre com "Festa: 10 de novembro"; a visita cola a figurinha (álbum passa de 81 para 82); `/busca?q=leao` lista o santo; sem overflow e 0 erros de página. **Não testado:** o bloco "Hoje" da home em 10/11 (home gerada no build, data real é 06/11) e o clique em "Rezar". Houve um timeout isolado de `networkidle` em `/busca` numa segunda carga; refeita com `domcontentloaded`, sem problema.
- **Limitações:** sem imagem (`imagem: null`, placeholder). Texto e oração escritos de memória, vale revisão. Sem teste automatizado (o projeto não tem runner).

## 2026-11-05: São Martinho de Tours no site, ligado à memória de 11/11

- **Problema:** em 05/11 a home mostrava "Um dia comum" e a próxima celebração com santo era a de 11/11 (São Martinho de Tours), sem santo ligado, sem página e sem figurinha (22 santos no site).
- **Solução:** novo santo `sao-martinho-de-tours` (bispo de Tours, c. 316–397, padroeiro dos soldados e da França) ligado à celebração de 11/11. A figurinha entra sozinha no Álbum e a oração dele vira a oração do dia.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album`, `validate:relacoes` e `validate:imagens` sem erros; `lint` 0 erros (18 avisos preexistentes); `build` ok (gera `/santos/sao-martinho-de-tours`). Chromium (390px) após o build: `/santos/sao-martinho-de-tours` abre com "Festa: 11 de novembro" e a oração; a figurinha `santo:sao-martinho-de-tours` é registrada na visita; sem overflow e 0 erros de página. **Não testado:** o bloco "Hoje" da home em 11/11 (a home é gerada no build; simular a data quebrou o build, então só confirmei o dado do calendário) e o clique em "Rezar".
- **Limitações:** sem imagem (`imagem: null`, placeholder). Texto e oração escritos de memória, vale revisão. Sem teste automatizado (o projeto não tem runner). PR #52 (busca global) segue aberto.

## 2026-11-04: São Carlos Borromeu no site, ligado à memória de hoje

- **Problema:** em 04/11 (memória de São Carlos Borromeu) a home mostrava a celebração sem santo ligado e sem oração própria; ele não existia no site (21 santos).
- **Solução:** novo santo `sao-carlos-borromeu` (arcebispo de Milão, 1538–1584, padroeiro dos seminaristas e catequistas) ligado à celebração de 04/11. A figurinha entra sozinha no Álbum e a oração dele vira a oração do dia.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album`, `validate:relacoes` e `validate:imagens` sem erros; `lint` 0 erros (18 avisos preexistentes); `build` ok. Chromium (390px, data simulada em 04/11) após o build: a home mostra "São Carlos Borromeu, Bispo · Memória" e "Oração a São Carlos Borromeu"; `/santos/sao-carlos-borromeu` com "Festa"; `/santos-do-dia` e `/calendario` listam o santo; sem overflow e 0 erros de página. Não testado: clique em "Conhecer"/"Rezar" e o fluxo da figurinha.
- **Limitações:** sem imagem (`imagem: null`, placeholder). Texto e oração escritos de memória, vale revisão. Sem relações em `relacoes.json`. Sem teste automatizado (o projeto não tem runner). PR #52 (busca global) segue aberto.

## 2026-11-03: São Martinho de Porres no site, ligado à memória de hoje

- **Problema:** em 03/11 a home e `/santos-do-dia` mostravam "Um dia comum", embora seja a memória de São Martinho de Porres (padroeiro da justiça social e da fraternidade entre as raças, muito querido no Brasil). O santo não existia no site (20 santos) e a data não estava no calendário.
- **Solução:** novo santo `sao-martinho-de-porres` (irmão dominicano de Lima, 1579–1639) e celebração de 03/11 no calendário, ligada a ele. A figurinha entra sozinha no Álbum e a oração dele passa a ser a oração do dia.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album`, `validate:relacoes` e `validate:imagens` sem erros; `lint` 0 erros (18 avisos preexistentes); `build` ok. Chromium (390px) antes: home "Um dia comum"; depois do build: home mostra "São Martinho de Porres, Religioso · Memória" e oração dele, "Conhecer" leva a `/santos/sao-martinho-de-porres` ("Festa: 3 de novembro"), `/santos-do-dia` lista o santo com "Ver santo/Ver no Álbum/Rezar"; sem overflow e 0 erros de página.
- **Limitações:** sem imagem (`imagem: null`, placeholder; o Wikimedia não é acessível do sandbox). Texto e oração escritos de memória, vale revisão. Sem relações em `relacoes.json`. Sem teste automatizado (o projeto não tem runner). PR #52 (busca global) segue aberto.

## 2026-11-02: Finados com oração própria na home

- **Problema:** em 02/11 (Finados) o bloco "Hoje" mostrava a celebração, mas a oração do dia era sorteada por data (sem relação com o dia) e o site não tinha nenhuma oração pelos defuntos.
- **Solução:** nova oração `oracao-fieis-defuntos` (Eterno descanso + oração pelos fiéis defuntos) e campo opcional `oracao: <slug>` nas celebrações do calendário; `oracaoDoDia` (`lib/hoje.js`) usa a oração indicada pela celebração antes das demais regras. Finados (02/11) aponta para ela. `validate:album` dá erro se o slug da oração não existir.
- **Arquivos:** `data/oracoes.json`, `data/calendario-liturgico.json`, `lib/hoje.js`, `scripts/validate-album.mjs`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album` e `validate:relacoes` sem erros; slug inválido faz o validador falhar ("oração inexistente"); `lint` 0 erros (18 avisos preexistentes); `build` ok. Chromium (390px) após o build, com a data real de 02/11: a home mostra "Oração pelos Fiéis Defuntos" em "Uma oração para hoje", `/oracoes/oracao-fieis-defuntos` abre, sem overflow e 0 erros de página.
- **Limitações:** só Finados usa o campo (Todos os Santos e outras datas podem usar depois); texto da oração escrito de memória, vale revisão; sem imagem; sem teste automatizado (o projeto não tem runner). PR #52 (busca global) segue aberto.

## 2026-11-01: calendário: "Rezar" e "Novena" no painel do dia

- **Problema:** pendência da Etapa 5: o painel do dia em `/calendario` levava ao santo e à figurinha, mas não à oração nem à novena dele, mesmo existindo (ex.: São Francisco, Santo Antônio, São Bento).
- **Solução:** `getStaticProps` de `pages/calendario.js` resolve `rezarHrefs` por santo a partir de `santoRelacionado` em `oracoes.json`/`novenas.json`; `CalendarioMensal` mostra "Rezar →" e "Novena →" quando existem. Todos os links do painel passaram a `min-h-11` (44px).
- **Arquivos:** `pages/calendario.js`, `components/CalendarioMensal.js`, `docs/proximas-etapas.md`.
- **Testes:** `lint` 0 erros (18 avisos preexistentes), `build` e `validate:album` ok. Chromium (390px) após o build: 04/10 mostra São Francisco com "Rezar" (`/oracoes/oracao-sao-francisco`); 13/06 mostra Santo Antônio com "Rezar" e "Novena" (`/novenas/novena-santo-antonio`); os 4 links medem 44px; sem overflow e 0 erros de página.
- **Limitações:** só aparece para santos com oração/novena ligadas (hoje 7 santos); a lista "Celebrações do mês" segue com um link só; sem teste automatizado (o projeto não tem runner).

## 2026-10-31: links "Ver oração completa" e "Ver novena" com alvo de toque de 44px

- **Problema:** pendência registrada em 30/10: em `/oracoes` (16 links) e `/novenas` (5 links) os links dos cards mediam 20px de altura no celular, abaixo dos 24px do WCAG 2.5.8 e dos ~44px recomendados.
- **Solução:** `min-h-11` nos dois links (`OracaoCard`, lista de `/novenas`).
- **Arquivos:** `components/OracaoCard.js`, `pages/novenas/index.js`.
- **Testes:** `lint` 0 erros (18 avisos preexistentes) e `build` ok. Chromium (390px) após o build: os 16 links de `/oracoes` e os 5 de `/novenas` medem 44px; sem overflow horizontal. Sem revisão visual por captura de tela.
- **Limitações:** botões de favorito (32px) seguem abaixo de 44px; sem teste automatizado (o projeto não tem runner). PR #52 (busca global) segue aberto.

## 2026-10-30: alvos de toque maiores e placeholders de busca sem corte no celular

- **Problema:** rastreio no Chromium (390px) de 7 rotas: os placeholders da busca em `/santos` ("...ordem religiosa...", 364px num campo de 354px) e `/igrejas` (391px) ficavam cortados; o link "← Amigos do Céu" tinha 20px de altura, "Minha Jornada" 28px e os links do rodapé 17px (abaixo dos 24px do WCAG 2.5.8 e dos ~44px recomendados).
- **Solução:** placeholders curtos ("Buscar por nome, país, ordem..." / "...estilo..."); `min-h-11` (44px) nos dois links do `MinimalHeader` e nos links do rodapé (espaçamento vertical passou do `space-y-2` para a altura do próprio link).
- **Arquivos:** `components/MinimalHeader.js`, `components/Footer.js`, `pages/santos/index.js`, `pages/igrejas/index.js`.
- **Testes:** `build` ok. Chromium após o build: nas 7 rotas, os únicos alvos < 32px são o link "Pular para conteúdo" (oculto até receber foco) e, em `/oracoes` e `/novenas`, os links "Ver oração completa"/"Ver novena" (20px, não tratados); placeholders cabem (241px e 233px em 354px); sem overflow horizontal em 390px e 1280px; capturas conferidas em 390px e 1280px. `lint` 0 erros (18 avisos preexistentes) e `validate:album` sem erros.
- **Limitações:** os links "Ver oração completa"/"Ver novena" e os botões de favorito (32px) seguem abaixo de 44px; sem teste automatizado (o projeto não tem runner). Rodapé de desktop ficou um pouco mais alto. PR #52 (busca global) segue aberto.

## 2026-10-29: página de santo sem rolagem horizontal no celular

- **Problema:** rastreio no Chromium (390px) de 94 rotas: `/santos/sao-joao-paulo-ii` rolava na horizontal. Na seção "Conexões" (`RelacionamentosSanto`) o card de Santa Teresinha media 437px dentro de uma grade de 294px, porque o item da grade não podia encolher abaixo do conteúdo (`min-width: auto`).
- **Solução:** `grid-cols-1` na lista e `min-w-0` no item, no corpo do card e no chip da ordem religiosa.
- **Arquivos:** `components/RelacionamentosSanto.js`.
- **Testes:** `lint` 0 erros (18 avisos preexistentes) e `build` ok. Chromium após o build: `/santos/sao-joao-paulo-ii` sem overflow (antes 497px de largura); os 20 santos sem overflow em 390px e 320px.
- **Limitações:** imagens do Wikimedia não carregam no sandbox, então a validação visual de fotos não foi feita; sem teste automatizado (o projeto não tem runner). PR #52 (busca global) segue aberto.

## 2026-10-28: São Judas Tadeu no site, ligado à festa de hoje

- **Problema:** em 28/10 (festa de São Simão e São Judas Tadeu) a home e `/santos-do-dia` mostravam a celebração, mas sem santo ligado: "Conhecer" não tinha destino útil e o santo mais devoto do Brasil nas causas difíceis não existia no site (19 santos).
- **Solução:** novo santo `sao-judas-tadeu` (apóstolo, festa 28/10, padroeiro das causas impossíveis), ligado à celebração do dia no calendário e ao evento "Chamado dos Apóstolos" em `relacoes.json`. A figurinha #065 entra sozinha no Álbum.
- **Arquivos:** `data/santos.json`, `data/calendario-liturgico.json`, `data/relacoes.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album`, `validate:relacoes` e `validate:imagens` sem erros; `lint` 0 erros (18 avisos preexistentes); `build` ok. Chromium (390px) após o build: na home de 28/10, "Conhecer" leva a `/santos/sao-judas-tadeu`; a página mostra "Festa: 28 de outubro", oração e a figurinha colada; `/santos-do-dia` lista o santo com "Ver santo"/"Ver no Álbum"; sem overflow e 0 erros de página.
- **Limitações:** sem imagem (`imagem: null`, placeholder): o Wikimedia não é acessível do sandbox, falta salvar uma imagem em `public/images/santos/`. Texto e oração escritos de memória, vale revisão (a tradição sobre o martírio na Pérsia é incerta, por isso o texto diz "a tradição"). São Simão segue sem página. Sem teste automatizado (o projeto não tem runner). PR #52 (busca global) segue aberto.

## 2026-10-27: calendário: "Ver no Álbum" no painel do dia

- **Problema:** o painel do dia em `/calendario` só levava à biografia do santo; quem queria ver ou colar a figurinha dele tinha de passar pelo Álbum e procurar a página certa.
- **Solução:** `getStaticProps` de `pages/calendario.js` resolve o link da figurinha de cada santo (`resumoFigurinha`, catálogo fora do bundle) e `CalendarioMensal` mostra "Ver no Álbum →" ao lado do santo; o link abre o modal da figurinha.
- **Arquivos:** `pages/calendario.js`, `components/CalendarioMensal.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px): ao selecionar um dia com santo (Santa Teresinha), "Ver no Álbum" abre `/album-sagrado/doutores-da-igreja?figurinha=santo:santa-teresinha-do-menino-jesus` com o modal aberto, 0 erros de página. Resultados de lint e build abaixo no PR.
- **Pendências:** "Rezar" e "Novena" no painel seguem abertos (Etapa 5); imagens do Wikimedia não carregam no sandbox (500), então a validação visual de fotos não foi feita; sem teste automatizado (o projeto não tem runner).

## 2026-10-26: home: dia sem celebração aponta para a próxima

- **Problema:** em dias sem celebração (ex.: 26/10, Chromium 390px) o bloco "Hoje na Igreja" mostrava só "Um dia comum" e uma frase genérica, sem caminho a seguir.
- **Solução:** `montarDia` (`lib/hoje.js`) passa a devolver `proxima` (próxima celebração em até 30 dias, com `emDias`, data por extenso e santo cadastrado, se houver) quando o dia não tem celebração. `HojeNoCeu` mostra "Próxima celebração, em 2 dias (quarta-feira, 28 de outubro): São Simão e São Judas Tadeu, Apóstolos · Festa", com link para o santo ou para `/calendario`.
- **Arquivos:** `lib/hoje.js`, `components/HojeNoCeu.js`, `docs/proximas-etapas.md`.
- **Testes:** `lint` (0 erros, 18 avisos preexistentes), `build`, `validate:album` e `validate:relacoes` passaram. Chromium (390px e 1280px) após o build: texto da próxima celebração presente em 26/10, sem overflow horizontal, 0 erros de página; o link sem santo cadastrado leva a `/calendario`.
- **Limitações:** o ramo com link para santo cadastrado não foi exercitado no navegador (a próxima celebração do dia do teste não tem santo); sem teste automatizado (o projeto não tem runner). Observado e não tratado: o placeholder da busca em `/santos` fica cortado a 390px ("…nome, país, ord"). PR #52 (busca global) segue aberto.

## 2026-10-25: calendário litúrgico: 42 memórias obrigatórias que faltavam

- **Problema:** o calendário tinha 69 dias preenchidos; na maior parte do ano o "Hoje" da home e `/santos-do-dia` mostravam "Um dia comum" (ex.: 25/10 e novembro com só 5 dias), mesmo havendo memórias obrigatórias do calendário romano geral (Santa Cecília 22/11, São Martinho 11/11, Santa Mônica 27/08, São Bernardo, São João da Cruz etc.).
- **Solução:** +42 memórias obrigatórias de data fixa (de 69 para 111 dias), com cor litúrgica, `santos: []` (sem santo cadastrado ainda). Sem mudança de código.
- **Arquivos:** `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album` e `validate:relacoes` sem erros, `lint` 0 erros, `build` ok. Chromium (390px) após o build: `/calendario` em novembro com 12 botões de dia (antes 5); clicar em 22/11 mostra "Santa Cecília, Virgem e Mártir · Memória"; sem overflow e 0 erros de página.
- **Limitações:** datas e títulos conferidos de memória, sem fonte oficial consultada: vale revisão. Memórias facultativas e próprias do Brasil (ex.: Cosme e Damião, 26/09) seguem em aberto; as de data móvel não entram. Sem teste automatizado (o projeto não tem runner).

## 2026-10-24: calendário: dias clicáveis com detalhe da celebração

- **Problema:** em `/calendario` (Chromium, 390px) os dias com celebração não eram clicáveis e o nome aparecia cortado dentro da célula ("Santa", "Sant", "São"); celebrações sem santo (Aparecida, Anjos da Guarda) não tinham nenhum detalhe além da lista longa no fim da página, e o link "Ver santo" na célula era um alvo minúsculo.
- **Solução:** dias com celebração viram `<button>` (`aria-pressed`, `aria-label` "4 de Outubro: São Francisco de Assis, Memória"). O toque abre um painel `aria-live` com data, tipo, nome completo, descrição e links para todos os santos do dia; o painel rola para a vista no celular. No celular a célula mostra só o número e a cor do tipo; a partir de `sm` mantém o nome. Selecionar de novo ou trocar de mês limpa a seleção.
- **Arquivos:** `components/CalendarioMensal.js`.
- **Testes:** Chromium (390px e 1280px) após `build`: 10 botões de dia em outubro; clicar em 4/10 mostra "São Francisco de Assis" com link para o santo e `aria-pressed=true`; clicar em 12/10 mostra Aparecida sem link de santo; "Próximo" limpa o painel; painel visível na viewport de 390px após o clique; sem overflow horizontal e 0 erros de página. `lint` (0 erros, 18 avisos preexistentes), `validate:album` e `build` passaram.
- **Limitações:** navegação por teclado conferida só pelo semântico (`button`), sem leitor de tela real; celebrações sem santo não têm link para orações/aparições relacionadas (próxima oportunidade: mini-hub do dia, Etapa 5); sem teste automatizado (o projeto não tem runner).

## 2026-10-23: campos de busca, filtro e texto com nome acessível

- **Problema:** rastreio no Chromium (390px e 1280px) de 18 rotas: `/santos`, `/igrejas` e `/oracoes` tinham um campo de busca sem rótulo (só `placeholder`), e o filtro de tipo em `RelacionamentosSanto`, os campos "Nome/Descrição da lista" em `/favoritos` e as caixas de intenção em `/novenas/[slug]` tinham `<label>` solto (sem `htmlFor`) ou nenhum. Leitores de tela anunciam "campo de edição" sem dizer para quê. Sem overflow horizontal, `h1` único em todas as rotas, nenhum botão/link sem nome e 0 erros de página.
- **Solução:** `aria-label` nos campos de busca (`SearchBar`, `/oracoes`) e no filtro de relacionamentos; `id` + `htmlFor` nos campos de `/favoritos` e `/novenas/[slug]`. Sem mudança visual.
- **Arquivos:** `components/SearchBar.js`, `components/RelacionamentosSanto.js`, `pages/oracoes/index.js`, `pages/favoritos/index.js`, `pages/novenas/[slug].js`.
- **Testes:** `lint` (0 erros, 18 avisos preexistentes), `build`, `validate:album` e `validate:imagens` passaram. Rastreio repetido após o build (18 rotas x 2 larguras): 0 campos sem nome acessível (antes 4 rotas com 1); `/novenas/novena-nossa-senhora-aparecida` com `<textarea>` associado ao rótulo (`labels` = 1).
- **Limitações:** inspeção por script (nome acessível dos campos), sem leitor de tela real nem axe; os formulários internos de `/favoritos` (criar lista) não foram abertos no navegador, só conferidos no código; modais e `FilterPanel` não foram auditados; sem teste automatizado (o projeto não tem runner). O PR #52 (busca global) segue aberto e não conflita com estes arquivos.

## 2026-10-22: oração com imagem de outra tradição e card sem fallback

- **Problema:** `/oracoes` tinha 1 imagem quebrada. O Pai Nosso apontava para uma pintura de um blog externo de outra tradição cristã (`ldsblogs.com`), fora do Wikimedia e sem licença conhecida; ao falhar, o `OracaoCard` só escondia a `<img>` e deixava um bloco de gradiente vazio. Reproduzido no Chromium (390px): 1 imagem quebrada em `/oracoes`.
- **Solução:** `imagem: null` no Pai Nosso (o card mostra o placeholder temático), `ldsblogs.com` removido de `remotePatterns` e `OracaoCard` passa a cair no `PlaceholderSagrado` quando uma imagem remota falha.
- **Arquivos:** `data/oracoes.json`, `next.config.js`, `components/OracaoCard.js`.
- **Testes:** `lint` (0 erros, 18 avisos preexistentes), `validate:imagens` e `build` passaram. Chromium (390px) após o build: 0 imagens quebradas em `/oracoes` (antes 1), 17 cards, sem `ldsblogs` no HTML, `/oracoes/pai-nosso` abre sem erro de página.
- **Limitações:** o Pai Nosso fica sem imagem própria; as páginas de detalhe de orações/novenas ainda usam `<img>` que apenas se oculta em caso de falha. Sem teste automatizado (o projeto não tem runner). PR: #53.

## 2026-10-21: busca global em `/busca`

- **Problema:** não havia como procurar nada fora das listas de cada seção (`/busca` caía no 404). Quem queria "Fátima" ou "Ave Maria" tinha de adivinhar a seção. Apontado como oportunidade na rodada do 404.
- **Solução:** nova página `/busca` (noindex) com campo de busca, filtro por tipo com contagem e resultados com ícone, tipo e resumo. Cobre santos, orações, novenas, aparições, igrejas, eventos da Vida de Cristo e conexões bíblicas (126 itens), sem acento e sem diferenciar maiúsculas; todos os termos precisam casar, título pesa mais. Estado em `?q=` (compartilhável). Ícone de lupa no header (celular e desktop) e link no 404.
- **Arquivos:** `lib/busca.js` (lógica pura), `pages/busca.js`, `components/MinimalHeader.js`, `pages/404.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px e 1280px): lupa do header leva a `/busca`; "fátima" → 2 resultados (aparição e santuário), filtro "Igrejas" → 1; termo sem resultado mostra mensagem; `?q=ave maria` abre preenchido e o resultado leva a `/oracoes/ave-maria`; sem overflow, 0 erros de página. Lógica conferida em Node. `lint` 0 erros (18 avisos preexistentes) e `build` passaram. Captura conferida.
- **Limitações:** não busca o texto integral das orações; busca por substring (sem tolerância a erros de digitação); a home não tem header, então não mostra a lupa; sem teste automatizado (o projeto não tem runner). `validate:*` não rodados (sem mudança de dados). `package-lock.json` está fora de sincronia com `package.json` (`npm ci` falha; usei `npm install --no-save`).

## 2026-10-20: página 404 em português com atalhos

- **Problema:** qualquer endereço inexistente (ex.: `/xyz`, `/busca`) mostrava o 404 padrão do Next: fundo branco, "This page could not be found" em inglês, sem cabeçalho, rodapé nem caminho de volta. Reproduzido no Chromium (390px).
- **Solução:** `pages/404.js` com o `Layout` do site (header/barra inferior), mensagem em português, botão "Voltar ao início" e grade de atalhos (Santos, Orações, Álbum, Conexões, Calendário, Lugares). `noindex`.
- **Arquivos:** `pages/404.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px e 1280px): `/xyz` responde 404 com título "Página não encontrada", `noindex,nofollow`, sem overflow horizontal e 0 erros de página; clicar em "Santos" navega para `/santos`. `lint` (0 erros, 18 avisos preexistentes), `validate:album`, `validate:imagens` e `build` passaram. Captura de tela conferida.
- **Limitações:** não há busca global (`/busca` não existe) — oportunidade para uma próxima rodada; sem teste automatizado (o projeto não tem runner).

## 2026-10-19: imagem que falha vira placeholder temático em santos, aparições e igrejas

- **Problema:** as imagens remotas do Wikimedia (11 dos 19 santos) respondem 429/500 com frequência. Reproduzido no Chromium (390px): em `/santos` os cards mostravam só o texto alternativo ("Imagem de Frei Galvão — …") sobre um bloco escuro, e o mesmo na página do santo e nos santos relacionados. `SaintCard`/`AparicaoCard` também não tinham fallback quando `imagem` era `null`, e `ChurchCard` usava `<img>` sem fallback.
- **Solução:** novo `components/ImagemSagrada.js` (`next/image` + `onError` → `PlaceholderSagrado` com o ícone da categoria; sem `src` também cai no placeholder). Usado nos cards e páginas de detalhe de santos, aparições e igrejas e em `RelacionamentosSanto`. `PlaceholderSagrado` ganha as props `icone` e `compacto`.
- **Arquivos:** `components/ImagemSagrada.js`, `components/PlaceholderSagrado.js`, `SaintCard.js`, `AparicaoCard.js`, `ChurchCard.js`, `RelacionamentosSanto.js`, `pages/{santos,igrejas,aparicoes}/[slug].js`, `docs/proximas-etapas.md`.
- **Testes:** no ambiente da rotina o Wikimedia é inacessível (ENOTFOUND), o que reproduz a falha: antes, 11 imagens quebradas em `/santos`; depois, 0 imagens quebradas e 11 placeholders em `/santos`, 13 em `/igrejas`, 2 em `/santos/santo-agostinho`; 0 erros de página. `lint` (0 erros, 18 avisos; um a menos que antes), `validate:album`, `validate:imagens` e `build` passaram. Captura de tela conferida.
- **Pendências:** o caminho em que a imagem carrega com sucesso não foi exercitado no navegador (sem acesso ao Wikimedia); `EntidadesRelacionadas`, `TimelineCard` e Conexões ainda não usam o fallback; o placeholder claro destoa um pouco do tema escuro; sem teste automatizado (o projeto não tem runner). A raiz do problema (hospedar localmente as imagens mais usadas) segue na Etapa 1.2.

## 2026-10-18: calendário litúrgico: celebrações que faltavam e data errada de hoje

- **Problema:** o calendário tinha só 36 dias preenchidos, sem Nossa Senhora Aparecida (12/10, padroeira do Brasil), Assunção, Natividade de Maria, os apóstolos e evangelistas etc. Pior: em 18/10 o "Hoje" da home e `/santos-do-dia` mostravam São Paulo da Cruz (data de sua morte), escondendo a festa de São Lucas. Reproduzido no Chromium (390px) em `/`, `/santos-do-dia` e `/calendario`.
- **Solução:** São Paulo da Cruz movido para 20/10 (calendário romano geral) e 33 celebrações universais de data certa adicionadas (festas dos Apóstolos e Evangelistas, Assunção, Aparecida, Guadalupe, Santa Luzia, Rosário, Santos Inocentes etc.), com `santos: []` quando o santo ainda não está cadastrado. Sem mudança de código.
- **Arquivos:** `data/calendario-liturgico.json`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album` e `validate:relacoes` sem erros, `lint` 0 erros (19 avisos preexistentes), `build` ok. Chromium após o build: home e `/santos-do-dia` mostram "São Lucas, Evangelista · Festa" em 18/10, `/calendario` lista 7/10 e 12/10; 0 erros de página.
- **Pendências:** datas de Frei Galvão (10/05 e 23/12) e Santa Teresinha (30/09 e 01/10) parecem divergir do calendário brasileiro e não foram alteradas por falta de fonte; memórias facultativas e próprias do Brasil seguem em aberto (Etapa 2.1). Datas conferidas de memória, sem fonte oficial consultada: vale revisão.

## 2026-10-17: header de desktop com as seções do site

- **Problema:** em telas largas as páginas internas só tinham "← Amigos do Céu" e "Minha Jornada" no topo (a barra inferior some a partir de `md`). Reproduzido no Chromium (1280px) em `/santos`: nenhum caminho direto para outras seções; Cristo, Bíblia, Lugares, Calendário, Favoritos etc. exigiam voltar à home.
- **Solução:** `MinimalHeader` ganha, a partir de `md`, a navegação Santos · Cristo · Bíblia · Lugares · Rezar · Álbum · Mais ▾ (Santos do dia, Calendário, Igrejas, Aparições, Favoritos, Intenções), com `aria-current` na seção ativa. O menu "Mais" fecha com Esc, clique fora e ao navegar. Itens e regra de seção ativa ficam em `lib/navegacao.js` (compartilhada com `BottomNav`).
- **Arquivos:** `components/MinimalHeader.js`, `components/BottomNav.js`, `lib/navegacao.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium): em 1280px a seção ativa é "Rezar" em `/rosario` e "Santos" em `/santos`; "Mais" abre 6 links, fecha com Esc e ao navegar para `/calendario`; em 390px a nav do header fica oculta; 0 erros de página. `lint` (0 erros, 19 avisos preexistentes), `validate:album` e `build` passaram. Captura de tela conferida.
- **Pendências:** entre 768 e ~900px o header não foi inspecionado visualmente; menu "Mais" sem navegação por setas (Tab funciona); sem teste automatizado (o projeto não tem runner).

## 2026-10-16: terço rezado conta na sequência de orações

- **Problema:** concluir o Rosário dava figurinha, mas não registrava nada em `amigos-do-ceu:oracoes`; quem rezava o terço todo dia continuava com "sequência 0" em Minha Jornada e no bloco Hoje.
- **Solução:** ao chegar ao fim, o terço é registrado como oração do dia com a ref `rosario:<misterio>` (`refOracaoRosario` em `lib/rosarioConclusao.js`; `registrarOracaoHoje` é idempotente) e a tela de conclusão mostra "N dias seguidos de oração". Não altera a figurinha do dia (que exige a oração do dia específica).
- **Arquivos:** `components/RosarioVirtual.js`, `lib/rosarioConclusao.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px): com oração registrada ontem e rosário Luminoso no passo 79 de 80, "Próximo" mostra "2 dias seguidos de oração"; `localStorage` ganha `rosario:luminosos` no dia de hoje e permanece igual após recarregar (sem duplicar); 0 erros de página. Resultados de lint/validadores/build abaixo no PR.
- **Pendências:** só o mistério Luminoso foi exercitado; mistérios/Ave-Marias rezadas em Minha Jornada e modo contemplativo (3.1.1) seguem abertos; sem teste automatizado (o projeto não tem runner). PR: ver lista de PRs.

## 2026-10-15: Rosário conclui com figurinha de Cristo e próximo passo

- **Problema:** a tela "Rosário Completo!" não dava recompensa nem caminho: rezar um terço inteiro não tinha ligação com o Álbum (diferente da novena, que já cola a figurinha ao concluir) e os botões de controle (anterior, pausar, próximo, cancelar) eram só ícones, sem nome acessível.
- **Solução:** ao chegar ao fim, a figurinha de Cristo do mistério é colada no Álbum (Gozosos → Nascimento, Luminosos → Batismo no Jordão, Dolorosos → Agonia no Horto, Gloriosos → Ressurreição; `lib/rosarioConclusao.js`), com aviso "Nova figurinha" (ou "Figurinha deste mistério" se já a tinha) e link direto para ela; novo botão "Minha Jornada". Controles com `aria-label`.
- **Arquivos:** `lib/rosarioConclusao.js`, `pages/rosario.js` (`getStaticProps` com `resumoFigurinha`), `components/RosarioVirtual.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px): rosário Luminoso no passo 79 de 80 → "Próximo passo" → tela de conclusão com "Nova figurinha: Batismo no Rio Jordão", `localStorage` grava `cristo:batismo-jordao` com origem `rosario`; recarga mostra "Figurinha deste mistério" (sem duplicar); o link abre `/album-sagrado/vida-publica?figurinha=cristo:batismo-jordao`; 0 erros de página/console. `lint` (0 erros, 19 avisos preexistentes), `validate:album`, `validate:relacoes`, `validate:imagens` e `build` passaram.
- **Pendências:** só o mistério Luminoso foi exercitado no navegador (os demais usam o mesmo código, mapeamento conferido só pelo build/catálogo); rezar o terço ainda não conta na sequência de orações (não há `oracao:` para o terço); modo contemplativo (3.1.1) segue aberto; sem teste automatizado (o projeto não tem runner).

## 2026-10-15: barra de navegação inferior no celular

- **Problema:** nas páginas internas o único caminho de navegação era "← Amigos do Céu" (voltar à home) e o ícone da Jornada. Reproduzido no Chromium (390px): de `/oracoes` para o Álbum eram dois passos via home; nenhuma página internamente levava às outras seções.
- **Solução:** `BottomNav` fixa no celular (Início · Santos · Rezar · Álbum · Jornada), com `aria-current` na seção ativa (Rezar cobre orações, novenas e rosário), alvos de 56px e área segura do iOS. Some a partir de `md`. A home (sem header) não a mostra. Toasts e avisos fixos (`FigurinhaNoSite`, `DescobertaToast`, `NotificacoesLiturgicas`, barra da Vida de Cristo) subiram para não ficarem atrás dela; o `Layout` reserva espaço no rodapé.
- **Arquivos:** `components/BottomNav.js`, `components/Layout.js`, `components/album/FigurinhaNoSite.js`, `components/conexoes/DescobertaToast.js`, `components/NotificacoesLiturgicas.js`, `pages/vida-de-cristo.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium): nav visível e com item ativo correto em 390px (`/santos/sao-pedro`, `/rosario`), oculta em 1200px e na home, clique em "Álbum" navega, rodapé não fica sob a barra, sem overflow horizontal, 0 erros de página. `lint` (0 erros, 19 avisos preexistentes), `validate:album` e `build` passaram.
- **Pendências:** header de desktop (Etapa 4.2) segue aberto; `validate:relacoes`/`validate:imagens` não rodados (sem mudança de dados); sem teste automatizado (o projeto não tem runner).

## 2026-10-14: Rosário: navegar por década cai no lugar certo e progresso chega a 100%

- **Problema:** `useRosario` assumia 13 passos por década e 75 no total, mas o `data/rosario.json` gera 14 por década e 80. Reproduzido no Chromium: ir à década 5 marcava 79% e a barra da lateral não acompanhava o avanço com "próximo" (a década só mudava ao clicar na lateral); no fim a barra passava de 100%.
- **Solução:** novo `lib/rosarioPassos.js` (puro) monta a lista de passos a partir do JSON e é a fonte única da posição das décadas e do progresso; a década atual passa a ser derivada do passo; "próximo" não passa do passo final.
- **Arquivos:** `lib/rosarioPassos.js`, `hooks/useRosario.js`, `components/RosarioVirtual.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 1100px): décadas 2/5/1 → 26%/79%/9% (= 21, 63, 7 de 80 passos) com a lateral destacando a década certa; +14 passos a partir da década 1 move o destaque para a década 2; da década 5 ao fim são 17 passos, 100% e tela "Rosário Completo!"; 0 erros de página. `lint` (0 erros, 19 avisos preexistentes), `validate:album` e `build` passaram.
- **Pendências:** modo contemplativo e figurinha ligada à conclusão (3.1) seguem abertos; sem teste automatizado (o projeto não tem runner). `npm ci` falha: `package-lock.json` fora de sincronia com `package.json` (@emnapi); usei `npm install --no-save`.

## 2026-10-14: linha do tempo "Dia X de 9" na novena

- **Problema:** a página da novena em andamento só mostrava uma barra de % e uma lista longa de dias; no celular não dava para ver de relance em que dia a pessoa estava, e nada dizia que o dia já fora rezado. Os botões de marcar/expandir não tinham nome acessível.
- **Solução:** fileira de marcos (✓ rezado, ● próximo, número pendente) no topo do "Seu Progresso", texto "Dia X de 9: título" e, se o último dia foi marcado hoje, "Volte amanhã para o Dia X". Botões com `aria-label`/`aria-pressed`/`aria-expanded`. Marcar dias continua livre (sem bloqueio por data).
- **Arquivos:** `components/NovenaTracker.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px): início (marco 1 atual), 2 dias marcados (✓ ✓ ● e "Volte amanhã"), recarga preserva, 9 dias (sem bloco de próximo dia), 0 erros de página; captura de tela confirmou que os 9 marcos cabem na largura (corrigido estouro inicial). `lint` (0 erros), `validate:album`, `validate:relacoes`, `validate:imagens` e `build` passaram.
- **Pendências:** sem teste automatizado (o projeto não tem runner); "Volte amanhã" é informativo.

## 2026-10-14: novena em andamento aparece no bloco "Hoje" da home

- **Problema:** quem iniciava uma novena não via nada dela na home (sem header, o bloco "Hoje" só mostrava celebração, figurinha e oração). Reproduzido no Chromium (390px) com uma novena no dia 4 de 9: nenhuma menção. O único caminho de volta era Novenas ou Minha Jornada.
- **Solução:** faixa "Novena em andamento" no painel Hoje, com nome, "Dia X de 9" e botão contextual (Rezar o dia de hoje / Ver novena se já rezou hoje / Finalizar se todos os dias estão marcados); com mais de uma, mostra a tocada mais recentemente e "+N em andamento". Leitor puro `getNovenasEmAndamento` em `lib/jornada.js` (tolera dado ausente ou corrompido; sem `useNovena`, para não gravar no mount da home).
- **Arquivos:** `components/HojeNoCeu.js`, `lib/jornada.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px) em 6 estados: dia pendente, rezado hoje, pronta, duas novenas, sem novenas, JSON corrompido e itens inválidos; faixa correta em cada um e 0 erros de console/página. `lint` (0 erros, 19 avisos preexistentes), `validate:album`, `validate:relacoes`, `validate:imagens` e `build` passaram.
- **Pendências:** linha do tempo "Dia X de 9" na página da novena (3.2.1); sem teste automatizado (o projeto não tem runner). PR: ver lista de PRs do repositório.

## 2026-10-13: Novenas: progresso não se perde mais e conclusão com figurinha

- **Problema:** a página da novena e o `NovenaTracker` usavam duas instâncias de `useNovena`, cada uma com cópia própria do estado. Reproduzido no Chromium: marcar 3 dias e clicar em "Salvar Intenção" apagava os dias marcados (a instância da página regravava o `localStorage` com a cópia velha). Além disso, "Finalizar Novena" deixava a tela com "Cancelar Novena" de uma novena já encerrada, sem confirmação nem contagem no histórico até recarregar.
- **Solução:** uma única instância do hook, criada na página e passada ao tracker; tela "Novena concluída" com próximo passo (Ver no Álbum, Minha Jornada); a figurinha do santo relacionado é colada ao concluir (Etapa 3.2.3); removido o `confirm()` ao finalizar.
- **Arquivos:** `pages/novenas/[slug].js`, `components/NovenaTracker.js`, `docs/proximas-etapas.md`.
- **Testes:** Playwright (Chromium, 390px): antes da correção o progresso era perdido (0 de 3 dias após recarregar), depois foi preservado; fluxo iniciar → 9 dias → finalizar mostra a conclusão, a figurinha nova e o histórico "1 vez" sem recarregar. `lint` (0 erros, 19 avisos preexistentes), `validate:album`, `validate:relacoes`, `validate:imagens` e `build` passaram.
- **Pendências:** linha do tempo "Dia X de 9" e novena em andamento no bloco "Hoje" (3.2.1, 3.2.2); novenas sem santo relacionado não dão figurinha; imagem do santo na página da novena segue quebrada (404); sem teste automatizado (o projeto não tem runner).

## 2026-10-13: Rosário não apaga mais o progresso salvo ao carregar

- **Problema:** `hooks/useRosario.js` gravava no `localStorage` no primeiro render, antes de ler os dados salvos. Reproduzido no navegador (dev, Strict Mode): com 3 rosários e 30 min salvos, recarregar `/rosario` zerava as estatísticas. Estatísticas parciais/corrompidas também podiam quebrar a tela.
- **Solução:** a gravação só começa depois da leitura (`carregado`); estatísticas salvas são mescladas com os valores padrão; falha ao gravar não derruba a página.
- **Arquivos:** `hooks/useRosario.js`, `docs/proximas-etapas.md`.
- **Testes:** reprodução no Chromium (Playwright) antes e depois: estatísticas preservadas ao recarregar; rosário em andamento retomado; JSON corrompido sem erro de página. `lint` (0 erros, 19 avisos preexistentes), `validate:album`, `validate:relacoes`, `validate:imagens` e `build` passaram.
- **Pendências:** modo contemplativo e tela de conclusão com figurinha (Etapa 3.1) seguem abertos; sem teste automatizado do hook (o projeto não tem runner de testes).

## 2026-10-13: calendário litúrgico mais completo e validado

- **Problema:** só 21/365 dias tinham santo do dia; 3 santos cadastrados (São Sebastião, Dom Bosco, Santa Rita) nunca apareciam no "Hoje". Além disso, março tinha a chave `"25"` repetida: Santa Catarina de Sena (duplicada, a memória real é 29/04) escondia a Anunciação do Senhor.
- **Solução:** novas celebrações ligadas a santos existentes (20/01, 31/01, 22/02, 22/05, 11/07); removida a duplicata; `validate:album` agora dá erro para slug inexistente e dia repetido, e avisa sobre santo sem festa.
- **Arquivos:** `data/calendario-liturgico.json`, `scripts/validate-album.mjs`, `docs/proximas-etapas.md`.
- **Testes:** `validate:album`, `validate:relacoes`, `validate:imagens`, `lint` (0 erros, 19 avisos preexistentes) e `build` passaram. Não houve teste visual no navegador.
- **Pendências:** cobertura 25/365 (7%); falta conteúdo (mais santos e celebrações), Etapa 2.2. Datas 21/03 (São Bento) e 25/03 já existentes não foram revisadas.
