import { motion } from 'framer-motion'
import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import GaleriaFiltrada from '../../components/GaleriaFiltrada'
import AparicaoCard from '../../components/AparicaoCard'
import { CATEGORIAS_APARICOES, buscarAparicoes, contarPorCategoria } from '../../lib/categoriasLugares'
import aparicoes from '../../data/aparicoes.json'

const CATEGORIAS_COM_TOTAL = contarPorCategoria(CATEGORIAS_APARICOES, aparicoes)
const NOMES = { um: 'aparição', varios: 'aparições', vazio: 'Nenhuma aparição encontrada' }

export default function AparicoesPage() {
  return (
    <Layout>
      <SEO
        title="Aparições de Nossa Senhora"
        description="Locais sagrados onde Nossa Senhora apareceu. Conheça a história, mensagens e impacto das aparições marianas reconhecidas pela Igreja Católica."
        url="https://amigosdoceu.vercel.app/aparicoes"
        keywords="aparições marianas, nossa senhora, fátima, lourdes, guadalupe, mensagens marianas, mariologia"
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <section className="py-6 md:py-12">
          <div className="max-w-3xl mb-8">
            <h1 className="text-4xl font-serif mb-4">Aparições de Nossa Senhora</h1>
            <p className="text-lg text-neutral-300">
              Ao longo da história, Nossa Senhora apareceu em diversos lugares do mundo, trazendo mensagens
              de amor, paz e conversão. Conheça os principais locais de aparições marianas reconhecidas
              pela Igreja Católica, suas histórias e o impacto que causaram na vida de milhões de fiéis.
            </p>
          </div>

          <GaleriaFiltrada
            base="/aparicoes"
            itens={aparicoes}
            categorias={CATEGORIAS_APARICOES}
            categoriasComTotal={CATEGORIAS_COM_TOTAL}
            rotuloCategorias="Categorias de aparições"
            buscar={buscarAparicoes}
            placeholder="Buscar por lugar, país, século..."
            nomes={NOMES}
            renderItem={(a) => <AparicaoCard key={a.slug} aparicao={a} />}
          />
        </section>
      </motion.div>
    </Layout>
  )
}
