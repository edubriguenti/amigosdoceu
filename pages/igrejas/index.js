import { motion } from 'framer-motion'
import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import GaleriaFiltrada from '../../components/GaleriaFiltrada'
import ChurchCard from '../../components/ChurchCard'
import { searchChurches } from '../../lib/searchUtils'
import { FILTROS_IGREJAS, ORDENS_IGREJAS, montarGrupos } from '../../lib/filtrosGaleria'
import { CATEGORIAS_IGREJAS, contarPorCategoria } from '../../lib/categoriasLugares'
import churches from '../../data/igrejas.json'

const CATEGORIAS_COM_TOTAL = contarPorCategoria(CATEGORIAS_IGREJAS, churches)
const GRUPOS = montarGrupos(churches, FILTROS_IGREJAS)
const NOMES = { um: 'igreja', varios: 'igrejas', vazio: 'Nenhuma igreja encontrada' }

export default function IgrejasPage() {
  return (
    <Layout>
      <SEO
        title="Igrejas e Basílicas"
        description="Templos sagrados do cristianismo: basílicas, catedrais e santuários ao redor do mundo. Pesquise por país, cidade, estilo arquitetônico ou capacidade."
        url="https://amigosdoceu.vercel.app/igrejas"
        keywords="basílicas, catedrais, igrejas católicas, santuários, arquitetura sacra, peregrinação"
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <section className="py-6 md:py-12">
          <div className="max-w-3xl mb-8">
            <h1 className="text-4xl font-serif mb-4">Igrejas e Paróquias</h1>
            <p className="text-lg text-neutral-300">
              Descubra os templos mais importantes e sagrados do cristianismo ao redor do mundo.
              Desde basílicas milenares até santuários de peregrinação, cada igreja conta uma
              história única de fé, arte e devoção que atravessou gerações.
            </p>
          </div>

          <GaleriaFiltrada
            base="/igrejas"
            itens={churches}
            categorias={CATEGORIAS_IGREJAS}
            categoriasComTotal={CATEGORIAS_COM_TOTAL}
            rotuloCategorias="Categorias de igrejas"
            grupos={GRUPOS}
            ordens={ORDENS_IGREJAS}
            buscar={searchChurches}
            placeholder="Buscar por nome, país, estilo..."
            nomes={NOMES}
            renderItem={(i) => <ChurchCard key={i.slug} church={i} />}
          />
        </section>
      </motion.div>
    </Layout>
  )
}
