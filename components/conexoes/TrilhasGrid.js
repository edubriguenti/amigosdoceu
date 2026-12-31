import { useMemo } from 'react'
import { useConexoes } from '../../contexts/ConexoesContext'
import { getTrilhas, mapaDeTrilhas } from '../../lib/conexoesData'
import { contarLidas } from '../../lib/conexoesProgresso'
import TrilhaCard from './TrilhaCard'

const trilhas = getTrilhas()
const mapa = mapaDeTrilhas()

export default function TrilhasGrid() {
  const { progresso } = useConexoes()

  const descobertasPorTrilha = useMemo(() => {
    return Object.fromEntries(mapa.map((t) => [t.id, contarLidas(t, progresso.conexoesDescobertas)]))
  }, [progresso.conexoesDescobertas])

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14">
      <div className="mb-5">
        <h2 className="font-serif text-xl md:text-2xl text-white">Trilhas temáticas</h2>
        <p className="text-sm text-neutral-400">Aprenda através de jornadas guiadas</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {trilhas.map((t) => (
          <TrilhaCard
            key={t.id}
            trilha={t}
            conexoesDescobertas={descobertasPorTrilha[t.id] || 0}
            concluida={progresso.trilhasConcluidas.includes(t.id)}
          />
        ))}
      </div>
    </section>
  )
}
