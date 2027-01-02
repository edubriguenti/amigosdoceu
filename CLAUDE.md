# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"Amigos do Céu" is a Catholic faith portal showcasing saints, churches, Marian apparitions, the liturgical calendar, prayers/novenas/rosary, the Life of Christ, and an interactive Bible Connections section (`/conexoes`) that gamifies the discovery of Old↔New Testament parallels. Built with Next.js 14, React 18, Tailwind CSS, Framer Motion, and Leaflet for interactive maps. Fully static (no `pages/api/`) — all user state persists via `localStorage`.

## Agentes especializados (orquestração paralela)

Este projeto suporta múltiplos agentes Claude Code trabalhando simultaneamente, cada um com escopo isolado por domínio. Antes de adicionar conteúdo, leia o arquivo de regras correspondente ao seu domínio — ele define ownership, zonas proibidas e qual skill executar:

- Adicionando santo → leia `.claude/rules/agent-santos.md`
- Adicionando aparição mariana → leia `.claude/rules/agent-aparicoes.md`

Cada agente deve respeitar estritamente o ownership e as zonas proibidas definidas no seu arquivo de regras, mesmo que a tarefa pareça simples o suficiente para tocar em outro domínio. Em caso de dúvida sobre limites, pare e pergunte em vez de presumir.

**Zona de conflito conhecida**: `public/images/` é compartilhada entre domínios. Cada agente só escreve na sua subpasta (`public/images/santos/`, `public/images/aparicoes/`, `public/images/igrejas/`) — nunca na raiz de `public/images/`.

## Development Commands

