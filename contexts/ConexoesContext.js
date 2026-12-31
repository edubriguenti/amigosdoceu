import { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { useRouter } from 'next/router'
import { useProgresso } from '../hooks/useProgresso'
import { useTTS } from '../hooks/useTTS'
import { getAllConexoes, getConexaoBySlug, getConexoesByEvento, mapaDeTrilhas } from '../lib/conexoesData'
import { proximaALer } from '../lib/conexoesProgresso'

const ConexoesContext = createContext(null)
const TRILHAS = mapaDeTrilhas()

export function ConexoesProvider({ children }) {
  const router = useRouter()
  const progresso = useProgresso(TRILHAS)
  const tts = useTTS()

  const todasConexoes = useMemo(() => getAllConexoes(), [])

  const [eventoAtivo, setEventoAtivoState] = useState(null)
  const [conexaoAtiva, setConexaoAtivaState] = useState(todasConexoes[0])
  const [descobertaRecente, setDescobertaRecente] = useState(null)

  const conexoesFiltradas = useMemo(
    () => (eventoAtivo ? getConexoesByEvento(eventoAtivo) : todasConexoes),
    [eventoAtivo, todasConexoes]
  )

  // Último ?ref= escrito por setConexaoAtiva. O efeito de deep-link o ignora: sem isso, o
  // primeiro "Próxima" restringia a lista ao evento da conexão (28 → 13 sem aviso).
  const slugEscritoRef = useRef(null)

  // Deep-link: ?ref=<slug>
  useEffect(() => {
    if (!router.isReady) return
    const ref = router.query.ref
    if (typeof ref === 'string' && ref !== slugEscritoRef.current) {
      const c = getConexaoBySlug(ref)
      if (c) {
        setConexaoAtivaState(c)
        setEventoAtivoState(c.eventoId)
      }
    }
  }, [router.isReady, router.query.ref])

  // Sem link direto, a página abre na primeira conexão que a pessoa ainda não leu.
  const abriuRef = useRef(false)
  useEffect(() => {
    if (abriuRef.current || !router.isReady || !progresso.loaded) return
    abriuRef.current = true
    if (!router.query.ref) setConexaoAtivaState(proximaALer(todasConexoes, progresso.conexoesDescobertas))
  }, [router.isReady, router.query.ref, progresso.loaded, progresso.conexoesDescobertas, todasConexoes])

  // Trocar de conexão interrompe a leitura em voz alta da anterior.
  useEffect(() => {
    tts.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conexaoAtiva?.id])

  const { registrarLeitura } = progresso
  const aoLerConexao = useCallback(
    (id) => {
      const { nova, trilha, xpGanho } = registrarLeitura(id)
      if (nova) setDescobertaRecente({ conexao: todasConexoes.find((c) => c.id === id), trilha, xpGanho })
    },
    [registrarLeitura, todasConexoes]
  )

  const setEventoAtivo = useCallback(
    (id) => {
      setEventoAtivoState((prev) => (prev === id ? null : id))
      const filtradas = id ? getConexoesByEvento(id) : todasConexoes
      if (filtradas.length > 0) {
        setConexaoAtivaState(filtradas[0])
      }
    },
    [todasConexoes]
  )

  const setConexaoAtiva = useCallback(
    (c) => {
      setConexaoAtivaState(c)
      slugEscritoRef.current = c.slug
      router.replace({ pathname: '/conexoes', query: { ref: c.slug } }, undefined, { shallow: true })
    },
    [router]
  )

  const proximaConexao = useCallback(() => {
    if (!conexoesFiltradas.length) return
    const i = conexoesFiltradas.findIndex((c) => c.id === conexaoAtiva?.id)
    const next = conexoesFiltradas[(i + 1) % conexoesFiltradas.length]
    setConexaoAtiva(next)
  }, [conexoesFiltradas, conexaoAtiva, setConexaoAtiva])

  const conexaoAnterior = useCallback(() => {
    if (!conexoesFiltradas.length) return
    const i = conexoesFiltradas.findIndex((c) => c.id === conexaoAtiva?.id)
    const prev = conexoesFiltradas[(i - 1 + conexoesFiltradas.length) % conexoesFiltradas.length]
    setConexaoAtiva(prev)
  }, [conexoesFiltradas, conexaoAtiva, setConexaoAtiva])

  const limparDescoberta = useCallback(() => setDescobertaRecente(null), [])

  const value = {
    eventoAtivo,
    conexaoAtiva,
    conexoesFiltradas,
    setEventoAtivo,
    setConexaoAtiva,
    proximaConexao,
    conexaoAnterior,
    aoLerConexao,
    descobertaRecente,
    limparDescoberta,
    progresso,
    tts,
  }

  return <ConexoesContext.Provider value={value}>{children}</ConexoesContext.Provider>
}

export function useConexoes() {
  const ctx = useContext(ConexoesContext)
  if (!ctx) throw new Error('useConexoes deve ser usado dentro de ConexoesProvider')
  return ctx
}
