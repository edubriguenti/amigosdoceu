import { motion } from 'framer-motion'
import Layout from '../Layout'
import ImagemSagrada from '../ImagemSagrada'
import CreditoImagem from '../CreditoImagem'
import Ficha from '../Ficha'
import FigurinhaNoSite from '../album/FigurinhaNoSite'
import EntidadesRelacionadas from '../EntidadesRelacionadas'
import CartaoEntidade from '../CartaoEntidade'
import DatasDoLugar from './DatasDoLugar'
import OndeFica from './OndeFica'

/**
 * Página de um lugar sagrado, comum a /igrejas/[slug] e /aparicoes/[slug]. `dados` é o que
 * lib/paginaLugar.js monta no getStaticProps; `favorito` é o
 * botão de favoritar do tipo e `children`, o texto próprio. O <SEO> fica na página.
 */
export default function PaginaLugar({ item, dados, favorito, icone, altImagem, base, children }) {
  const { lugar, ficha, temas, celebracoes, figurinha, relacionadas, proximos, parecidos } = dados
  return (
    <Layout>
      <article className="py-6 md:py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="max-w-4xl mx-auto px-4">
            <div className="relative aspect-[4/3] md:aspect-[2/1] w-full rounded-lg shadow-lg mb-2 overflow-hidden">
              <ImagemSagrada
                src={item.imagem}
                icone={icone}
                alt={altImagem}
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
                priority
              />
              <div className="absolute top-4 right-4 z-10">
                {favorito}
              </div>
            </div>
            <CreditoImagem credito={item.imagemCredito} />
            <h1 className="text-3xl font-serif mt-4 mb-1">{item.nome}</h1>
            <p className="text-lg text-neutral-300 mb-4">{item.local}</p>
            <DatasDoLugar celebracoes={celebracoes} />
            {children}
            <Ficha linhas={ficha} temas={temas} />
          </div>
        </motion.div>
        {lugar && <OndeFica lugar={lugar} linkGoogleMaps={item.linkGoogleMaps} proximos={proximos} />}
        <FigurinhaNoSite figurinha={figurinha} />
        <EntidadesRelacionadas grupos={relacionadas} />
        {parecidos.length > 0 && (
          <section aria-labelledby="lugares-parecidos" className="max-w-4xl mx-auto px-4 mt-12">
            <h2 id="lugares-parecidos" className="text-2xl font-serif mb-5">Conheça também</h2>
            <ul className="grid gap-3 md:grid-cols-3">
              {parecidos.map((p) => (
                <CartaoEntidade key={p.slug} href={`${base}/${p.slug}`} nome={p.nome} imagem={p.imagem} icone={icone}>
                  Em comum: {p.motivos.join(', ')}
                </CartaoEntidade>
              ))}
            </ul>
          </section>
        )}
      </article>
    </Layout>
  )
}
