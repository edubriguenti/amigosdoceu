import { useEffect, useState, useSyncExternalStore } from 'react'
import { diaLocal } from '../lib/datas'
import { INTENCOES_KEY } from '../lib/jornada'
import {
  INTENCOES_VAZIO, normalizarIntencoes,
  adicionar, editar, alternarRezada, marcarRezadas, alternarAtendida, remover, mesclar,
} from '../lib/intencoesRegras'

/**
 * Caderno de intenções (regras em lib/intencoesRegras.js). Pessoal: fica só neste navegador.
 *
 * Um estado só para todas as telas. Toda mutação relê o localStorage, decide e grava de
 * forma síncrona: duas abas abertas não apagam o que foi anotado na outra.
 */

/** Conteúdo que não pôde ser lido fica guardado aqui antes da primeira gravação por cima. */
const ILEGIVEL_KEY = `${INTENCOES_KEY}:ilegivel`

let cache = INTENCOES_VAZIO
let lido // texto do localStorage que deu origem ao cache
let ilegivel = false

function getEstado() {
  if (typeof window === 'undefined') return INTENCOES_VAZIO
  try {
    const bruto = localStorage.getItem(INTENCOES_KEY)
    if (bruto !== lido) {
      lido = bruto
      ilegivel = false
      let dados = null
      try {
        dados = bruto ? JSON.parse(bruto) : []
      } catch {
        // dados segue null: conteúdo ilegível
      }
      ilegivel = !Array.isArray(dados)
      cache = normalizarIntencoes(dados)
    }
  } catch {
    // localStorage bloqueado: vale o que está em memória.
  }
  return cache
}

const listeners = new Set()

/** Devolve false quando o navegador recusou a gravação (a mudança vale só até sair da página). */
function mutar(fn) {
  const atual = getEstado()
  const novo = fn(atual)
  if (novo === atual) return true
  let ok = true
  try {
    if (ilegivel) localStorage.setItem(ILEGIVEL_KEY, lido)
    const texto = JSON.stringify(novo)
    localStorage.setItem(INTENCOES_KEY, texto)
    lido = texto
    ilegivel = false
  } catch (e) {
    ok = false
    console.error('Intenções: erro ao salvar:', e)
  }
  cache = novo
  listeners.forEach((l) => l())
  return ok
}

function subscribe(listener) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

const getServerSnapshot = () => INTENCOES_VAZIO
const novoId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

export const adicionarIntencao = (dados) => mutar((l) => adicionar(l, { ...dados, id: novoId() }, new Date().toISOString()))
export const editarIntencao = (id, dados) => mutar((l) => editar(l, id, dados))
export const alternarRezei = (id) => mutar((l) => alternarRezada(l, id, diaLocal()))
/** Registra a oração de hoje por estas intenções (idempotente no dia). */
export const registrarRezadas = (ids) => mutar((l) => marcarRezadas(l, ids, diaLocal()))
export const alternarGraca = (id) => mutar((l) => alternarAtendida(l, id))
export const removerIntencao = (id) => mutar((l) => remover(l, id))
export const devolverIntencao = (intencao) => mutar((l) => mesclar(l, [intencao]))
export const restaurarIntencoes = (copia) => mutar((l) => mesclar(l, copia))

export default function useIntencoes() {
  const intencoes = useSyncExternalStore(subscribe, getEstado, getServerSnapshot)
  // `loaded` só vira true após a hidratação: use para evitar mismatch SSR/cliente.
  const [loaded, setLoaded] = useState(false)
  useEffect(() => setLoaded(true), [])
  return { intencoes, loaded }
}
