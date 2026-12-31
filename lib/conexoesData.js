import { diaLocal } from './datas'
import { escolherDesafio } from './conexoesProgresso'
import eventos from '../data/conexoes/eventos.json'
import trilhas from '../data/conexoes/trilhas.json'
import desafios from '../data/conexoes/desafios.json'
import messiasPrometido from '../data/conexoes/conexoes/messias-prometido.json'
import sacrificioRedencao from '../data/conexoes/conexoes/sacrificio-redencao.json'
import reinoDeus from '../data/conexoes/conexoes/reino-deus.json'
import leiGraca from '../data/conexoes/conexoes/lei-graca.json'
import mariaEscrituras from '../data/conexoes/conexoes/maria-escrituras.json'
import eucaristiaSacramentos from '../data/conexoes/conexoes/eucaristia-sacramentos.json'

const TODAS_CONEXOES = [
  ...messiasPrometido,
  ...sacrificioRedencao,
  ...reinoDeus,
  ...leiGraca,
  ...mariaEscrituras,
  ...eucaristiaSacramentos,
]

export function getTrilhaById(id) {
  return trilhas.find((t) => t.id === id) || null
}

export function getEventos() {
  return eventos
}

export function getTrilhas() {
  return trilhas
}

export function getAllConexoes() {
  return TODAS_CONEXOES
}

export function getConexaoBySlug(slug) {
  return TODAS_CONEXOES.find((c) => c.slug === slug) || null
}

export function getConexoesByEvento(eventoId) {
  if (!eventoId) return TODAS_CONEXOES
  return TODAS_CONEXOES.filter((c) => c.eventoId === eventoId)
}

export function getConexoesByTrilha(trilhaId) {
  return TODAS_CONEXOES.filter((c) => c.trilhaId === trilhaId)
}

/** `[{ id, nome, conexoes: [id] }]`: o que as regras de lib/conexoesProgresso.js precisam saber. */
export function mapaDeTrilhas() {
  return trilhas.map((t) => ({ id: t.id, nome: t.nome, conexoes: getConexoesByTrilha(t.id).map((c) => c.id) }))
}

/** Desafio de um dia civil (`YYYY-MM-DD`); sem argumento, o de hoje para o usuário. */
export function getDesafioDoDia(iso = diaLocal()) {
  return escolherDesafio(desafios, iso)
}

export function getAllDesafios() {
  return desafios
}
