import Link from 'next/link'
import { motion } from 'framer-motion'
import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import GaleriaFiltrada from '../../components/GaleriaFiltrada'
import SaintCard from '../../components/SaintCard'
import { searchSaints } from '../../lib/searchUtils'
import { FILTROS_SANTOS, ORDENS_SANTOS, montarGrupos } from '../../lib/filtrosGaleria'
import { CATEGORIAS, contarPorCategoria } from '../../lib/santosCategorias'
import saints from '../../data/santos.json'

const CATEGORIAS_COM_TOTAL = contarPorCategoria(saints)
const GRUPOS = montarGrupos(saints, FILTROS_SANTOS)
const NOMES = { um: 'santo', varios: 'santos', vazio: 'Nenhum santo encontrado' }

export default function SantosPage() {
  return (
    <Layout>
      <SEO
        title="Santos Católicos"
        description="Galeria contemplativa com vidas de santos, mártires e doutores da Igreja. Pesquise por nome, padroado, ordem religiosa, país ou período histórico."
        url="https://amigosdoceu.vercel.app/santos"
        keywords="santos católicos, padroeiros, mártires, doutores da igreja, vidas dos santos, hagiografia"
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <section className="py-6 md:py-12">
          <div className="max-w-3xl mb-6">
            <h1 className="text-4xl font-serif mb-3">Santos</h1>
            <p className="text-lg text-neutral-300">
              {saints.length} homens e mulheres que dedicaram a vida a Deus e ao próximo.
              Escolha uma categoria, busque por nome ou refine pelos filtros.
            </p>
            <Link
              href="/padroeiros"
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-cosmic-gold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold rounded"
            >
              🛡️ Procurando um padroeiro? Veja quem protege cada causa →
            </Link>
          </div>

          <GaleriaFiltrada
            base="/santos"
            itens={saints}
            categorias={CATEGORIAS}
            categoriasComTotal={CATEGORIAS_COM_TOTAL}
            rotuloCategorias="Categorias de santos"
            grupos={GRUPOS}
            ordens={ORDENS_SANTOS}
            buscar={searchSaints}
            placeholder="Buscar por nome, país, ordem..."
            nomes={NOMES}
            grade="sm:grid-cols-3 lg:grid-cols-4"
            renderItem={(s) => <SaintCard key={s.slug} saint={s} />}
          />
        </section>
      </motion.div>
    </Layout>
  )
}
