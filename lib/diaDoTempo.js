/**
 * O que mostrar num dia sem celebração própria: o tempo litúrgico em que ele cai, a antífona do Ó
 * (17 a 23/12) e a oração tradicional daquele tempo. Lógica pura, sem React nem JSON.
 *
 * As antífonas trazem o incipit latino e uma tradução própria do texto tradicional.
 */
import { tempoLiturgico } from './tempoLiturgico.js'

const ANTIFONAS_DO_O = {
  17: { titulo: 'Ó Sabedoria', latim: 'O Sapientia', referencia: 'Eclo 24,5; Sb 8,1',
    texto: 'Ó Sabedoria, que saíste da boca do Altíssimo, estendendo-te de um extremo ao outro e dispondo todas as coisas com força e suavidade: vem ensinar-nos o caminho da prudência.' },
  18: { titulo: 'Ó Adonai', latim: 'O Adonai', referencia: 'Ex 3,2; 6,6',
    texto: 'Ó Adonai, guia da casa de Israel, que apareceste a Moisés na chama da sarça ardente e lhe deste a Lei no Sinai: vem resgatar-nos com o teu braço estendido.' },
  19: { titulo: 'Ó Raiz de Jessé', latim: 'O Radix Iesse', referencia: 'Is 11,10',
    texto: 'Ó Raiz de Jessé, erguida como sinal para os povos, diante de quem os reis se calarão e a quem as nações suplicarão: vem libertar-nos, não tardes mais.' },
  20: { titulo: 'Ó Chave de Davi', latim: 'O Clavis David', referencia: 'Is 22,22',
    texto: 'Ó Chave de Davi e cetro da casa de Israel, que abres e ninguém fecha, fechas e ninguém abre: vem tirar do cárcere o cativo sentado nas trevas e na sombra da morte.' },
  21: { titulo: 'Ó Sol nascente', latim: 'O Oriens', referencia: 'Lc 1,78-79; Ml 3,20',
    texto: 'Ó Sol nascente, esplendor da luz eterna e sol de justiça: vem iluminar os que estão sentados nas trevas e na sombra da morte.' },
  22: { titulo: 'Ó Rei das nações', latim: 'O Rex Gentium', referencia: 'Is 28,16; Ef 2,14',
    texto: 'Ó Rei das nações e desejado por elas, pedra angular que unes os dois povos: vem salvar o ser humano que formaste do barro.' },
  23: { titulo: 'Ó Emanuel', latim: 'O Emmanuel', referencia: 'Is 7,14; 33,22',
    texto: 'Ó Emanuel, nosso rei e legislador, esperança das nações e seu Salvador: vem salvar-nos, Senhor nosso Deus.' },
}

/** Antífona do Ó do dia (`{ titulo, latim, referencia, texto }`) ou `null` fora de 17–23/12. */
export function antifonaDoO(iso) {
  if (!tempoLiturgico(iso) || iso.slice(5, 7) !== '12') return null
  return ANTIFONAS_DO_O[Number(iso.slice(8))] || null
}

/** Oração tradicional de cada tempo (slugs de data/oracoes.json). O Tempo Comum não tem uma própria. */
export const ORACAO_DO_TEMPO = {
  advento: 'angelus',
  natal: 'angelus',
  quaresma: 'oracao-diante-do-crucifixo',
  triduo: 'oracao-diante-do-crucifixo',
  pascoa: 'regina-caeli',
}

export function oracaoDoTempo(iso) {
  return ORACAO_DO_TEMPO[tempoLiturgico(iso)?.id] || null
}

/** `{ titulo, texto }` para apresentar um dia sem celebração própria; `null` para datas inválidas. */
export function diaDoTempo(iso) {
  const t = tempoLiturgico(iso)
  if (!t) return null
  if (antifonaDoO(iso)) {
    return { titulo: 'A caminho do Natal', texto: 'Nos últimos dias do Advento, a Igreja chama o Senhor com as antífonas do Ó, uma para cada dia.' }
  }
  if (t.id === 'advento') {
    return { titulo: 'Dia de espera', texto: 'O Advento prepara o coração para a vinda do Senhor. Reserve um momento de silêncio e de oração.' }
  }
  if (t.id === 'natal') {
    return t.rotulo === 'Oitava do Natal'
      ? { titulo: 'Na Oitava do Natal', texto: 'Durante oito dias a Igreja celebra o Natal como um único grande dia. O Verbo se fez carne e habitou entre nós.' }
      : { titulo: 'Tempo de Natal', texto: 'A alegria do Natal continua até a festa do Batismo do Senhor.' }
  }
  if (t.id === 'quaresma') {
    return { titulo: 'Caminho para a Páscoa', texto: 'Oração, jejum e caridade: escolha hoje um gesto concreto para viver a Quaresma.' }
  }
  if (t.id === 'triduo') return { titulo: t.rotulo, texto: t.descricao }
  if (t.id === 'pascoa') {
    return { titulo: 'Alegria pascal', texto: 'O Senhor ressuscitou. A festa da Páscoa se prolonga por cinquenta dias, até Pentecostes.' }
  }
  return t.domingo
    ? { titulo: 'Dia do Senhor', texto: 'Cada domingo é uma pequena Páscoa: participe da Santa Missa e descanse no Senhor.' }
    : { titulo: 'Um dia do Tempo Comum', texto: 'Nenhum santo no calendário hoje. É um bom dia para viver o Evangelho nas coisas simples e conhecer um santo novo.' }
}
