import { useEffect, useState, useSyncExternalStore } from 'react'
import { diaLocal } from '../lib/datas'
import {
  NOVENAS_VAZIO, normalizarNovenas, novenaEmProgresso,
  iniciar, marcarDia, desmarcarDia, definirIntencao, concluir, cancelar, refOracaoNovena,
} from '../lib/novenasRegras'
import { registrarOracaoHoje } from './useOracoes'

/**
 * Novenas do usuário (regras em lib/novenasRegras.js).
 *
 * Mesmo padrão do useAlbum/useOracoes: o localStorage é a fonte da verdade, num estado único
 * para todas as telas, e as mutações leem → decidem → gravam de forma síncrona. Assim, uma
 * aba antiga não apaga o que foi rezado em outra.
 */

const STORAGE_KEY = 'amigos-do-ceu-novenas'

let cache = null
const listeners = new Set()

function lerDoStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return normalizarNovenas(raw ? JSON.parse(raw) : null)
  } catch (e) {
    console.error('Novenas: erro ao carregar:', e)
    return normalizarNovenas(null)
  }
}

function getEstado() {
  if (typeof window === 'undefined') return NOVENAS_VAZIO
  if (!cache) cache = lerDoStorage()
  return cache
}

function mudar(fn) {
  const atual = getEstado()
  const novo = fn(atual)
  if (novo === atual) return
  cache = novo
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(novo))
  } catch (e) {
    console.error('Novenas: erro ao salvar:', e)
  }
  listeners.forEach((l) => l())
}

function subscribe(listener) {
  listeners.add(listener)
  const onStorage = (e) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      cache = lerDoStorage()
      listeners.forEach((l) => l())
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const getServerSnapshot = () => NOVENAS_VAZIO
const agora = () => new Date().toISOString()

export const iniciarNovena = (novena, intencao = '', intencaoId = null) =>
  mudar((e) => iniciar(e, novena, { agora: agora(), intencao, intencaoId }))

/** Marca o dia da novena e conta como oração de hoje (sequência de Minha Jornada). */
export function marcarDiaCompleto(slug, dia) {
  mudar((e) => marcarDia(e, slug, dia, { hoje: diaLocal(), agora: agora() }))
  registrarOracaoHoje(refOracaoNovena(slug))
}

export const desmarcarDiaCompleto = (slug, dia) => mudar((e) => desmarcarDia(e, slug, dia))
export const atualizarIntencao = (slug, intencao, intencaoId = null) =>
  mudar((e) => definirIntencao(e, slug, intencao, intencaoId))
export const completarNovena = (slug) => mudar((e) => concluir(e, slug, { agora: agora() }))
export const cancelarNovena = (slug) => mudar((e) => cancelar(e, slug))

export default function useNovena() {
  const novenas = useSyncExternalStore(subscribe, getEstado, getServerSnapshot)
  // `isLoaded` só vira true após a hidratação: use para evitar mismatch SSR/cliente.
  const [isLoaded, setIsLoaded] = useState(false)
  useEffect(() => setIsLoaded(true), [])

  return {
    novenas,
    isLoaded,
    getNovenaEmProgresso: (slug) => novenaEmProgresso(novenas, slug),
    getHistoricoNovena: (slug) => novenas.completadas.filter((n) => n.slug === slug),
  }
}
