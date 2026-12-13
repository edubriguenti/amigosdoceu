/**
 * Tempo litúrgico e celebrações móveis: lógica pura, sem React nem JSON (pode ir ao cliente).
 *
 * O calendário de `data/calendario-liturgico.json` só tem datas fixas. Este módulo calcula o que
 * muda a cada ano a partir da Páscoa (cômputo gregoriano) e do 1º Domingo do Advento:
 * - `tempoLiturgico(iso)` → em que tempo o dia cai (Advento, Natal, Quaresma, Tríduo, Páscoa,
 *   Tempo Comum), a semana, o rótulo do dia ("3º Domingo do Advento") e a cor do tempo;
 * - `celebracaoMovel(iso)` → a celebração móvel do dia (Cinzas, Ramos, Páscoa, Pentecostes…).
 *
 * Regras adotadas (calendário romano geral, com as transferências da CNBB que mudam a data no Brasil):
 * - Ascensão no 7º Domingo da Páscoa (Páscoa + 42), como no Brasil; Corpus Christi na quinta-feira.
 * - Batismo do Senhor no domingo depois de 6 de janeiro (a Epifania fica em 06/01 no calendário fixo).
 * - Sagrada Família no domingo dentro da oitava do Natal, ou em 30/12 se não houver domingo.
 * - Não há transferência de solenidades que coincidem (ex.: Anunciação na Semana Santa).
 *
 * Datas são strings `YYYY-MM-DD`; a aritmética usa dias UTC, imune a horário de verão.
 */

const DIA_MS = 86400000

function paraDias(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / DIA_MS)
}

