import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { diaLocal } from '../lib/datas'
import {
  PROGRESSO_VAZIO, XP_POR_NIVEL, concluirTrilhas, lerConexao, nivelDe, normalizarProgresso,
  responderDesafio, sequenciaAtual,
} from '../lib/conexoesProgresso'

/**
 * Progresso em Conexões da Bíblia (regras em lib/conexoesProgresso.js).
 *
 * Mesmo padrão do useAlbum/useOracoes: o localStorage é a fonte da verdade, num estado único
 * para todas as telas, e as mutações leem → decidem → gravam de forma síncrona.
 */

const STORAGE_KEY = 'amigos-do-ceu:progresso-conexoes'

let cache = null
const listeners = new Set()

function lerDoStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return normalizarProgresso(raw ? JSON.parse(raw) : null)
  } catch (e) {
    console.error('Conexões: erro ao carregar:', e)
    return normalizarProgresso(null)
  }
}

function getEstado() {
  if (typeof window === 'undefined') return PROGRESSO_VAZIO
  if (!cache) cache = lerDoStorage()
  return cache
}

function setEstado(novo) {
  if (novo === getEstado()) return
  cache = novo
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(novo))
  } catch (e) {
    console.error('Conexões: erro ao salvar:', e)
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

const getServerSnapshot = () => PROGRESSO_VAZIO

/** Registra a resposta do desafio mostrado (`desafio.data` é o dia dele). */
export function registrarDesafio(desafio, escolha) {
  const acertou = desafio.alternativas.some((a) => a.correta && a.id === escolha)
  setEstado(responderDesafio(getEstado(), { dia: desafio.data, hoje: diaLocal(), id: desafio.id, escolha, acertou }))
}

/** @param {{ id: string, nome: string, conexoes: string[] }[]} trilhas referência estável (props ou constante de módulo) */
export function useProgresso(trilhas) {
  const estado = useSyncExternalStore(subscribe, getEstado, getServerSnapshot)
  // `loaded` só vira true após a hidratação: use para evitar mismatch SSR/cliente.
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setEstado(concluirTrilhas(getEstado(), trilhas).estado)
    setLoaded(true)
  }, [trilhas])

  /** Registra a leitura e devolve `{ nova, trilha, xpGanho }`. */
  const registrarLeitura = useCallback(
    (conexaoId) => {
      const { estado: novo, ...resultado } = lerConexao(getEstado(), conexaoId, { hoje: diaLocal(), trilhas })
      setEstado(novo)
      return resultado
    },
    [trilhas]
  )

  return {
    loaded,
    xp: estado.xp,
    ...nivelDe(estado.xp),
    xpProximoNivel: XP_POR_NIVEL,
    streak: loaded ? sequenciaAtual(estado, diaLocal()) : 0,
    conexoesDescobertas: estado.conexoesDescobertas,
    trilhasConcluidas: estado.trilhasConcluidas,
    desafiosRespondidos: estado.desafiosRespondidos,
    registrarLeitura,
  }
}
