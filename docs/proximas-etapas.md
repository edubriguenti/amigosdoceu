# Amigos do Céu: próximas etapas

_Atualizado em 25/09/2026, depois do merge da rodada 1 (PR #37)._

A rodada 1 está em produção: bloco "Hoje", Conexões, Minha Jornada e as correções P0.
A base de integração existe. Faltam duas coisas: **o fluxo diário fechar sem pontas soltas**
e **conteúdo suficiente para alimentá-lo**. As etapas abaixo seguem essa ordem.

| # | Etapa | Por quê | Tamanho |
|---|---|---|---|
| 0 | Confirmar produção | Parte das avaliações externas ainda vê a versão anterior | minutos |
| 1 | ✅ Rodada 1.1: polimento do fluxo | Hoje → rezar → figurinha → álbum → conexão → jornada precisa fechar | feito (`improve/fluxo-diario`) |
| 2 | Conteúdo: calendário e santos | Na maior parte do ano o "Hoje" mostra "Um dia comum" | 3–5 dias (paralelizável) |
| 3 | Rosário e Novenas como experiência | Loop diário de oração, recompensado pelo Álbum | 2–3 dias |
| 4 | Navegação mobile e design system | O site precisa parecer um produto só no celular | 2–3 dias |
| 5 | Descoberta: filtros, categorias e rede bíblica | Escalar para centenas de santos | depois |

Regra para todas as etapas: uma branch por etapa (`feature/…` ou `fix/…`), um commit por
bloco, e PR só com build e validadores passando.

---

## Etapa 0: confirmar produção

Conferido em 25/09 às 13:28 GMT: a produção está no build `TaxaG7P57_EauAz9eTqSJ`, com o
merge `24104f0`.

1. [ ] Abrir no navegador (não por crawler), com recarga forçada: `/`, `/santos-do-dia`,
   `/minha-jornada`, `/favoritos`, `/intencoes`, `/santos/sao-pedro`,
   `/aparicoes/nossa-senhora-de-fatima`, `/album-sagrado`.
2. [ ] Pedir ao revisor externo uma nova inspeção. A que ele fez pegou uma cópia antiga
   (ainda com "Peça orações" na home).
3. [ ] Apagar a branch `feature/jornada-integrada` (local e remota), que já está no `main`.

**Pronto quando:** as 8 rotas abrem, e a home mostra "Hoje na Igreja" e o card "Minha Jornada".

---

## Etapa 1: rodada 1.1, polimento do fluxo ✅

> Concluída na branch `improve/fluxo-diario`. Detalhes em `docs/auditoria-fluxo-diario.md`.
> A oração do dia é rezada no próprio painel Hoje e libera a figurinha do dia; "Rezei"
> registra as demais orações; imagens ausentes viram placeholder; contraste corrigido;
> ESLint como gate. Os itens abaixo ficam como registro.

Branch sugerida: `improve/fluxo-diario`

Objetivo: percorrer o caminho abaixo sem nenhuma ponta solta.

```
Hoje (home) → Conhecer (santo) → Rezar → Receber figurinha → Álbum → Conexão → Minha Jornada
```

### 1.1 Percorrer o fluxo e registrar os problemas
1. [ ] Em produção, no celular (≈390px) e no desktop, com o localStorage limpo, seguir o
   caminho acima e anotar cada ponto em que o usuário "cai para fora" (sem próximo passo claro).
2. [ ] Repetir com progresso já existente (figurinha recebida, novena em andamento).
3. [ ] Consolidar tudo numa lista de bugs e ajustes antes de mexer no código.

### 1.2 Pontas soltas que já conhecemos
- [ ] **"Rezar agora" não fecha o ciclo.** A home leva para `/oracoes/[slug]`, mas rezar
  ali não gera nada: nem registro nem figurinha. Hoje as figurinhas por oração só destravam
  dentro do Álbum (`components/album/OracaoDesbloqueio.js`). Proposta: um botão "Rezei 🙏"
  no fim da oração que registra o dia e, se houver figurinha ligada (santo relacionado),
  cola no álbum com o aviso `AvisoNovaFigurinha`.
- [x] **Imagens quebradas em Orações e Novenas.** (verificado em 09/11/2026: todas as orações e novenas têm `imagem: null` e usam o placeholder temático; não há mais 404.)
- [x] **O popup de notificações cobre o bloco "Hoje" no celular.** (já resolvido: não aparece na home e só a partir da segunda visita) Adiar o popup
  (`components/NotificacoesLiturgicas.js`) até a segunda visita ou até o usuário rolar a
  página, e nunca exibi-lo por cima do painel do dia.
- [x] **Imagem remota que falha** em santos, aparições e igrejas agora cai num placeholder temático (`components/ImagemSagrada.js`). Aplicado também na Vida de Cristo (25/12/2026). Falta aplicar em `EntidadesRelacionadas` e Conexões e baixar localmente as imagens do Wikimedia.
- [x] **Carrossel das Conexões** (2026-11-07): contador "N de M" no lugar de 28 bolinhas de 8px, alvos de 44px e navegação sem estreitar a lista ao evento.
- [ ] **Miniaturas das Conexões.** O Wikimedia responde 429 quando muitas imagens são
  otimizadas de uma vez. Avaliar `remotePatterns` + `minimumCacheTTL` no `next.config.js`
  (o `images.domains` está obsoleto) ou salvar localmente as imagens mais usadas.
- [x] **Alvos de toque pequenos no celular** (2026-11-09): links de ação do fluxo diário agora com 44px. (2026-11-10: `/busca` vazia e filtros do `/mapa` também em 44px; rodapé sem links sociais mortos.) (2026-11-28: bloco "Hoje", Santos do Dia, Minha Jornada, filtros de `/oracoes`, `/novenas` e `/intencoes` também.) (2026-11-29: favoritar na `/conexoes` e Lista/Agrupado nas relações de santo também.) (2026-12-09: link da "Próxima celebração" no bloco Hoje também.) Resta o controle de zoom do Leaflet (30px).
- [ ] **Minha Jornada pouco visível.** Na home ela aparece só como card secundário (a
  home não tem header). Avaliar um link discreto no painel "Hoje" ("Continuar minha jornada →").
- [ ] **Contraste em páginas antigas.** Ainda há texto escuro sobre o fundo escuro, por
  exemplo nas abas de `/favoritos` e na citação do fim de `/vida-de-cristo`. Varrer
  `text-gray-7xx`, `text-neutral-9xx` e `bg-white` em `pages/` e `components/`.
- [ ] **Lint.** `npm run lint` não roda porque falta a configuração do ESLint. Criar a
  config (Next core-web-vitals), corrigir o que aparecer e manter no fluxo de PR.

**Pronto quando:** o fluxo inteiro funciona sem beco sem saída, nenhuma imagem 404 aparece
nas páginas principais e `npm run lint` passa.

**Verificação:** `npm run build`, `npm run lint`, `npm run validate:album`,
`npm run validate:relacoes`, e percorrer o fluxo no Chrome, no celular e no desktop.

---

## Etapa 2: conteúdo (calendário, santos e relações)

Branches sugeridas: `feature/calendario-completo` e uma por lote de santos.

**Métrica da etapa:** `npm run validate:album` imprime a cobertura do fluxo diário:
quantos dias do ano têm santo do dia cadastrado. Ponto de partida: **21/365 (6%)**; em 13/10/2026: **25/365 (7%)**.

Hoje o calendário tem **31 celebrações no ano**, só 21 delas ligadas a um santo, e o site
tem **19 santos**. O "Hoje", o Santos do Dia, a figurinha do dia e as Conexões dependem
desses dados.

### 2.1 Calendário
0. [x] Santos já cadastrados sem festa ligados ao calendário (São Sebastião 20/01, Dom Bosco 31/01, Cátedra de São Pedro 22/02, Santa Rita 22/05, São Bento 11/07) e removida a Santa Catarina duplicada em 25/03, que escondia a Anunciação.
0zc. [x] 22/12/2026: datas biográficas removidas do calendário (Frei Galvão vai para 25/10, São Jerônimo em 30/09); dias sem santo mostram o tempo litúrgico, antífonas do Ó (17–23/12) e oração própria do tempo (`lib/diaDoTempo.js`). Falta: conferir o calendário inteiro contra o diretório litúrgico da CNBB, revisão editorial dos textos e cadastrar São Jerônimo.
0zb. [x] 16/12/2026: Novena de Natal (16–24/12) e `lib/novenasDaEpoca.js`: o bloco Hoje e `/novenas` sugerem a novena em época (Natal, São José, Santo Antônio, Aparecida, Espírito Santo, Divina Misericórdia). Falta: imagem das novenas, lembrar novenas já concluídas no ano, lembrete/notificação no primeiro dia.
0za. [x] 14/12/2026: transferências (`transferenciasFixas`): Epifania, São Pedro e São Paulo, Assunção e Todos os Santos no domingo (Brasil); São José, Anunciação, Imaculada e São João Batista quando impedidos; Batismo na segunda quando a Epifania cai em 7–8/01. Falta: oração própria por tempo (ex.: Advento), figurinha do tempo, Corpus Christi × São João Batista (2038).
0z. [x] 13/12/2026: tempo litúrgico e datas móveis (`lib/tempoLiturgico.js`): selo do tempo na home, Santos do Dia e calendário; Cinzas, Ramos, Tríduo, Páscoa, Ascensão, Pentecostes, Trindade, Corpus Christi, Sagrado Coração, Cristo Rei, Sagrada Família e Batismo do Senhor no calendário e na busca. Falta: transferência de solenidades coincidentes, Epifania no domingo (Brasil), oração própria por tempo (ex.: Advento) e figurinha do tempo.
0z. [x] 21/12/2026: São Marcos, São Lucas, São Mateus, São Tomé, São Tiago Maior, Santa Maria Madalena, Santa Marta, São Joaquim e Santa Ana, São Vicente de Paulo e São Luís Gonzaga cadastrados e ligados ao calendário (sem imagem ainda). Próximas lacunas: 15/08 Assunção, 08/09 Natividade de Maria, 24/06 São João Batista, 01/11 Todos os Santos (avaliar `aparicoes`/`cristo`/`igrejas`), além de Bartolomeu, Lourenço, Domingos e Gregório Magno.
0y. [x] 11/12/2026: São Paulo Apóstolo cadastrado e ligado à Conversão (25/01) e a São Pedro e São Paulo (29/06); sem imagem ainda. Próximas lacunas: 02/01 Basílio e Gregório Nazianzeno, 17/01 Santo Antão, 25/04 São Marcos, 15/08 Assunção, 08/09 Natividade de Maria, 01/11 Todos os Santos.
0x. [x] 10/12/2026: Mãe de Deus (01/01) ligada à basílica de Santa Maria Maggiore e nova memória de 05/08 (Dedicação de Santa Maria Maior) com o mesmo link. Próximas solenidades/festas sem link: 25/01 Conversão de São Paulo, 25/04 São Marcos, 15/08 Assunção, 08/09 Natividade de Maria, 01/11 Todos os Santos.
0w. [x] 08/12/2026: São João Evangelista cadastrado e ligado à festa de 27/12 (sem imagem ainda). Próximo dia sem santo ligado: 01/01 (Mãe de Deus; avaliar `aparicoes`/`cristo` em vez de santo).
0v. [x] 07/12/2026: Santo Estêvão cadastrado e ligado à festa de 26/12 (sem imagem ainda). Próximos dias sem santo ligado: 27/12 (São João Evangelista), 01/01 (Mãe de Deus).
0u. [x] 06/12/2026: São João da Cruz cadastrado e ligado à memória de 14/12 (sem imagem ainda). Próximos dias sem santo ligado: 26/12 (Santo Estêvão), 27/12 (São João Evangelista), 01/01 (Mãe de Deus).
0t. [x] 05/12/2026: campo `cristo` nas celebrações do calendário; Natal (25/12), Epifania, Apresentação, Anunciação, Visitação, Transfiguração, Exaltação da Santa Cruz e Santos Inocentes ligados a eventos da Vida de Cristo. Próximos dias sem link: 14/12 (São João da Cruz), 26/12 (Santo Estêvão), 27/12 (São João Evangelista), 01/01 (Mãe de Deus).
0s. [x] 04/12/2026: campo `aparicoes` nas celebrações do calendário; 08/12 (Imaculada Conceição) → Lourdes, 12/10 → Aparecida, 12/12 → Guadalupe. Próximos dias sem santo ligado: 14/12 (São João da Cruz), 26/12 (Santo Estêvão), 27/12 (São João Evangelista).
0r. [x] 03/12/2026: Santa Luzia cadastrada e ligada à memória de 13/12 (sem imagem ainda). Próximos dias sem santo ligado: 08/12 (Imaculada Conceição; avaliar campo `aparicoes` na celebração), 14/12 (São João da Cruz), 26/12 (Santo Estêvão), 27/12 (São João Evangelista). 24/11 (Santo André Dung-Lac) segue sem santo.
0q. [x] 02/12/2026: Santo Ambrósio cadastrado e ligado à memória de 07/12 (sem imagem ainda). Próximos dias sem santo ligado: 08/12 (Imaculada Conceição, solenidade mariana sem santo nem igreja; avaliar campo `aparicoes` na celebração, ligando a Lourdes), 13/12 (Santa Luzia), 14/12 (São João da Cruz). 24/11 (Santo André Dung-Lac) segue sem santo.
0p. [x] 01/12/2026: São Francisco Xavier cadastrado e ligado à memória de 03/12 (sem imagem ainda). Próximos dias sem santo ligado: 07/12 (Santo Ambrósio), 13/12 (Santa Luzia), 14/12 (São João da Cruz). 24/11 (Santo André Dung-Lac) segue sem santo.
0o. [x] 30/11/2026: Santo André Apóstolo cadastrado e ligado à festa de 30/11 (sem imagem ainda). Próximos dias sem santo ligado: 03/12 (São Francisco Xavier), 07/12 (Santo Ambrósio), 13/12 (Santa Luzia), 14/12 (São João da Cruz). 24/11 (Santo André Dung-Lac) segue sem santo.
0n. [x] 22/11/2026: `/calendario` abre qualquer dia (dia comum mostra painel com atalho para a próxima celebração). Falta painel para tempos litúrgicos móveis. Próximo santo a cadastrar: 24/11 (Santo André Dung-Lac). Candidato de testes: `lib/jornada.js`, `lib/peregrinacoesRegras.js`.
0m. [x] 21/11/2026: Santa Cecília cadastrada e ligada à memória de 22/11 (sem imagem ainda). Próximo dia sem santo ligado: 24/11 (Santo André Dung-Lac e Companheiros). 17/11 (Santa Isabel da Hungria) segue sem santo.
0l. [x] 11/11/2026: São Josafá cadastrado e ligado à memória de 12/11 (sem imagem ainda). Próximos dias sem santo ligado: 17/11 (Santa Isabel da Hungria), 22/11 (Santa Cecília).
0k. [x] 08/11/2026: campo `igrejas` nas celebrações (Latrão, Aparecida, Guadalupe); "Conhecer" da home, Santos do Dia e Calendário levam à igreja. Candidatas: Dedicação das Basílicas de São Pedro e São Paulo (18/11, `basilica-sao-pedro`), Santa Maria Maior (05/08), Lourdes (11/02) e Fátima (13/05) se entrarem no calendário. Próximos dias sem santo: 12/11 (São Josafá), 17/11 (Santa Isabel da Hungria), 22/11 (Santa Cecília).
0j. [x] 06/11/2026: São Leão Magno cadastrado e ligado à memória de 10/11 (sem imagem ainda). Próximos dias sem santo ligado: 12/11 (São Josafá), 17/11 (Santa Isabel da Hungria), 22/11 (Santa Cecília). 09/11 (Dedicação de Latrão) tem igreja `sao-joao-laterano` no site, mas o calendário ainda não liga celebração a igreja.
0i. [x] 05/11/2026: São Martinho de Tours cadastrado e ligado à memória de 11/11 (sem imagem ainda). Próximos dias sem santo ligado: 17/11 (Santa Isabel da Hungria), 22/11 (Santa Cecília).
0i. [x] 18/12/2026: Santo Antão (17/01), Santa Inês (21/01), São Francisco de Sales (24/01), São Basílio Magno e São Gregório Nazianzeno (02/01) cadastrados e ligados ao calendário (sem imagem ainda). Próximo dia de janeiro sem santo: 26/01 (Timóteo e Tito).
0j. [x] 20/12/2026: Santa Águeda (05/02), São Paulo Miki (06/02), Cirilo e Metódio (14/02), Perpétua e Felicidade (07/03), Filipe Néri (26/05), Inácio de Loyola (31/07), João Maria Vianney (04/08), Santa Clara (11/08), Maximiliano Kolbe (14/08) e Santa Mônica (27/08) cadastrados e ligados ao calendário (sem imagem). Próximos sem santo: 26/01 (Timóteo e Tito), 11/04 (Estanislau), 25/04 (São Marcos), apóstolos de maio.
0h. [x] 04/11/2026: São Carlos Borromeu cadastrado e ligado à memória de 04/11 (sem imagem ainda). Próximos dias sem santo ligado: 11/11 (São Martinho de Tours), 17/11 (Santa Isabel da Hungria), 22/11 (Santa Cecília).
0g. [x] 03/11/2026: São Martinho de Porres cadastrado e ligado à memória de 03/11 (sem imagem ainda). Próximos dias sem santo ligado: 04/11 (São Carlos Borromeu), 11/11 (São Martinho de Tours), 17/11 (Santa Isabel da Hungria), 22/11 (Santa Cecília).
0f. [x] 02/11/2026: campo `oracao` nas celebrações (oração própria do dia); Finados usa a nova "Oração pelos Fiéis Defuntos". Candidatas a usar o campo: Todos os Santos, Natal, Páscoa.
0e. [x] 28/10/2026: São Judas Tadeu cadastrado e ligado à festa de 28/10 (sem imagem ainda; falta São Simão e salvar a imagem).
0d. [x] 26/10/2026: em dia sem celebração a home aponta a próxima celebração (`proxima` em `montarDia`).
0c. [x] 25/10/2026: +42 memórias obrigatórias de data fixa do calendário romano geral (111 dias preenchidos). Faltam as facultativas e as próprias do Brasil; datas a revisar com fonte oficial.
0b. [x] 18/10/2026: +33 celebrações universais (Apóstolos, Evangelistas, festas de Maria, Aparecida) e São Paulo da Cruz movido para 20/10; São Lucas volta a aparecer em 18/10.
1. [ ] Completar `data/calendario-liturgico.json` com as solenidades, festas e memórias
   obrigatórias do calendário romano geral e as próprias do Brasil.
2. [ ] Ligar cada celebração aos slugs dos santos já cadastrados (`santos: [...]`).
   Faltam, por exemplo: São Sebastião (20/01), Dom Bosco (31/01) e Santa Rita (22/05).
3. [x] `validate:album` avisa sobre santo sem festa no calendário, e dá erro para slug
   inexistente e para dia repetido no mesmo mês (o `JSON.parse` descartava o primeiro em silêncio).

### 2.2 Santos (19 → 60–100)
1. [ ] Priorizar quem tem festa no calendário e alta devoção no Brasil.
2. [ ] Adicionar com a skill `add-santo`. Para rodar em paralelo, seguir
   `.claude/rules/agent-santos.md`: um agente por lote, cada um só em `data/santos.json`
   e `public/images/santos/`.
3. [ ] Rodar `npm run validate:album` depois de cada lote. As figurinhas novas entram
   sozinhas no álbum.

### 2.3 Relações
0. [x] 29/12/2026: `/santos/[slug]` com ficha, relações nos dois sentidos e "Conheça também" (sugestões pelos dados; antes, 35 de 59 santos não levavam a nenhum outro). Falta: ficha equivalente em igrejas e aparições, e relações editoriais para os santos que ainda não têm.
1. [ ] Para cada santo novo, cadastrar em `data/relacoes.json` só relações **diretas e
   verificáveis**: santuário, basílica, evento de Cristo, aparição.
2. [ ] Santo↔santo vai em `santos.json` (`relacionamentos`), **em um santo só**.
3. [ ] Rodar `npm run validate:relacoes`.

**Pronto quando:** pelo menos 2 de cada 3 dias do ano têm celebração com santo cadastrado,
e cada santo tem ao menos uma conexão.

---

## Etapa 3: Rosário e Novenas como experiência

- [x] 30/12/2026: novena rezada num painel próprio, um dia de cada vez, contando na sequência; textos dos dias no HTML; terço contado ao chegar ao fim. Falta: texto das leituras bíblicas (hoje só a referência), lembrete da novena em andamento. (01/01/2027: as intenções de `/intencoes` já entram na novena e no terço.)

Branch sugerida: `feature/oracao-guiada`

### 3.1 Rosário
1. [x] Modo contemplativo em tela cheia (2026-12-15, `components/rosario/ModoContemplativo.js`): conta por conta ("Ave-Maria 3/10"), Anterior/Próximo e teclado. Falta: lembrar a preferência e abrir direto nele.
2. [x] Tela de conclusão com figurinha de Cristo ligada ao mistério rezado (`lib/rosarioConclusao.js`) e atalho para Minha Jornada. O terço concluído conta na sequência de orações (`rosario:<misterio>`). Falta: mostrar mistérios/Ave-Marias rezadas em Minha Jornada.
3. [x] Passos/décadas do Rosário vindos de `lib/rosarioPassos.js` (antes 13 por década em vez de 14; navegar por década errava o ponto).
4. [x] Corrigir o `hooks/useRosario.js`: hoje ele grava no mount antes de ler os dados
   salvos (no Strict Mode as estatísticas podem voltar a zero). Usar o mesmo padrão de
   leitura e escrita síncrona do `useAlbum`.

### 3.2 Novenas
1. [x] Linha do tempo "Dia X de 9" com os dias marcados (✓ / ● / ○) e "Volte amanhã" (`components/NovenaTracker.js`).
2. [x] Mostrar a novena em andamento no bloco "Hoje" da home, quando houver.
3. [x] Ao concluir a novena, colar a figurinha do santo relacionado (novenas sem santo relacionado não dão figurinha).
4. [x] Página e tracker compartilham uma única instância de `useNovena` (antes salvar a intenção apagava os dias marcados).

**Pronto quando:** rezar um terço ou um dia de novena termina com uma tela de conclusão e
um próximo passo, e isso se reflete em Minha Jornada.

---

## Etapa 4: navegação mobile e design system

Branch sugerida: `improve/navegacao-mobile`

1. [x] Barra inferior no celular com 5 ações: Início · Santos · Rezar · Álbum · Jornada.
2. [x] No desktop, header curto: Santos · Cristo · Bíblia · Lugares · Rezar · Álbum · Mais (`components/MinimalHeader.js`, `lib/navegacao.js`).
3. [ ] Extrair componentes comuns: `SacredCard`, `EntityHero`, `PrayerBlock`,
   `ProgressBar` (hoje duplicada em Minha Jornada e na Vida de Cristo), `SectionLabel`.
3b. [x] Página 404 em português com atalhos para as seções (`pages/404.js`); antes era o 404 padrão do Next, em inglês e sem navegação.
3c. [x] 23/12/2026: Orações, Novenas e Rosário no tema escuro; categorias em chips com URL e busca sem acento (`lib/filtroOracoes.js`). Falta: crédito das imagens de orações/novenas e o link "Créditos de Imagens" do rodapé, que aponta para uma âncora inexistente.
3d. [x] 24/12/2026: calendário no tema escuro, com links para tudo o que cada celebração tem no site; ano do rodapé, mistério do dia e "hoje" do calendário sem erro de hidratação. Próximo: página de créditos das imagens do Wikimedia (o link do rodapé não leva a lugar nenhum) e `/favoritos` no tema escuro.
3e. [x] 26/12/2026: favoritos sem perda de dados, `/favoritos` no tema escuro com listas, orações, conexões e cópia de segurança. Próximo: página de créditos das imagens do Wikimedia; painel de filtros e barra de resultados de `/santos` e `/igrejas` (`FilterPanel`, `SearchResults`, `SearchBar`) no tema escuro; `/santos` com 35 mil px de altura no celular; `/busca` com 138 kB de dados (limite do Next: 128 kB).
3f. [x] 27/12/2026: galerias de santos, igrejas e aparições com filtros e ordem na URL, tema escuro e dois cartões por linha no celular (`components/GaleriaFiltrada.js`). Próximo: página de créditos das imagens do Wikimedia (o link do rodapé não leva a lugar nenhum); `/busca` com 138 kB de dados (limite do Next: 128 kB); convite de notificações (`NotificacoesLiturgicas`) ainda em branco; `/intencoes` sem cópia de segurança e com muito texto antes do caderno.
3g. [x] 28/12/2026: lembretes sem erro no Android, calendário para assinar (`/calendario.ics`) e convite no tema do site; calendário e santos fora do bundle comum. Próximo: `/intencoes` (cópia de segurança, editar intenção, dados corrompidos ou duas abas abertas podem apagar o que foi salvo, muito texto antes do caderno); `/busca` com 138 kB de dados; página de créditos das imagens; fontes locais, para o build não depender do Google Fonts.
3h. [x] 01/01/2027: `/intencoes` refeita, sem perda de dados, com edição e cópia de segurança, ligada ao terço e à novena. Próximo: fontes locais, para o build não depender do Google Fonts (falhou em 28/12 e 01/01); página de créditos das imagens (o link do rodapé não leva a lugar nenhum); `/busca` com 138 kB de dados.
3i. [x] 02/01/2027: páginas de igreja e de aparição com ficha, mapa, lugares próximos, sugestões e datas do calendário; `/mapa?lugar=`. Próximo: fontes locais, para o build não depender do Google Fonts; imagens reais para as 6 aparições que usam SVG provisório (precisa de acesso ao Wikimedia); página de créditos das imagens; `/busca` com 138 kB de dados; Nossa Senhora do Carmo (16/07) não está no calendário.
4. [ ] Unificar os tokens de cor: o tema escuro `cosmic` já virou o padrão do site todo,
   então documentar isso e remover os restos do tema claro antigo.

---

## Etapa 5: descoberta (depois)

- [x] 31/12/2026: trilhas das Conexões se concluem, contam a leitura na própria página e apontam a próxima; dia do desafio e da sequência no fuso da pessoa. Falta: ligar o desafio à conexão correspondente (só 7 dos 20 têm uma com o mesmo versículo) e mais conexões por trilha.

- [x] Busca global em `/busca` (2026-10-21). Próximo: busca no texto das orações e tolerância a erros de digitação.
- [x] Campo de busca na home (2026-11-13), que não tem header e não levava à `/busca`; `SearchAction` do JSON-LD agora aponta para `/busca?q=` (antes `/santos?q=`, que ignora o parâmetro). Resta: `/busca` depende de JavaScript para mostrar resultados.
- [x] Peregrinações na busca (2026-11-12): rotas, etapas (pelas cidades) e paradas sem página, com link direto para a etapa.
- [x] Peregrinações: alvos de toque (2026-11-14): "Ver no mapa", "Rezar: … →", paradas com página, trilha de navegação, "História e avisos", "Ver rota inteira" e "Abrir o mapa" agora com 44px. Restam só a atribuição do Leaflet/OSM (12–15px, texto legal do mapa).
- [x] SEO das orações, novenas e do Rosário (2026-11-16): as páginas de detalhe não tinham `<title>` nem descrição (passavam as props ao `Layout`, que as ignora); agora usam `<SEO>` via `lib/seoOracoes.js`, e um teste falha se alguma página em `pages/` ficar sem `<SEO>`. Restam: imagem de compartilhamento própria por oração e os itens pendentes de `SEO_FOLLOWUP.md`.
- [x] Busca encontra celebrações e seções (2026-11-17): as 112 celebrações de data fixa (link para a próxima ocorrência em `/calendario?dia=`) e 16 páginas de seção ("rosário"/"terço" → `/rosario`, "álbum", "calendário", "mapa"); a sugestão "Páscoa", que dava 0 resultados, agora acha a Ressurreição. Restam: (2026-12-13: tempos e festas móveis já estão na busca e no calendário); busca no texto das orações; em "maria" a seção "Aparições marianas" vem antes da "Ave Maria" (o bônus de título conta substring, não início de palavra).
- [x] Busca tolera erros de digitação (2026-11-20): `buscarAproximado` entra quando a busca exata não acha nada ("sao fransisco", "ressureição", "fatma"). Resta: "Você quis dizer…" e correção quando só parte dos termos erra.
- [x] Favoritar nos cards (2026-11-18): ❤ visível em telas de toque (antes só com hover) e alvo de 44px. Resta: manter visível o ❤ de itens já favoritados no desktop; `/santos` ignora `?q=`.
- [x] (2026-12-12: regenerado, `npm ci --dry-run` ok) `package-lock.json` fora de sincronia com o `package.json`: `npm ci` falha ("Missing: @emnapi/runtime… from lock file", visto em 2026-11-12); `npm install` funciona. Regenerar o lockfile num PR próprio.
- [ ] Testes: `npm test` (runner nativo do Node, `tests/*.test.mjs`) cobre `lib/busca.js`, `lib/calendarioLink.js`, `lib/seoOracoes.js` e `lib/oracoesRezadas.js`. Próximos candidatos, todos lógica pura: `lib/jornada.js`, `lib/peregrinacoesRegras.js`.

- ✅ (2026-12-17: `/igrejas` e `/aparicoes` com categorias, busca e `?q=`/`?categoria=` na URL, `lib/categoriasLugares.js`; (2026-12-19: `/padroeiros` com índice e busca por padroado; resta "Mulheres" em santos) ) (2026-12-12, `/santos`: 7 categorias rápidas, `?q=`/`?categoria=` na URL, tags sem duplicatas; resta aplicar o mesmo em `/igrejas` e `/aparicoes`, filtro por padroeiro e "Mulheres") Filtros e categorias de santos: apóstolos, mártires, doutores, papas, fundadores,
  santos do Brasil, padroeiro de… (`lib/searchUtils.js` já tem a base).
- Conexões da Bíblia como rede: passagem ↔ evento de Cristo ↔ santo ↔ igreja, usando o
  mesmo grafo de `lib/relacoesGrafo.js`, com os tipos novos `biblia:` e `trilha:`.
- Página do dia no calendário (parcial: `/calendario` já abre um painel com o dia selecionado, com Ver santo, Ver no Álbum, Rezar e Novena quando existem; desde 2026-11-15 o painel tem link direto `/calendario?dia=AAAA-MM-DD`, usado pela home, por Santos do Dia e, desde 2026-11-17, pela busca global; painel para dia sem celebração desde 2026-11-22): cada celebração vira um mini-hub
  (Ver santo · Ver no Álbum · Rezar · Novena relacionada).

---

## Comandos de referência

```bash
npm run dev                 # desenvolvimento em http://localhost:3000
npm run build               # build de produção (confere ISR e o tamanho do bundle)
npm run validate:album      # catálogo do Álbum Sagrado
npm run validate:relacoes   # grafo de relações + santos.relacionamentos
npm test                    # testes de lógica pura (node --test, tests/*.test.mjs)
```
