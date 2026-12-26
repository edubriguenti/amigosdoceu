import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import {
  alternarFavorito,
  alternarNaLista,
  contarFavoritos,
  criarLista,
  editarLista,
  ESTADO_VAZIO,
  mesclar,
  normalizarEstado,
  temFavorito,
} from '../lib/favoritosRegras'

/**
 * Favoritos (santos, igrejas, aparições, orações, conexões) e listas pessoais.
 *
 * O estado é UM só para a página inteira: uma galeria tem dezenas de botões de favoritar, e
 * se cada um guardasse a própria cópia, o segundo clique apagaria o primeiro. Toda mutação
 * relê o localStorage, decide e grava de forma síncrona (também vale entre abas).
 */

const FAVORITOS_KEY = 'amigosdoceu_favoritos'
const LISTAS_KEY = 'amigosdoceu_listas'

let cache = ESTADO_VAZIO
let lido = null // textos do localStorage que deram origem ao cache
const listeners = new Set()

function lerJson(bruto) {
  try {
    return bruto ? JSON.parse(bruto) : null
  } catch {
    return null
  }
}

function getEstado() {
  if (typeof window === 'undefined') return ESTADO_VAZIO
  try {
    const f = localStorage.getItem(FAVORITOS_KEY)
    const l = localStorage.getItem(LISTAS_KEY)
    if (!lido || lido.f !== f || lido.l !== l) {
      lido = { f, l }
      cache = normalizarEstado({ favoritos: lerJson(f), listas: lerJson(l) })
    }
  } catch {
    // localStorage bloqueado: vale o que está em memória.
  }
  return cache
}

/** Devolve false quando o navegador recusou a gravação (a mudança vale só até sair da página). */
function mutar(fn) {
  const atual = getEstado()
  const novo = fn(atual)
  if (novo === atual) return true
  cache = novo
  let ok = true
  try {
    localStorage.setItem(FAVORITOS_KEY, JSON.stringify(novo.favoritos))
    localStorage.setItem(LISTAS_KEY, JSON.stringify(novo.listas))
  } catch (e) {
    ok = false
    console.error('Favoritos: erro ao salvar:', e)
  }
  try {
    lido = { f: localStorage.getItem(FAVORITOS_KEY), l: localStorage.getItem(LISTAS_KEY) }
  } catch {
    // idem getEstado
  }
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

const getServerSnapshot = () => ESTADO_VAZIO
const agora = () => new Date().toISOString()

const toggleFavorito = (tipo, item) => mutar((e) => alternarFavorito(e, tipo, item, agora()))
const limparFavoritos = () => mutar((e) => ({ ...e, favoritos: ESTADO_VAZIO.favoritos }))
const createLista = (nome, descricao) => {
  const id = Date.now().toString()
  mutar((e) => criarLista(e, { id, nome, descricao }, agora()))
  return id
}
const updateLista = (id, dados) => mutar((e) => editarLista(e, id, dados))
const deleteLista = (id) => mutar((e) => ({ ...e, listas: e.listas.filter((l) => l.id !== id) }))
const toggleNaLista = (id, tipo, item) => mutar((e) => alternarNaLista(e, id, tipo, item, agora()))
/** Traz de volta o que `anterior` tinha e já não existe, sem perder o que mudou depois. */
const desfazer = (anterior) => mutar((e) => mesclar(anterior, e))
const restaurarCopia = (copia) => mutar((e) => mesclar(e, copia))

export function useFavoritos() {
  const estado = useSyncExternalStore(subscribe, getEstado, getServerSnapshot)
  // `loaded` só vira true após a hidratação: use para evitar mismatch SSR/cliente.
  const [loaded, setLoaded] = useState(false)
  useEffect(() => setLoaded(true), [])

  const isFavorito = useCallback((tipo, slug) => temFavorito(estado, tipo, slug), [estado])
  const getTotalCount = useCallback(() => contarFavoritos(estado.favoritos), [estado])

  return {
    estado,
    favoritos: estado.favoritos,
    listas: estado.listas,
    loaded,
    isFavorito,
    getTotalCount,
    toggleFavorito,
    limparFavoritos,
    createLista,
    updateLista,
    deleteLista,
    toggleNaLista,
    desfazer,
    restaurarCopia,
  }
}