function deDias(n) {
  const d = new Date(n * DIA_MS)
  const pad = (v) => String(v).padStart(2, '0')
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

/** 0 = domingo … 6 = sábado. */
function diaDaSemana(n) {
  return (((n + 4) % 7) + 7) % 7 // 1970-01-01 foi uma quinta-feira
}

function isoValido(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  return deDias(paraDias(iso)) === iso
}

/** Domingo de Páscoa do ano (cômputo gregoriano, algoritmo de Meeus/Jones/Butcher). */
export function domingoDePascoa(ano) {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dia = ((h + l - 7 * m + 114) % 31) + 1
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

/** 1º Domingo do Advento do ano civil: o quarto domingo antes do Natal (27/11 a 03/12). */
export function primeiroDomingoDoAdvento(ano) {
  const natal = paraDias(`${ano}-12-25`)
  const domingoAntes = natal - (diaDaSemana(natal) || 7)
  return deDias(domingoAntes - 21)
}

/** Batismo do Senhor: o domingo depois de 6 de janeiro. */
function batismoDoSenhor(ano) {
  const epifania = paraDias(`${ano}-01-06`)
  return epifania + (7 - diaDaSemana(epifania))
}

/** Datas-âncora do ano civil, em dias. */
function ancoras(ano) {
  const pascoa = paraDias(domingoDePascoa(ano))
  const advento = paraDias(primeiroDomingoDoAdvento(ano))
  return {
    batismo: batismoDoSenhor(ano),
    cinzas: pascoa - 46,
    ramos: pascoa - 7,
    pascoa,
    pentecostes: pascoa + 49,
    cristoRei: advento - 7,
    advento,
  }
}

export const TEMPOS = {
  advento: {
    nome: 'Tempo do Advento',
    cor: 'roxo',
    descricao: 'Quatro semanas de espera vigilante e alegre pela vinda do Senhor: no Natal e no fim dos tempos.',
  },
  natal: {
    nome: 'Tempo do Natal',
    cor: 'branco',
    descricao: 'A Igreja celebra o Verbo que se fez carne, do Natal ao Batismo do Senhor.',
  },
  comum: {
    nome: 'Tempo Comum',
    cor: 'verde',
    descricao: 'O mistério de Cristo vivido no dia a dia: seus ensinamentos e milagres, semana após semana.',
  },
  quaresma: {
    nome: 'Tempo da Quaresma',
    cor: 'roxo',
    descricao: 'Quarenta dias de oração, jejum e caridade, preparando o coração para a Páscoa.',
  },
  triduo: {
    nome: 'Tríduo Pascal',
    cor: 'vermelho',
    descricao: 'O centro do ano litúrgico: a Ceia do Senhor, a Paixão e a Vigília da Ressurreição.',
  },
  pascoa: {
    nome: 'Tempo Pascal',
    cor: 'branco',
    descricao: 'Cinquenta dias de alegria pela Ressurreição, da Páscoa a Pentecostes.',
  },
}

const ORDINAL_M = (n) => `${n}º`
const ORDINAL_F = (n) => `${n}ª`
const SEMANA = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

function tempo(id, extras) {
  const t = TEMPOS[id]
  return { id, nome: t.nome, cor: t.cor, descricao: t.descricao, semana: null, domingo: false, apelido: null, falta: null, ...extras }
}

/**
 * Em que tempo litúrgico cai o dia `iso`. `null` para datas inválidas.
 * Retorna `{ id, nome, cor, descricao, semana, domingo, rotulo, apelido, falta }`:
 * `cor` é a do dia (rosa no Gaudete e no Laetare); `falta` = `{ nome, dias }` até o Natal
 * (Advento) ou até a Páscoa (Quaresma e Semana Santa).
 */
export function tempoLiturgico(iso) {
  if (!isoValido(iso)) return null
  const n = paraDias(iso)
  const ano = Number(iso.slice(0, 4))
  const a = ancoras(ano)
  const dow = diaDaSemana(n)
  const domingo = dow === 0
  const domingoDaSemana = n - dow

  if (n >= a.advento && n < paraDias(`${ano}-12-25`)) {
    const semana = Math.floor((n - a.advento) / 7) + 1
    const gaudete = domingo && semana === 3
    return tempo('advento', {
      semana,
      domingo,
      cor: gaudete ? 'rosa' : 'roxo',
      apelido: gaudete ? 'Gaudete' : null,
      rotulo: domingo ? `${ORDINAL_M(semana)} Domingo do Advento` : `${SEMANA[dow]} da ${ORDINAL_F(semana)} semana do Advento`,
      falta: { nome: 'Natal', dias: paraDias(`${ano}-12-25`) - n },
    })
  }
  if (n >= paraDias(`${ano}-12-25`) || n <= a.batismo) {
    const natal = n >= paraDias(`${ano}-12-25`)
    const oitava = natal && n - paraDias(`${ano}-12-25`) <= 7
    let rotulo = 'Tempo do Natal'
    if (iso.endsWith('-12-25')) rotulo = 'Natal do Senhor'
    else if (oitava) rotulo = 'Oitava do Natal'
    else if (n === a.batismo) rotulo = 'Batismo do Senhor'
    else if (domingo) rotulo = 'Domingo do Tempo do Natal'
    return tempo('natal', { domingo, rotulo })
  }
  if (n < a.cinzas) {
    const semana = 1 + Math.floor((domingoDaSemana - a.batismo) / 7)
    return tempo('comum', {
      semana,
      domingo,
      rotulo: domingo ? `${ORDINAL_M(semana)} Domingo do Tempo Comum` : `${SEMANA[dow]} da ${ORDINAL_F(semana)} semana do Tempo Comum`,
    })
  }
  if (n < a.pascoa - 3) {
    const falta = { nome: 'Páscoa', dias: a.pascoa - n }
    if (n < a.cinzas + 4) {
      const rotulo = n === a.cinzas ? 'Quarta-feira de Cinzas' : `${SEMANA[dow]} depois das Cinzas`
      return tempo('quaresma', { semana: 0, rotulo, falta })
    }
    const semana = 1 + Math.floor((domingoDaSemana - (a.cinzas + 4)) / 7)
    if (semana === 6) {
      return tempo('quaresma', {
        semana,
        domingo,
        cor: domingo ? 'vermelho' : 'roxo',
        apelido: domingo ? 'Domingo de Ramos' : null,
        rotulo: domingo ? 'Domingo de Ramos e da Paixão do Senhor' : `${SEMANA[dow]} da Semana Santa`,
        falta,
      })
    }
    const laetare = domingo && semana === 4
    return tempo('quaresma', {
      semana,
      domingo,
      cor: laetare ? 'rosa' : 'roxo',
      apelido: laetare ? 'Laetare' : null,
      rotulo: domingo ? `${ORDINAL_M(semana)} Domingo da Quaresma` : `${SEMANA[dow]} da ${ORDINAL_F(semana)} semana da Quaresma`,
      falta,
    })
  }
  if (n < a.pascoa) {
    const rotulos = ['Quinta-feira Santa', 'Sexta-feira da Paixão', 'Sábado Santo']
    const idx = n - (a.pascoa - 3)
    return tempo('triduo', {
      rotulo: rotulos[idx],
      cor: idx === 0 ? 'branco' : idx === 1 ? 'vermelho' : 'roxo',
      falta: { nome: 'Páscoa', dias: a.pascoa - n },
    })
  }
  if (n <= a.pentecostes) {
    const semana = 1 + Math.floor((domingoDaSemana - a.pascoa) / 7)
    let rotulo = domingo ? `${ORDINAL_M(semana)} Domingo da Páscoa` : `${SEMANA[dow]} da ${ORDINAL_F(semana)} semana da Páscoa`
    if (n === a.pascoa) rotulo = 'Domingo da Ressurreição'
    else if (n < a.pascoa + 7) rotulo = `${SEMANA[dow]} da Oitava da Páscoa`
    else if (n === a.pentecostes) rotulo = 'Domingo de Pentecostes'
    return tempo('pascoa', {
      semana,
      domingo,
      cor: n === a.pentecostes ? 'vermelho' : 'branco',
      apelido: n === a.pascoa + 7 ? 'Divina Misericórdia' : null,
      rotulo,
    })
  }
  // Tempo Comum depois de Pentecostes: a numeração é contada de trás para frente (Cristo Rei = 34º).
  const semana = 34 - Math.floor((a.cristoRei - domingoDaSemana) / 7)
  return tempo('comum', {
    semana,
    domingo,
    rotulo: domingo ? `${ORDINAL_M(semana)} Domingo do Tempo Comum` : `${SEMANA[dow]} da ${ORDINAL_F(semana)} semana do Tempo Comum`,
  })
}

/**
 * Celebrações móveis. `grau` segue (simplificada) a Tabela de Precedência: 1 = Tríduo e Páscoa,
 * 2 = solenidades e dias privilegiados, 3 = festas do Senhor, 5 = memórias.
 * `cristo` liga ao evento de `data/vida-cristo.json`, como no calendário fixo.
 */
export const CELEBRACOES_MOVEIS = [
  { id: 'sagrada-familia', nome: 'Sagrada Família de Jesus, Maria e José', tipo: 'Festa', cor: 'branco', grau: 3, cristo: ['retorno-egito'], palavras: 'nazaré família',
    descricao: 'Domingo depois do Natal: a família de Nazaré como modelo de amor, fé e trabalho.' },
  { id: 'batismo-do-senhor', nome: 'Batismo do Senhor', tipo: 'Festa', cor: 'branco', grau: 3, cristo: ['batismo-jordao'], palavras: 'jordão joão batista',
    descricao: 'Jesus é batizado por João no Jordão; o Pai o proclama Filho amado. Encerra o Tempo do Natal.' },
  { id: 'cinzas', nome: 'Quarta-feira de Cinzas', tipo: 'Solenidade', cor: 'roxo', grau: 2, cristo: ['tentacao-deserto'], palavras: 'quaresma jejum penitência',
    descricao: 'Início da Quaresma. "Lembra-te de que és pó": dia de jejum e abstinência.' },
  { id: 'ramos', nome: 'Domingo de Ramos e da Paixão do Senhor', tipo: 'Solenidade', cor: 'vermelho', grau: 2, cristo: ['entrada-jerusalem'], palavras: 'semana santa hosana jerusalém',
    descricao: 'Jesus entra em Jerusalém aclamado com ramos; começa a Semana Santa.' },
  { id: 'quinta-feira-santa', nome: 'Quinta-feira Santa (Ceia do Senhor)', tipo: 'Solenidade', cor: 'branco', grau: 1, cristo: ['ultima-ceia'], palavras: 'tríduo pascal lava-pés eucaristia instituição',
    descricao: 'Instituição da Eucaristia e do sacerdócio; o lava-pés. À noite começa o Tríduo Pascal.' },
  { id: 'sexta-feira-santa', nome: 'Sexta-feira da Paixão', tipo: 'Solenidade', cor: 'vermelho', grau: 1, cristo: ['crucificacao'], palavras: 'tríduo pascal paixão via-sacra cruz jejum',
    descricao: 'A Paixão e Morte do Senhor. Dia de jejum e abstinência; adoração da Cruz.' },
  { id: 'sabado-santo', nome: 'Sábado Santo', tipo: 'Solenidade', cor: 'roxo', grau: 1, cristo: ['sepultamento'], palavras: 'tríduo pascal vigília pascal sepulcro',
    descricao: 'A Igreja aguarda junto ao sepulcro. À noite, a Vigília Pascal, mãe de todas as vigílias.' },
  { id: 'pascoa', nome: 'Domingo de Páscoa da Ressurreição do Senhor', tipo: 'Solenidade', cor: 'branco', grau: 1, cristo: ['ressurreicao'], palavras: 'páscoa ressurreição aleluia',
    descricao: 'Cristo ressuscitou! A maior solenidade do ano, celebrada por cinquenta dias.' },
  { id: 'divina-misericordia', nome: 'Domingo da Divina Misericórdia', tipo: 'Festa', cor: 'branco', grau: 3, cristo: ['aparicoes'], palavras: 'misericórdia santa faustina tomé',
    descricao: '2º Domingo da Páscoa: Jesus ressuscitado aparece a Tomé e oferece sua paz e misericórdia.' },
  { id: 'ascensao', nome: 'Ascensão do Senhor', tipo: 'Solenidade', cor: 'branco', grau: 2, cristo: ['ascensao'], palavras: 'ascensão céu',
    descricao: 'Jesus sobe aos céus e envia os discípulos a todas as nações. No Brasil, celebrada no domingo.' },
  { id: 'pentecostes', nome: 'Pentecostes', tipo: 'Solenidade', cor: 'vermelho', grau: 2, cristo: ['pentecostes'], palavras: 'espírito santo línguas de fogo',
    descricao: 'O Espírito Santo desce sobre Maria e os Apóstolos: nasce a Igreja. Encerra o Tempo Pascal.' },
  { id: 'maria-mae-da-igreja', nome: 'Bem-aventurada Virgem Maria, Mãe da Igreja', tipo: 'Memória', cor: 'branco', grau: 5, palavras: 'nossa senhora',
    descricao: 'Segunda-feira depois de Pentecostes: Maria, presente no Cenáculo, é Mãe de toda a Igreja.' },
  { id: 'santissima-trindade', nome: 'Santíssima Trindade', tipo: 'Solenidade', cor: 'branco', grau: 2, palavras: 'trindade pai filho espírito santo',
    descricao: 'Domingo depois de Pentecostes: um só Deus em três Pessoas, Pai, Filho e Espírito Santo.' },
  { id: 'corpus-christi', nome: 'Santíssimo Corpo e Sangue de Cristo (Corpus Christi)', tipo: 'Solenidade', cor: 'branco', grau: 2, cristo: ['ultima-ceia'], palavras: 'eucaristia procissão tapetes',
    descricao: 'A presença real de Jesus na Eucaristia, com procissão pelas ruas. No Brasil, na quinta-feira.' },
  { id: 'sagrado-coracao', nome: 'Sagrado Coração de Jesus', tipo: 'Solenidade', cor: 'branco', grau: 2, palavras: 'coração de jesus amor',
    descricao: 'Sexta-feira depois de Corpus Christi: o amor de Jesus, simbolizado em seu Coração aberto.' },
  { id: 'imaculado-coracao', nome: 'Imaculado Coração de Maria', tipo: 'Memória', cor: 'branco', grau: 5, palavras: 'nossa senhora coração de maria fátima',
    descricao: 'Sábado depois do Sagrado Coração: o coração de Maria, que guardava tudo e meditava.' },
  { id: 'cristo-rei', nome: 'Nosso Senhor Jesus Cristo, Rei do Universo', tipo: 'Solenidade', cor: 'branco', grau: 2, palavras: 'cristo rei reino',
    descricao: 'Último domingo do ano litúrgico: Cristo é Rei de toda a criação.' },
]

const POR_ID = Object.fromEntries(CELEBRACOES_MOVEIS.map((c) => [c.id, c]))

/** `{ iso: id }` das celebrações móveis do ano civil `ano`. */
export function datasMoveis(ano) {
  const a = ancoras(ano)
  // Sagrada Família: domingo entre 26 e 31/12; se o Natal cai num domingo, 30/12.
  const natal = paraDias(`${ano}-12-25`)
  const sagradaFamilia = diaDaSemana(natal) === 0 ? natal + 5 : natal + (7 - diaDaSemana(natal))
  const datas = {
    'sagrada-familia': sagradaFamilia,
    'batismo-do-senhor': a.batismo,
    cinzas: a.cinzas,
    ramos: a.ramos,
    'quinta-feira-santa': a.pascoa - 3,
    'sexta-feira-santa': a.pascoa - 2,
    'sabado-santo': a.pascoa - 1,
    pascoa: a.pascoa,
    'divina-misericordia': a.pascoa + 7,
    ascensao: a.pascoa + 42,
    pentecostes: a.pentecostes,
    'maria-mae-da-igreja': a.pentecostes + 1,
    'santissima-trindade': a.pentecostes + 7,
    'corpus-christi': a.pentecostes + 11,
    'sagrado-coracao': a.pentecostes + 19,
    'imaculado-coracao': a.pentecostes + 20,
    'cristo-rei': a.cristoRei,
  }
  const porData = {}
  for (const [id, n] of Object.entries(datas)) porData[deDias(n)] = id
  return porData
}

function semCampos(c) {
  const { palavras, ...resto } = c
  return resto
}

/** Celebração móvel do dia (`{ id, nome, tipo, cor, grau, descricao, cristo? }`) ou `null`. */
export function celebracaoMovel(iso) {
  if (!isoValido(iso)) return null
  const id = datasMoveis(Number(iso.slice(0, 4)))[iso]
  return id ? semCampos(POR_ID[id]) : null
}

/** Data (`YYYY-MM-DD`) da próxima ocorrência da celebração móvel `id` a partir de `hojeIso` (inclusive). */
export function proximaDataMovel(id, hojeIso) {
  if (!POR_ID[id] || !isoValido(hojeIso)) return null
  const ano = Number(hojeIso.slice(0, 4))
  for (let y = ano; y <= ano + 1; y++) {
    const entrada = Object.entries(datasMoveis(y)).find(([, v]) => v === id)
    if (entrada && entrada[0] >= hojeIso) return entrada[0]
  }
  return null
}

/** Grau (simplificado) de uma celebração fixa do calendário, pelo tipo. Menor = precede. */
export function grauDoTipo(tipo) {
  if (tipo === 'Solenidade' || tipo === 'Comemoração') return 2
  if (tipo === 'Festa') return 4
  return 5
}

/**
 * Qual celebração vale no dia: a móvel prevalece quando tem grau menor que a fixa
 * (ex.: Pentecostes sobre uma memória; Sexta-feira Santa sobre qualquer coisa).
 * Em empate ou grau maior, a fixa fica, com seus santos e links.
 */
export function prevalece(fixa, movel) {
  if (!movel) return fixa || null
  if (!fixa) return movel
  return movel.grau < grauDoTipo(fixa.tipo) ? movel : fixa
}

/** Hex das cores litúrgicas (mesmo mapa de lib/calendarUtils.js, sem importar JSON). */
export const CORES_HEX = {
  branco: '#FFFFFF',
  vermelho: '#DC2626',
  verde: '#16A34A',
  roxo: '#9333EA',
  rosa: '#EC4899',
}

/** Itens de busca: celebrações móveis e tempos (sem data fixa; o link é resolvido no cliente). */
export function itensMoveisParaBusca() {
  return CELEBRACOES_MOVEIS.map((c) => ({ id: c.id, nome: c.nome, tipo: c.tipo, descricao: c.descricao, palavras: c.palavras || '' }))
}

/** Início (`YYYY-MM-DD`) de cada tempo no ano civil, exceto o Tempo Comum (começa duas vezes). */
function iniciosDosTempos(ano) {
  const a = ancoras(ano)
  return { advento: a.advento, natal: paraDias(`${ano}-12-25`), quaresma: a.cinzas, triduo: a.pascoa - 3, pascoa: a.pascoa }
}

/**
 * Dia a abrir para um tempo litúrgico: hoje, se já estamos nele; senão, o próximo início.
 * Usado pela busca ("advento", "quaresma"). `null` para o Tempo Comum ou id desconhecido.
 */
export function proximoInicioDoTempo(id, hojeIso) {
  if (!isoValido(hojeIso)) return null
  if (tempoLiturgico(hojeIso)?.id === id) return hojeIso
  const ano = Number(hojeIso.slice(0, 4))
  for (let y = ano; y <= ano + 1; y++) {
    const n = iniciosDosTempos(y)[id]
    if (n == null) return null
    if (deDias(n) >= hojeIso) return deDias(n)
  }
  return null
}

/** Tempos que a busca encontra, com palavras que as pessoas usam para eles. */
export const TEMPOS_BUSCA = [
  { id: 'advento', palavras: 'advento coroa do advento preparação para o natal gaudete' },
  { id: 'natal', palavras: 'natal oitava do natal' },
  { id: 'quaresma', palavras: 'quaresma jejum penitência laetare campanha da fraternidade' },
  { id: 'triduo', palavras: 'tríduo pascal paixão' },
  { id: 'pascoa', palavras: 'tempo pascal páscoa cinquenta dias' },
].map((t) => ({ ...t, nome: TEMPOS[t.id].nome, descricao: TEMPOS[t.id].descricao }))