- `npm install` - Install dependencies
- `npm run dev` - Start development server at http://localhost:3000
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - ESLint (`eslint.config.mjs`, `next/core-web-vitals`). Must pass with **0 errors** before a PR.
- `npm test` - Unit tests for pure logic in `lib/` (Node's built-in runner, `tests/*.test.mjs`, no extra dependency). Currently covers `lib/busca.js` (including a check of the real data: every empty-search suggestion has results), `lib/calendarioLink.js`, `lib/tempoLiturgico.js` (Easter computus, seasons and week numbers 2000–2060, moveable feasts), `lib/seoOracoes.js` and `lib/filtrosGaleria.js`, `lib/searchUtils.js`, `lib/oracoesRezadas.js` (streak rules, idempotent registration, corrupt-data normalization) (plus a guard that every file in `pages/` uses `<SEO>`).
- `npm run validate:album` - Validate the Álbum Sagrado catalog (coverage, duplicates, rarities, images). Run after changing `data/album/album.json` or adding content.
- `npm run validate:relacoes` - Validate the relations graph (`data/relacoes.json` + `santoRelacionado` + `santos.relacionamentos`): refs exist, no self-loops, no duplicates in either direction, no duplicating santo↔santo or derived relations; for `santos.relacionamentos`: known `tipo`, each pair on one saint only, `contemporaneo` only with overlapping lifespans. Run after changing any of those.
- `npm run validate:peregrinacoes` - Validate the pilgrimage routes (`data/peregrinacoes/` + `public/rotas/`): contiguous numbered stages, refs exist, every stage has a prayer or meditation, generated track/GPX files present and in sync. Run after editing a route.
- `npm run build:rota -- <slug>` - Regenerate a route's track, GPX files and measurements from OpenStreetMap (see "Peregrinações"). Needs network; downloads are cached in `.cache/rotas/` (gitignored).
- `npm run validate:imagens` - Every local `/images/...` path in `data/**/*.json` must exist in `public/`. Use `"imagem": null` when there is no image (cards show a themed placeholder, `components/PlaceholderSagrado.js`).

## Git Workflow

**IMPORTANT: Always create a new branch before making changes.**

### Branch Naming Conventions

- **Features**: `feature/short-description` (e.g., `feature/dark-mode`)
- **Bug fixes**: `fix/short-description` (e.g., `fix/sitemap-google-console`)
- **Improvements**: `improve/short-description` (e.g., `improve/performance`)
- **Refactoring**: `refactor/short-description` (e.g., `refactor/search-utils`)

### Workflow Steps

1. **Create a new branch** from main:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** and commit with descriptive messages

3. **Push the branch** to remote:
   ```bash
   git push -u origin feature/your-feature-name
   ```

4. **Create a Pull Request** on GitHub for review

5. **Merge to main** after review/testing

### Never Work Directly on Main

Always use feature branches to:
- Keep main branch stable and deployable
- Enable easier code review
- Allow rollback if issues arise
- Facilitate parallel development

## Architecture

### Data-Driven Content
The application is driven by multiple JSON data sources in the `data/` directory:

- **`santos.json`** - Saints database with fields:
  - Core: `nome`, `slug`, `imagem`, `descricao`, `oracao`, `tags`
  - Metadata: `dataNascimento`, `dataFalecimento`, `dataCanonizacao`, `pais`, `ordemReligiosa`, `padroeiro[]`, `periodo`, `doutorIgreja`, `popularidade`
  - `imagemCredito` (opcional): `{ autor, licenca, licencaUrl, fonteUrl }` — obrigatório quando a imagem exige atribuição (CC BY / CC BY-SA); aparece em `/santos/[slug]` via `components/CreditoImagem.js`

- **`igrejas.json`** - Churches/basilicas with fields:
  - Core: `nome`, `local`, `slug`, `imagem`, `descricao`
  - Metadata: `ano`, `arquiteto`, `importancia`, `pais`, `cidade`, `estiloArquitetonico`, `tipo`, `capacidade`, `latitude`, `longitude`, `tags[]`

- **`aparicoes.json`** - Marian apparitions with fields:
  - Core: `nome`, `slug`, `imagem`, `local`, `data`, `historia`
  - Location: `latitude`, `longitude`, `linkGoogleMaps`, `tags[]`

- **`calendario-liturgico.json`** - Liturgical calendar with daily celebrations (optional `aparicoes: [slug]` links a Marian celebration to apparitions (e.g. 08/12 → Lourdes; destination priority santo > igreja > aparição > Vida de Cristo, see `hrefCelebracao()` in `lib/calendarioLink.js`; optional `cristo: [slug]` links a feast of the Lord to a `data/vida-cristo.json` event, e.g. 25/12 → `nascimento`, opening `/vida-de-cristo?evento=<slug>`); optional `igrejas: [slug]` links a celebration to churches, e.g. Dedicação de Latrão; it also shows the date on the church page — feeds the "Conhecer" button on the home, Santos do Dia and the calendar panel; `santos: [slug]` links a celebration to saints — feeds Santos do Dia, the home "Hoje" block, the daily sticker and the saint's "Festa" chip)

- **`data/peregrinacoes/`** - Pilgrimage routes (see "Peregrinações" below): `rotas.json` (route sheets), `<slug>.json` (stages, editorial) and `<slug>.medidas.json` (**generated**, never hand-edit)

- **`relacoes.json`** - Editorial relations graph (see "Relações entre entidades" below)

- **`data/conexoes/`** - Bible Connections (split for scalability):
  - `eventos.json` — 7 timeline events (Criação, Aliança, Lei, Profetas, Jesus, Igreja, Eternidade)
  - `trilhas.json` — Themed trails (O Messias Prometido, Sacrifício e Redenção, etc.)
  - `desafios.json` — Daily quiz items (selected deterministically by date hash)
  - `conexoes/<trilha-slug>.json` — Connections per trail with `antigoTestamento` / `novoTestamento` pairs, `tema`, `eventoId`, `trilhaId`, `explicacao`
  - All aggregation goes through `lib/conexoesData.js`

### Routing Structure
- `/` - Modernized home: search field (`BuscaHome`, GET form to `/busca?q=` — the home has no header, so this is its only way into the global search) + "Hoje" block (`HojeNoCeu`: celebration, prayer of the day prayed in place via `OracaoDoDiaModal`, daily sticker unlocked by that prayer, "Continuar minha jornada →") + 4 large hero buttons + "Explore também" grid. ISR (`revalidate: 3600`). **Renders without the global header** (`<Layout hideHeader fullBleed>`).
- `/santos` - Saints gallery with category chips (`lib/santosCategorias.js`), search and filters; state lives in the URL (`?q=`, `?categoria=<id>`, `?pais=`, `?periodo=`, `?ordem=`, `?tema=`, `?ordenar=`)
- `/santos/[slug]` - Individual saint detail page: record sheet (`components/Ficha.js`, shared with churches and apparitions), registered relations and "Conheça também" (`components/RelacionamentosSanto.js`). Everything is computed in `getStaticProps` by `lib/fichaSanto.js`; never pass all saints to the client here.
- `/padroeiros` - Patronage index ("qual santo protege quem?"): topics derived from `santos.padroeiro[]` by `lib/padroeiros.js` (pure; `montarPadroados`, `filtrarPadroados`), search + `?q=` in the URL. Tested in `tests/padroeiros.test.mjs`.
- `/igrejas` - Churches gallery with search/filter
- `/igrejas/[slug]` - Individual church detail page. Shares `components/lugares/PaginaLugar.js` with `/aparicoes/[slug]`: calendar dates, record sheet, small map ("Onde fica", downloaded only near the viewport), nearest places, connections, suggestions. Props come from `getPaginaLugar(tipo, slug)` in `lib/paginaLugar.js` (**server-only**); each place appears only once per page.
- `/aparicoes` - Marian apparitions gallery
- `/aparicoes/[slug]` - Individual apparition detail page
- `/santos-do-dia` - Saints celebrated today (ISR, server-rendered via `lib/hoje.js`)
- `/calendario` - Full liturgical calendar view (each day has a season colour bar; the day panel shows the season/week via `SeloTempo`). Deep-link a day via `?dia=YYYY-MM-DD` (always build it with `hrefDiaCalendario()` from `lib/calendarioLink.js`); selecting a day keeps the URL in sync. ISR; `CalendarioMensal` renders `hojeServidor` first and the user's date after mount.
- `/calendario.ics` - iCalendar feed to subscribe to (solemnities, feasts and start of novenas; `?tipos=todas` adds memorials), current and next year. `getServerSideProps`, like the sitemap; built by `lib/ics.js`.
- `/mapa` - (deep-link a place via `?lugar=tipo:slug`, always built with `hrefNoMapa()` from `lib/lugarLinks.js`) Map of sacred places in the antique-pilgrim-map style: churches, apparitions and the real pilgrimage tracks (each route also has a scallop-shell seal that opens its popup)
- `/peregrinacoes`, `/peregrinacoes/[slug]` - **Peregrinações**: stage-by-stage itineraries for people who will actually walk (sticky map + scrolling stages). Deep-link a stage via `?etapa=<n>`. See "Peregrinações" below.
- `/vida-de-cristo` - Christ's life in 38 events grouped by phase (`agruparPorFase()` in `lib/vidaCristo.js`: phases = the Álbum pages that list `cristo:` refs). **The URL is the source of truth**: `?evento=<slug>` opens the event (always build it with `hrefEvento()`), `&apresentacao=1` runs the slideshow; browser back closes it; old `#<slug>` links are converted. Progress = `cristo` stickers collected, same as Minha Jornada. Components in `components/vida-cristo/`. Each event needs its own image (tested in `tests/vidaCristo.test.mjs`).
- `/oracoes`, `/oracoes/[slug]` - Prayers
- `/novenas`, `/novenas/[slug]` - Novenas. The text of all days is always in the HTML (`components/novenas/DiasDaNovena.js`, `<details>`); a day is prayed in `components/novenas/RezarNovena.js` (panel, "Amém" marks it). `?rezar=1` opens the next unprayed day of a novena in progress; always build links with `hrefNovena()` from `lib/novenasRegras.js`
- `/rosario` - Rosary (mysteries, meditations)
- `/album-sagrado`, `/album-sagrado/[pagina]` - **Álbum Sagrado**: digital sticker album (cover + daily sticker + table of contents; one physical-looking page per theme). Deep-link a sticker via `?figurinha=<id>` (always build it with `hrefFigurinha()`). See "Álbum Sagrado" section below.
- `/conexoes` - **Bible Connections** (immersive dark theme, Phase 1): hero, interactive timeline, AT↔NT featured pair, daily quiz, XP/level/streak progress, themed trails. Deep-link via `?ref=<conexao-slug>`. See "Conexões da Bíblia" section below.
- `/intencoes` ("Minhas Intenções", private/local), `/favoritos` (tab in the URL: `?ver=<tipo>` or `?ver=listas`) - Personal areas (`noindex`, not in the sitemap)
- `/minha-jornada` - **Minha Jornada**: aggregates the user's local progress (Álbum, Vida de Cristo, Rosário, Novenas, Conexões, Favoritos, Intenções); every card leads to the next action. `noindex`.

All detail pages use Next.js dynamic routes with the `[slug]` pattern.

### Component Architecture

**Layout Components:**
- `Layout.js` - Page wrapper. Accepts `hideHeader` (omit header entirely — used by `/`) and `fullBleed` (drop the `container mx-auto` constraint so the page can render edge-to-edge). Defaults preserve old behavior for internal pages.
- `MinimalHeader.js` - Default header on internal pages: a thin sticky bar with only `← Amigos do Céu` (link back to home). Replaces the previous full nav per UX direction.
- `Header.js` - Legacy full navigation (currently unused; kept for reference / quick rollback).
- `Footer.js` - Site footer
- `SEO.js` - Meta tags, Open Graph, Twitter Cards, JSON-LD. Use this on every new page (not raw `<Head>`).
- `HomeHeroButton.js`, `HomeSecondaryCard.js` - Building blocks of the modernized home.

**Content Display:**
- `GaleriaFiltrada.js` - The gallery itself (chips, search, filters, sorting, result count, grid, empty state), shared by `/santos`, `/igrejas` and `/aparicoes`; pages only pass data and config, always as **module constants**
- `SaintCard.js` / `ChurchCard.js` - Cards (two per row on mobile)
- `AparicaoCard.js` - Apparition cards
- `SearchBar.js` - Debounced search field
- `FilterPanel.js` - Filter button, sort select, active-filter chips and the panel (options show live counts; those that would give 0 are disabled)

**Interactive Features:**
- `MapaInterativo.js` - General map of sacred places (built on `components/mapa/MapaBase.js`)
- `components/mapa/` - `MapaBase.js` (antique-style Leaflet base + `Enquadrar` to frame bounds) and `icones.js` (wax-seal `L.divIcon`s). **Client-only**: always load map components with `next/dynamic({ ssr: false })`.
- `components/peregrinacoes/` - `RotaMapa.js` (route map: stage in focus in red, done stages in gold), `EtapaCard.js`, `RotaCard.js`
- `CalendarioMensal.js` - Monthly liturgical calendar view
- `NotificacoesLiturgicas.js` - On every page (via `_app`): notifies opted-in users of today's celebration and, from the second day of visits, shows a one-time invite to `/calendario#lembretes`. **Its bundle ships with every page: never import JSON or `lib/calendarUtils.js` statically here or in `lib/notificacoes.js`** (tested).
- `LembretesCalendario.js` - "Lembretes" section of `/calendario`: subscribe to the calendar feed (Google, Apple, copy URL) and turn browser notifications on/off

**Utilities:**
- `Button.js` - Reusable button component

**Conexões da Bíblia (`components/conexoes/`):**
- `HeroConexoes.js` — Cinematic hero (3 layers + parallax + central glow + premium CTA).
- `TimelineInterativa.js` — Horizontal timeline of 7 events; keyboard nav (arrows / Home / End); mobile snap-scroll with `scrollIntoView`.
- `ConexaoEmDestaque.js` — Featured AT↔NT pair carousel; `AnimatePresence` crossfade between connections; pulsing central symbol.
- `LinhaLuminosa.js` — Hero effect: SVG gradient line (azul→dourado) with `stroke-dasharray` flow + opacity pulse; `intense` prop on hover.
- `ExplicacaoConexao.js` — Explanation block + TTS button (hidden if unsupported) + "Estudar mais".
- `DesafioDoDia.js` — Daily quiz with soft-shake on wrong, green glow on correct, deterministic per date.
- `ProgressoUsuario.js` — XP bar, level title (Peregrino → Buscador → Discípulo → Guardião), streak, discoveries.
- `TrilhasGrid.js` + `TrilhaCard.js` (memoized) — Themed trails grid with per-trail progress bar.
- `BeneficiosFooter.js`, `DescobertaToast.js`, `ParticulasHero.js`, `EmptyState.js`, `Skeleton.js` — Supporting UI.

### Utility Functions (`lib/`)

**`lib/searchUtils.js`** - Pure search and sorting for the galleries: `searchSaints()` / `searchChurches()` (every word must match, any order, any field, accent-insensitive) and `ordenar(itens, ordem)` (names sort without the honorific, "São Bento" under B; items missing the value go last in both directions).

**`lib/filtrosGaleria.js`** - Pure filters and URL of the galleries: `FILTROS_SANTOS` / `FILTROS_IGREJAS` (group definitions; `apelidos` merges spellings such as Mártir/Mártires), `ORDENS_*`, `montarGrupos`, `aplicarFiltros`, `contarOpcoes`, `hrefDaGaleria`, `lerFiltrosDaQuery`. Filters are stored by id (accent-free value), which is also what goes in the URL: `/santos?pais=italia&periodo=idade+media&ordenar=popularidade`. New values in the data show up as options automatically. Tested in `tests/filtrosGaleria.test.mjs`.

**`lib/fichaSanto.js`** - Pure data for `/santos/[slug]`: `montarFicha`, `temasDoSanto` (links only when another saint shares the value), `relacoesDoSanto` (both directions), `santosParecidos` (suggestions with their reasons; rarer shared traits weigh more), `anoIso` (JSON-LD dates, only exact years). Tested in `tests/fichaSanto.test.mjs`.

**`lib/fichaLugar.js`** - Pure data for `/igrejas/[slug]` and `/aparicoes/[slug]`: record sheet, theme links, `lugaresProximos` (straight-line distance, up to 800 km; places less than 1 km apart are the same place and must be linked in `relacoes.json`, tested), suggestions (`parecidosPor`, shared with saints), `celebracoesDoLugar` (fixed celebrations whose `igrejas`/`aparicoes` cite the place). Client-side links live in `lib/lugarLinks.js` (`hrefLugar`, `hrefNoMapa`, `lerLugarDaQuery`, `hrefGoogleMaps`) so the rules stay out of the bundle. SEO props: `lib/seoLugares.js`. Tested in `tests/fichaLugar.test.mjs`.

**`lib/santosCategorias.js`** - Pure quick categories for `/santos` (`CATEGORIAS`, `filtrarPorCategoria`, `contarPorCategoria`, `lerCategoriaDaQuery`). Derived from existing saint fields (tags compared without accents), so new saints join automatically. Tested in `tests/santosCategorias.test.mjs` (a test fails if a category has no saint).

**`lib/categoriasLugares.js`** - Pure quick categories for `/igrejas` (`CATEGORIAS_IGREJAS`) and `/aparicoes` (`CATEGORIAS_APARICOES`), plus `buscarAparicoes`; derived from existing fields (tipo, país, tags), so new items join automatically. `hooks/useGaleriaNaUrl.js` owns the state of the three galleries (query, category, filters, order) and keeps it in the URL, so it survives back, reload and sharing; chips are `components/CategoriasRapidas.js`. Tested in `tests/categoriasLugares.test.mjs`.

**`lib/filtroOracoes.js`** - Pure filters for `/oracoes` and `/novenas`: `categoriasDe(itens)` (chips with counts; URL id = category without accents) and `filtrarPrecesPor(itens, { consulta, categoria })` (every term, accent-insensitive, in name, description, prayer text or tags). Category icons live in `lib/iconesCategoria.js`. Tested in `tests/filtroOracoes.test.mjs`.

**`lib/busca.js`** - Global search (`/busca`), pure logic: `montarIndice({ santos, oracoes, novenas, aparicoes, igrejas, vidaCristo, conexoes, peregrinacoes, celebracoes, secoes })` builds the index in `getStaticProps`. `secoes` = `SECOES_BUSCA` (section pages such as `/rosario`, `/calendario`, `/album-sagrado`, with synonyms like "terço"; tie-break first); `celebracoes` = `celebracoesDoCalendario(calendario)` (fixed-date celebrations; the item has `diaMes` and no year, so always render its link with `hrefResultado(item, diaLocal())`, which points to the next occurrence via `proximaOcorrencia()` in `lib/calendarioLink.js`). `SUGESTOES_BUSCA` are the empty-state chips (a test fails if one returns nothing). Normalized title/text are computed in the browser, not shipped, to keep the page data under Next's 128 kB warning; `buscar(indice, consulta)` ranks it (title start > title > other fields); `buscarAproximado(indice, consulta)` is the typo-tolerant fallback (edit distance ≤ 1–2 per word), used by `/busca` only when the exact search returns nothing. Pilgrimage routes add three kinds of items: the route, each stage (by its towns) and each stop without its own page, the last two deep-linking to `?etapa=<n>`. `destaque` breaks ties (route first, stops last). Tested in `tests/busca.test.mjs`.

**`lib/calendarUtils.js`** - Liturgical calendar utilities

**`lib/calendarioLink.js`** - Pure, client-safe deep link to a calendar day: `hrefDiaCalendario(iso)` and `lerDiaDaQuery(valor)` (returns `null` for anything that is not a real `YYYY-MM-DD` date). Also `somarMeses()` and `linksDaCelebracao(celebracao, nomes)`: every page linked to a celebration, as `[{ href, rotulo }]`. Tested in `tests/calendarioLink.test.mjs`.

**`lib/seoOracoes.js`** - Pure builders of `<SEO>` props for `/oracoes/[slug]`, `/novenas/[slug]` and `/rosario`: `seoOracao(oracao)`, `seoNovena(novena)`, `SEO_ROSARIO` (title, description ≤ 160 chars, canonical, keywords, `Article` + `BreadcrumbList` JSON-LD). Use as `<SEO {...seoOracao(oracao)} />`. Tested in `tests/seoOracoes.test.mjs`.

**`lib/tempoLiturgico.js`** - Pure, client-safe liturgical seasons and moveable feasts (no JSON). `tempoLiturgico(iso)` → `{ id, nome, rotulo, semana, apelido, cor, falta }` (Advento, Natal, Tempo Comum with week numbers, Quaresma, Tríduo, Páscoa; rose on Gaudete/Laetare; `falta` = days to Christmas/Easter). `celebracaoMovel(iso)` → Cinzas, Ramos, Tríduo, Páscoa, Ascensão (Brazil: Sunday, Easter+42), Pentecostes, Trindade, Corpus Christi, Sagrado Coração, Cristo Rei, Sagrada Família, Batismo do Senhor etc. `getCelebracaoDoDia()` in `lib/calendarUtils.js` merges them with `prevalece()` (simplified precedence: a moveable celebration wins only with a stricter rank; the displaced fixed one is returned as `cede`, shown as "cede lugar"). Sundays do **not** replace saints' memorials (the Sunday shows in the season badge `components/SeloTempo.js`). **Transfers** (`transferenciasFixas(ano)`, `transferenciaNoDia(iso)`, `dataCelebradaDaFixa(mes, dia, ano)`): Brazil moves Epifania (Sunday 2–8 Jan; Batismo the next Sunday, or Monday when Epifania is 7/8 Jan), São Pedro e São Paulo, Assunção and Todos os Santos (stays on 01/11 when Finados is a Sunday) to Sunday; impeded solemnities move (São José, Anunciação, Imaculada, São João Batista vs Sagrado Coração). `getCelebracaoDoDia()` applies them: the moved celebration carries `transferidaDe`/`motivoTransferencia`, the emptied day exposes `transferida` (also `getTransferenciaDoDia(date)`), and `textoTransferencia()` builds the UI sentence. Search links to fixed celebrations go to the day actually celebrated. Search items for moveable feasts/seasons resolve their date on the client (`proximaDataMovel`, `proximoInicioDoTempo`). Tested in `tests/tempoLiturgico.test.mjs`.

**`lib/ics.js`** - Pure iCalendar builder (`montarIcs`, `eventosDoCalendario`, `linksDeAssinatura`; escaping, 75-byte folding, CRLF). Event `uid`s must stay stable, or subscribers get duplicates. Tested in `tests/ics.test.mjs`.

**`lib/notificacoes.js`** - Browser notifications (client-only). Never call `new Notification()` directly: Chrome on Android throws `TypeError`, which took down every page; use `notificar()`, which returns `false`. Tested in `tests/notificacoes.test.mjs`.

**`lib/diaDoTempo.js`** - Pure: what a day without a celebration shows. `diaDoTempo(iso)` → `{ titulo, texto }` by liturgical season, `antifonaDoO(iso)` (O antiphons, 17–23 Dec, rendered by `components/AntifonaDoDia.js`) and `oracaoDoTempo(iso)` (Angelus, Regina Caeli, prayer before the Crucifix; excluded from the Ordinary Time rotation in `lib/hoje.js`). Never add birth/death anniversaries to the calendar as celebrations. Tested in `tests/diaDoTempo.test.mjs`.

**`lib/novenasDaEpoca.js`** - Pure: `novenaDaEpoca(iso)` → `{ slug, nome, festa, duracao, dia, falta }` or `null`, which novena is in its traditional season (Natal 16/12, São José, Santo Antônio, Aparecida, Espírito Santo and Divina Misericórdia via `datasMoveis`). Feeds the "Novena da época" row of `HojeNoCeu` and the badge on `/novenas`. Every slug must exist in `data/novenas.json` (tested in `tests/novenasDaEpoca.test.mjs`). Adding a seasonal novena = add it to `data/novenas.json` and to `NOVENAS_DA_EPOCA`.

**`lib/datas.js`** - Civil dates as `YYYY-MM-DD`. `dataBrasil()` = date in São Paulo (the server/ISR "today"); `diaLocal()` = date in the user's environment. Client-safe (no JSON imports).

**`lib/hoje.js`** - **Server-only** "Hoje" layer, the single source of the day's rules: `montarDia(iso)` (celebration, saints, daily sticker, prayer of the day), `janelaDeDias()` (yesterday/today/tomorrow in BR time), `proximasCelebracoes()`. Use only in `getStaticProps`; pages pass the window to `hooks/useDiaAtual.js`, which renders the server day on SSR and switches to the user's local day after mount. Never import it (or `lib/albumData.js`) from components rendered on the home — it pulls every JSON into the bundle.

**`lib/relacoesGrafo.js` / `lib/relacoes.js`** - Relations graph (pure logic shared with the validator / JSON-bound singleton). `getRelacionadas(tipo, slug, { excluirTipos })` returns connections grouped by type for `components/EntidadesRelacionadas.js`; `getFestaDoSanto(slug)` reads the calendar.

**`lib/oracoesRezadas.js`** - Pure rules for prayed prayers (no React/localStorage): `registrarOracaoNoEstado`, `resumirOracoes` → `{ diasRezados, sequencia, total, rezouHoje }`. **Streak definition:** prayed today → streak ends today; not today but yesterday → streak continues (ends yesterday); neither → 0; several prayers on the same day count as 1 day.

**`lib/novenasRegras.js`** - Pure rules of the user's novenas (`iniciar`, `marcarDia`, `desmarcarDia`, `concluir`, `situacao(novena, hoje)`, `emAndamento`). `datas` records the civil day each novena day was prayed; novenas saved before that field fall back to `ultimaAtualizacao`. The next day is always the first unprayed one; never store it. Tested in `tests/novenasRegras.test.mjs`.

**`lib/intencoesRegras.js`** - Pure rules of the intentions notebook (`normalizarIntencoes`, `alternarRezada`, `marcarRezadas`, `mesclar` for undo/restore, `lerCopia`, `categoriasEmUso`). "Rezei" counts once per civil day; `anterior` keeps the previous date so undoing doesn't lose it. Tested in `tests/intencoesRegras.test.mjs`.

**`lib/rosarioConclusao.js`** - Pure: sticker and prayer ref per mystery, rosary statistics (`contarRosario`, `normalizarEstatisticas`) and `lerEmAndamento`. A rosary counts **once, on reaching the last step** (in `useRosario`), never on a button click. Tested in `tests/rosarioConclusao.test.mjs`.

**`lib/rosarioContas.js`** - Pure: `contasDoPasso(passos, i)` (beads of the current group: 3 initial Ave-Marias or a decade, state feita/atual/pendente) and `rotuloDoPasso(passos, i)` ("Ave-Maria 3/10", "2ª Década"). Used by `components/rosario/ModoContemplativo.js` (full-screen rosary: keyboard ← → space Esc, Wake Lock when available). Tested in `tests/rosarioContas.test.mjs`.

**`lib/geo.js`** - Pure geometry over `[lat, lng]` (Haversine distance, line length, bounds, Douglas-Peucker simplify, sampling). Shared by the maps and `scripts/build-rota.mjs`.

**`lib/jornada.js`** - Pure, React-free readers of other features' localStorage for Minha Jornada (rosário, intenções, Vida de Cristo progress, peregrinações). Each one tolerates missing/corrupt data and returns defaults.

**`lib/conexoesProgresso.js`** - Pure rules of the Conexões progress: `lerConexao`, `concluirTrilhas` (idempotent, also retroactive), `responderDesafio` (first answer of the day counts, stores `escolha`), `sequenciaAtual` (0 after an empty day; tolerates old UTC dates), `proximaALer`, `trilhaParaContinuar`, `escolherDesafio(desafios, iso)`. Days are always the user's civil day (`diaLocal()`), never `toISOString()` (UTC turns at 21h in Brazil). Tested in `tests/conexoesProgresso.test.mjs`.

**`lib/conexoesData.js`** - Aggregation layer for `data/conexoes/`:
- `getEventos()`, `getTrilhas()`, `getAllConexoes()`
- `getConexaoBySlug(slug)`, `getConexoesByEvento(id)`, `getConexoesByTrilha(id)`
- `mapaDeTrilhas()` — `[{ id, nome, conexoes: [id] }]` for the progress rules
- `getDesafioDoDia(iso = diaLocal())` — picks daily challenge via deterministic full-date hash (stable per day)

### Hooks (`hooks/`)

- `useFavoritos.js` — Favorites (`santos`, `igrejas`, `aparicoes`, `oracoes`, `conexoes`; ids in `TIPOS_FAVORITOS`) and personal lists; keys `amigosdoceu_favoritos` / `amigosdoceu_listas`. **One shared store** (same sync-localStorage pattern as `useAlbum`): never keep a per-component copy, a gallery mounts dozens of buttons. Rules are pure in `lib/favoritosRegras.js` (normalize, toggle, lists, `mesclar` for undo/restore, `lerCopia`), tested in `tests/favoritosRegras.test.mjs`. Only `{ slug, nome, addedAt }` is stored; `/favoritos` resolves name/image from the current data. `<FavoritoButton>` needs a valid `tipo` (tested).
- `useProgresso.js` — Conexões progress (XP, level, streak, connections read, completed trails, daily challenges); rules in `lib/conexoesProgresso.js`. Storage key: `amigos-do-ceu:progresso-conexoes`. One shared store, same sync-localStorage pattern as `useAlbum`. `useProgresso(trilhas)` needs `mapaDeTrilhas()` as a **stable reference** (module constant or page prop): it completes trails already fully read. XP: +10 per connection, +25 correct quiz, +50 per completed trail.
- `useLeitura.js` — `ref` for the end of a text; calls back once it stays on screen for 3 s. It is the only thing that makes a connection count as read (`/conexoes` and `/conexoes/trilhas/[slug]`): opening the page or navigating to a connection doesn't.
- `useTTS.js` — Web Speech API wrapper: `{ isSupported, isSpeaking, speak(text), stop() }`. Cancels previous utterance and on unmount. UI must hide controls when `!isSupported`.
- `useOracoes.js` — Prayed prayers (`amigos-do-ceu:oracoes`, `{ dias: { 'YYYY-MM-DD': [ref] } }`, refs `oracao:<slug>` / `santo:<slug>` / `rosario:<misterio>` / `novena:<slug>`). `registrarOracaoHoje(ref)` always uses `diaLocal()` (no retroactive dates); `oracaoRegistradaHoje(ref)` is a sync getter. Same sync-localStorage pattern as `useAlbum`. `components/BotaoRezei.js` ("🙏 Rezei") only records progress — it never gives stickers.
- `useNovena.js` — Novenas in progress and completed (`amigos-do-ceu-novenas`, rules in `lib/novenasRegras.js`). One shared store, same sync-localStorage pattern as `useAlbum`; mutations are module exports (`iniciarNovena`, `marcarDiaCompleto`…). `marcarDiaCompleto` also registers `novena:<slug>` as a prayer of the day.
- `useIntencoes.js` — Intentions notebook (`amigos-do-ceu-intencoes`, rules in `lib/intencoesRegras.js`). One shared store that rereads localStorage on every mutation; mutations are module exports and return `false` when the browser refuses to save. Unreadable content is copied to `amigos-do-ceu-intencoes:ilegivel` before the first overwrite. The rosary stores the chosen ids (`intencoes` in `rosario-data`) and calls `registrarRezadas(ids)` on reaching the end; a novena stores `intencaoId` and calls it on "Amém".
- `usePeregrinacoes.js` — Pilgrimage progress (`amigos-do-ceu:peregrinacoes`, `{ [rotaSlug]: { feitas: { [numero]: 'YYYY-MM-DD' } } }`). `alternarEtapa(slug, numero)` toggles a stage; same sync-localStorage pattern as `useAlbum`. Marking a stage only records progress — no sticker, not a prayed prayer.
- `useAlbum.js` — Álbum Sagrado progress. Storage key `amigos-do-ceu:album` (`coletadas`, `novas`, `figurinhaDoDiaResgatada`). Mutations (`coletar`, `marcarVista`, `resgatarFigurinhaDoDia`) read/write localStorage **synchronously** so they are idempotent under React Strict Mode and across pages/tabs. Migrates the old `album-sagrado-desbloqueios` once (old keys are kept).
- All localStorage hooks wait for `loaded` to avoid SSR/hydration mismatches.
- **Never read the clock during render** (`new Date()`, `diaLocal()`): pages are static, so the HTML carries the build's date and hydration fails on any other day. Set it in a `useEffect`, or pass the server date as a prop (`hooks/useDiaAtual.js`).

### Contexts (`contexts/`)

- `ConexoesContext.js` — Lightweight provider for the `/conexoes` page. Wraps `useProgresso` + `useTTS`, manages `eventoAtivo`/`conexaoAtiva`/`descobertaRecente`, handles deep-linking via `?ref=<slug>` (read on mount, written via `router.replace shallow` on selection), opens on the first unread connection when there is no `?ref`, triggers the "Conexão descoberta" / "Trilha concluída" toast when a connection is read. Components consume via `useConexoes()`.

### Styling System

**Tailwind Configuration (`tailwind.config.cjs`):**
- Extended color palette with accessible WCAG 2.1 AA/AAA compliant colors:
  - `parchment` (#f7f3ee) - Legacy background color
  - `primary` - Neutral tones (50-300)
  - `accent` - Blue Marian theme for CTAs (50-800)
  - `secondary` - Gold/amber liturgical theme (50-600)
  - `neutral` - High-contrast text colors (50-900)
  - `cosmic` - **Dark theme used ONLY in `/conexoes`**: `bg`, `surface`, `surface-2`, `border`, `blue`, `blue-light`, `gold`, `purple`, `glow`. Do not leak into other pages.
- Custom keyframes/animations for the cosmic theme: `pulse-glow`, `flow-line`, `pulse-scale`, `shake-soft` (used by hero line, central symbol, quiz error feedback). All performance-safe (transform/opacity only).
- Typography: Inter (sans), Playfair Display (serif)
- Content paths: `pages/**/*.{js,jsx}` and `components/**/*.{js,jsx}`
- Custom spacing values (18, 88, 100)

**One theme for every page:** dark (`cosmic-bg` page, `cosmic-surface` + `border-cosmic-border` cards, neutral-100/300/400 text, `cosmic-gold` primary buttons with `#1b1406` text). Don't add `bg-white` / `bg-primary-50` sections to pages; parchment/paper styles belong only to the Álbum and the maps. Card images use `components/ImagemSagrada.js` (themed fallback), not raw `<img>`.

**Global Styles (`styles/globals.css`):**
- Custom CSS classes like `.img-hero` for detail page images
- CSS variable definitions

### Animation & Interactivity

- **Framer Motion**: Page transitions with fade-in and slide-up animations in detail pages
- **Leaflet/React-Leaflet**: Interactive maps showing church and apparition locations with coordinates from JSON data

### Image Configuration

**`next.config.js`** includes image domain allowlist:
- `upload.wikimedia.org` - For Wikimedia Commons images used in churches

## Álbum Sagrado

Sticker album built **from the existing JSONs** (santos, aparições, igrejas, vida-cristo) plus a small manifest, `data/album/album.json` (volume, ordered `paginas`, `raridades` overrides).

- **Entity ≠ sticker.** In Volume I every entity yields exactly one sticker, id `tipo:slug` (`santo`, `aparicao`, `igreja`, `cristo`). The **id is the only persistence key**; `numero` (#001…) is computed from page order and is presentation only — never key anything by it.
- **Page resolution (deterministic):** (1) refs listed explicitly in any page are reserved for that page; (2) remaining entities go to the first page (array order) whose `auto: { tipo }` matches; (3) anything left is an error in the validator. New saints/apparitions/churches therefore join the album automatically.
- **Rarity** is visual only (liturgical colours: comum sépia, incomum verde, rara azul, muito-rara roxo, especial vermelho, lendária dourado). Defaults: `aparicao` = rara, everything else comum; override in `raridades`. It never affects how a sticker is obtained.
- **Obtaining stickers:** visiting `/santos|aparicoes|igrejas/[slug]` (`components/album/FigurinhaNoSite.js`) or opening an event in `/vida-de-cristo` (not in presentation mode; deep-link `?evento=<slug>`), praying (stickers with `verso.oracao`), and the daily sticker (saint of the day from the calendar, else a modular sequence that cycles through all N stickers before repeating).
- **Daily sticker = praying the prayer of the day.** `resgatarFigurinhaDoDia({ id, data, oracaoRef })` refuses unless `data` is today and the prayer of the day (`oracaoRef`, from `lib/hoje.js`) was registered today. Only `components/OracaoDoDiaModal.js` orchestrates it (reading → `registrarOracaoHoje` → `resgatarFigurinhaDoDia`); `OracaoDesbloqueio` stays a dumb reader. There is no free "Receber" click.
- **Code:** `lib/albumCatalogo.js` (pure catalog builder, shared with `scripts/validate-album.mjs`), `lib/albumData.js` (singleton, frozen catalog + O(1) lookups, `resumoFigurinha()` for `getStaticProps` of pages outside the album), `components/album/` (sticker, page sheet, flip modal, reveal, etc.).
- Adding an album page: append to `paginas` in `data/album/album.json`, then run `npm run validate:album`.

## Peregrinações

Stage-by-stage pilgrimage itineraries (Caminho da Fé, Caminho Francês de Santiago) plus the antique-style map.

- **Editorial vs generated.** You write `data/peregrinacoes/rotas.json` (route sheet: `slug`, `nome`, `resumo`, `historia`, `inicio { nome, coord }`, `destino`, `osmRelacao`, `fonteOficial`, notes) and `data/peregrinacoes/<slug>.json` (stages in order: `numero`, `origem`, `destino`, `fim: [lat, lng]`, `descricao`, `paradas[]`, `oracaoRef` and/or `meditacao`, optional `dificuldade`). `npm run build:rota -- <slug>` then generates `<slug>.medidas.json` and `public/rotas/<slug>/` (`trajeto.json` for the map, one GPX per stage and one for the whole route).
- **Distances are measured, never typed.** The script downloads the OpenStreetMap route relation, finds the shortest path through it between consecutive stage ends, and measures km and climb (elevation from Open-Meteo). Difficulty and walking time are derived in `lib/peregrinacoesRegras.js` (`dificuldadeDe`, `tempoAPeH`). If you change a stage end (`fim`) or add/remove a stage, **rerun the build** — the validator fails when the generated files are out of sync.
- **Stops (`paradas`)** are either `{ "ref": "igreja:slug" }` (also `aparicao`, `santo`) or `{ "nome", "coord": [lat, lng], "nota" }` for places with no page. Use names and coordinates you can verify (OpenStreetMap). Stops with `ref` automatically connect the entity to the route in "🔗 Conexões" — don't repeat that in `relacoes.json`.
- **Out of scope on purpose:** lodging, prices, phone numbers, opening hours (they go stale). Each route links to its official source.
- **Code:** `lib/peregrinacoesRegras.js` (pure rules + validation, shared with the validator), `lib/peregrinacoesData.js` (server-only singleton: `getRotas()`, `getRota(slug)`), `lib/peregrinacoesEsboco.js` (server-only route sketch for cards).
- **Adding a route:** sheet in `rotas.json` → stages file → `npm run build:rota -- <slug>` → add the two imports to `FONTES` in `lib/peregrinacoesData.js` → `npm run validate:peregrinacoes` and `validate:relacoes`.
- **Map gotcha:** `MapContainer` must have its height on first render (`MapaBase` sets `style`); otherwise Leaflet starts with size zero and mis-frames and clips the lines.

## Relações entre entidades

Connections between saints, apparitions, churches, Life of Christ events, prayers and novenas, shown as "🔗 Conexões" on detail pages. Refs use the album id format `tipo:slug` (`santo`, `aparicao`, `igreja`, `cristo`, `oracao`, `novena`, `peregrinacao`).

**Each relation lives in exactly one place:**
- `data/relacoes.json` — editorial relations (undirected edges `{ a, b, rotulo }`). `rotulo` describes the relation, not the edge direction. Array order is display order (never sorted alphabetically). Only add relations that are direct and verifiable.
- `santos.json` → `relacionamentos` — santo↔santo, rendered by `RelacionamentosSanto`. Register each pair on **one** saint only (the other page shows the inverse label automatically, e.g. "Canonizou"); put it on the saint the label reads from (`canonizadoPor` goes on the canonized saint). Only use `contemporaneo` when lifespans overlap. Don't repeat them in `relacoes.json`.
- `oracoes.json` / `novenas.json` → `santoRelacionado` — derived automatically; don't repeat them in `relacoes.json`.
- `data/peregrinacoes/<slug>.json` → stops with `ref` — derived automatically (entity ↔ `peregrinacao:<slug>`); don't repeat them in `relacoes.json`.

Run `npm run validate:relacoes` after editing any of these.

## Adding New Content

### Adding a Saint
Use the `add-santo` skill (`.claude/skills/add-santo/SKILL.md`). It handles research, slug generation, image fetching via `wikimedia-image`, and writing the entry to `data/santos.json`. If working as part of parallel agent orchestration, also read `.claude/rules/agent-santos.md` first.

Manual steps for reference:
1. Add image to `/public/images/santos/` (or use the `wikimedia-image` skill)
2. Add entry to `data/santos.json` with all required fields
3. Ensure `slug` is unique and URL-safe
4. Dynamic route automatically generates `/santos/[slug]` page

### Adding a Church
1. Find Wikimedia Commons image or add to `/public/images/igrejas/`
2. Add entry to `data/igrejas.json` with coordinates for map display
3. Ensure `slug` is unique
4. Church appears in gallery and map automatically

### Adding an Apparition
Use the `add-aparicao` skill (`.claude/skills/add-aparicao/SKILL.md`). It handles research, coordinate lookup, slug generation, image fetching via `wikimedia-image`, and writing the entry to `data/aparicoes.json`. If working as part of parallel agent orchestration, also read `.claude/rules/agent-aparicoes.md` first.

Manual steps for reference:
1. Add entry to `data/aparicoes.json` with location coordinates
2. Include `linkGoogleMaps` for external navigation
3. Location markers automatically appear on `/mapa`

### Image Resources
- Use the `wikimedia-image` skill (`.claude/skills/wikimedia-image/SKILL.md`) when searching for images of new saints, churches, or apparitions
- Wikimedia Commons is the preferred source for historical/religious imagery
- Images are organized by domain: `public/images/santos/`, `public/images/aparicoes/`, `public/images/igrejas/` — never write to the root of `public/images/`

### Adding a Bible Connection
1. Pick the trail (`messias-prometido`, `sacrificio-redencao`, `reino-deus`, `lei-graca`) and append the new connection object to `data/conexoes/conexoes/<trail>.json`. Required fields: `id`, `slug`, `tema`, `trilhaId`, `eventoId`, `antigoTestamento` ({ referencia, texto }), `novoTestamento` (same), `explicacao`.
2. `imagem` per side is optional — the card falls back to a thematic gradient.
3. To add a daily quiz item: append to `data/conexoes/desafios.json` with `versiculoNT`, three `alternativas` (one with `correta: true`), and `explicacao`. Selection rotates daily via date-hash.
4. To add a new trail: append to `data/conexoes/trilhas.json` AND create the matching `data/conexoes/conexoes/<slug>.json` AND import it in `lib/conexoesData.js` (`TODAS_CONEXOES` array).

## SEO

- Every page must use the `<SEO>` component (not raw `<Head>`). `Layout` does **not** take `title`/`description` — props passed to it are silently dropped; `npm test` fails if a page has no `<SEO>`. Pass `title`, `description`, `url`, optional `keywords` and `structuredData` (JSON-LD).
- The home and `/conexoes` ship `WebSite` and `LearningResource` schemas respectively.
- Sitemap is generated dynamically by `pages/sitemap.xml.js` from `data/*.json`. **When adding a new top-level static page, also add it to the `staticPages` array there** (priority + changefreq).