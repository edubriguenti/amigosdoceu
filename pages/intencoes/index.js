import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import AvisoDesfazer from '../../components/AvisoDesfazer'
import CategoriasRapidas from '../../components/CategoriasRapidas'
import ModalBase from '../../components/album/ModalBase'
import CartaoIntencao from '../../components/intencoes/CartaoIntencao'
import useIntencoes, {
  adicionarIntencao, alternarGraca, alternarRezei, devolverIntencao, editarIntencao,
  registrarRezadas, removerIntencao, restaurarIntencoes,
} from '../../hooks/useIntencoes'
import { abertas, categoriasEmUso, CATEGORIAS_INTENCAO, lerCopia } from '../../lib/intencoesRegras'
import { baixarArquivo } from '../../lib/baixarArquivo'
import { diaLocal } from '../../lib/datas'

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const PRIMARIO = `inline-flex min-h-11 items-center justify-center rounded-full bg-cosmic-gold px-5 text-sm font-semibold text-[#1b1406] transition-opacity hover:opacity-90 disabled:opacity-40 ${FOCO}`
const SECUNDARIO = `inline-flex min-h-11 items-center justify-center rounded-full border border-cosmic-border bg-cosmic-surface-2 px-4 text-sm font-medium text-neutral-100 transition-colors hover:border-cosmic-gold/60 ${FOCO}`
const CAMPO = 'w-full rounded-lg border border-cosmic-border bg-cosmic-bg px-4 py-3 text-base text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-cosmic-gold'

const NAO_SALVOU = 'O navegador não deixou salvar. A mudança vale só até você sair desta página.'

/** O dia civil da pessoa, atualizado quando ela volta à aba depois da meia-noite. */
function useHoje() {
  const [hoje, setHoje] = useState(null)
  useEffect(() => {
    const atualizar = () => setHoje(diaLocal())
    atualizar()
    document.addEventListener('visibilitychange', atualizar)
    return () => document.removeEventListener('visibilitychange', atualizar)
  }, [])
  return hoje
}

export default function IntencoesPage() {
  const { intencoes, loaded } = useIntencoes()
  const hoje = useHoje()
  const [filtro, setFiltro] = useState(null)
  const [editando, setEditando] = useState(null) // {} = nova, ou a intenção
  const [aviso, setAviso] = useState(null) // { texto, anterior? }
  const arquivo = useRef(null)

  const categorias = categoriasEmUso(intencoes)
  // A categoria filtrada pode deixar de existir (remoção, edição, outra aba).
  const ativa = categorias.some((c) => c.id === filtro) ? filtro : null
  const visiveis = intencoes.filter((i) => !ativa || i.categoria === ativa)
  const emOracao = abertas(visiveis)
  const gracas = visiveis.filter((i) => i.atendida)
  const faltam = emOracao.filter((i) => i.ultimaVez !== hoje)

  const conferir = (ok, seOk = null) => setAviso(ok ? seOk : { texto: NAO_SALVOU })

  const salvar = (dados) => {
    conferir(editando.id ? editarIntencao(editando.id, dados) : adicionarIntencao(dados))
    if (!editando.id) setFiltro(null) // a intenção nova precisa aparecer
    setEditando(null)
  }

  const restaurar = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const copia = lerCopia(await file.text().catch(() => ''))
    if (!copia) {
      setAviso({ texto: 'Este arquivo não é uma cópia das intenções. Escolha o arquivo .json baixado em "Baixar cópia".' })
      return
    }
    conferir(restaurarIntencoes(copia), {
      texto: `Cópia restaurada: ${copia.length} ${copia.length === 1 ? 'intenção' : 'intenções'}. O que já estava aqui foi mantido.`,
    })
  }

  const cartao = (i) => (
    <CartaoIntencao
      key={i.id}
      intencao={i}
      hoje={hoje}
      onRezei={() => conferir(alternarRezei(i.id))}
      onEditar={() => setEditando(i)}
      onGraca={() => conferir(alternarGraca(i.id), i.atendida ? null : { texto: 'Graças a Deus! Guardada em "Graças alcançadas".' })}
      onRemover={() => conferir(removerIntencao(i.id), { texto: 'Intenção removida.', anterior: i })}
    />
  )

  return (
    <Layout>
      <SEO
        title="Minhas Intenções"
        description="Guarde suas intenções de oração e acompanhe cada dia em que rezou por elas. Tudo fica só no seu navegador."
        url="https://amigosdoceu.vercel.app/intencoes"
        keywords="intenções de oração, caderno de oração, pedidos de oração, vida de oração"
        noindex
      />
      <div className="mx-auto max-w-3xl py-8">
        <header className="mb-6">
          <h1 className="mb-2 font-serif text-3xl text-neutral-100 md:text-4xl">🙏 Minhas Intenções</h1>
          <p className="text-neutral-300">Anote por quem e pelo que você reza. 🔒 Fica só neste navegador: ninguém mais vê.</p>
        </header>

        {!loaded || !hoje ? (
          <div className="space-y-4" aria-hidden="true">
            {[0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-cosmic-surface" />)}
          </div>
        ) : (
          <>
            {intencoes.length === 0 ? (
              <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface/40 px-4 py-12 text-center">
                <p className="mb-2 font-serif text-xl text-neutral-100">Seu caderno está em branco.</p>
                <p className="mx-auto mb-6 max-w-md text-neutral-300">Comece por aquilo que está no seu coração hoje.</p>
                <button type="button" onClick={() => setEditando({})} className={PRIMARIO}>Anotar uma intenção</button>
              </div>
            ) : (
              <>
                <div className="mb-5 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setEditando({})} className={PRIMARIO}>+ Nova intenção</button>
                  {faltam.length > 1 && (
                    <button type="button" onClick={() => conferir(registrarRezadas(faltam.map((i) => i.id)))} className={SECUNDARIO}>
                      Rezei por todas ({faltam.length})
                    </button>
                  )}
                </div>
                {categorias.length > 1 && (
                  <div className="mb-5">
                    <CategoriasRapidas categorias={categorias} ativa={ativa} onSelecionar={setFiltro} total={intencoes.length} rotuloTodos="Todas" />
                  </div>
                )}
                {emOracao.length > 0 && <ul className="space-y-4" aria-label="Intenções em oração">{emOracao.map(cartao)}</ul>}
                {gracas.length > 0 && (
                  <section aria-labelledby="gracas" className={emOracao.length ? 'mt-10' : ''}>
                    <h2 id="gracas" className="mb-4 font-serif text-2xl text-cosmic-gold">🙌 Graças alcançadas</h2>
                    <ul className="space-y-4">{gracas.map(cartao)}</ul>
                  </section>
                )}
              </>
            )}

            <section aria-labelledby="oferecer" className="mt-12 rounded-2xl border border-cosmic-border bg-cosmic-surface/40 p-5">
              <h2 id="oferecer" className="font-serif text-xl text-neutral-100">Reze pelas suas intenções</h2>
              <p className="mb-4 mt-1 text-sm text-neutral-300">
                Escolha uma intenção do caderno ao começar o terço ou uma novena. Ao terminar, o dia de oração é anotado aqui.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/rosario" className={SECUNDARIO}>Rezar o terço</Link>
                <Link href="/novenas" className={SECUNDARIO}>Ver novenas</Link>
              </div>
            </section>

            <section aria-labelledby="copia" className="mt-6 rounded-2xl border border-cosmic-border bg-cosmic-surface/40 p-5">
              <h2 id="copia" className="font-serif text-xl text-neutral-100">Cópia de segurança</h2>
              <p className="mb-4 mt-1 text-sm text-neutral-300">
                Limpar os dados do navegador apaga o caderno. Baixe uma cópia para guardar ou levar a outro aparelho.
              </p>
              <div className="flex flex-wrap gap-3">
                {intencoes.length > 0 && (
                  <button type="button" className={SECUNDARIO} onClick={() => baixarArquivo('intencoes', JSON.stringify({ intencoes }, null, 2), 'json')}>
                    Baixar cópia
                  </button>
                )}
                <button type="button" className={SECUNDARIO} onClick={() => arquivo.current?.click()}>Restaurar cópia</button>
                <input ref={arquivo} type="file" accept=".json,application/json" onChange={restaurar} className="hidden" aria-label="Arquivo da cópia" />
              </div>
            </section>
          </>
        )}
      </div>

      <AvisoDesfazer
        aviso={aviso}
        onFechar={useCallback(() => setAviso(null), [])}
        onDesfazer={() => conferir(devolverIntencao(aviso.anterior))}
      />
      {editando && <Formulario intencao={editando} onFechar={() => setEditando(null)} onSalvar={salvar} />}
    </Layout>
  )
}

function Formulario({ intencao, onFechar, onSalvar }) {
  const [texto, setTexto] = useState(intencao.texto || '')
  const [categoria, setCategoria] = useState(intencao.categoria || 'Outras')
  const campo = useRef(null)
  const titulo = intencao.id ? 'Editar intenção' : 'Nova intenção'
  // O ModalBase foca o diálogo ao abrir; aqui a pessoa já quer escrever.
  useEffect(() => {
    const t = setTimeout(() => campo.current?.focus(), 0)
    return () => clearTimeout(t)
  }, [])

  return (
    <ModalBase onClose={onFechar} label={titulo} className="w-full max-w-md">
      <form
        className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-5 shadow-2xl sm:p-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (texto.trim()) onSalvar({ texto, categoria })
        }}
      >
        <h2 className="mb-4 font-serif text-2xl text-neutral-100">{titulo}</h2>
        <label htmlFor="intencao-texto" className="mb-1 block text-sm font-medium text-neutral-300">Pelo que você quer rezar?</label>
        <textarea ref={campo} id="intencao-texto" value={texto} onChange={(e) => setTexto(e.target.value)} rows={4} required placeholder="Ex.: pela saúde da minha mãe" className={CAMPO} />
        <label htmlFor="intencao-categoria" className="mb-1 mt-4 block text-sm font-medium text-neutral-300">Categoria</label>
        <select id="intencao-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} className={CAMPO}>
          {CATEGORIAS_INTENCAO.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
        </select>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onFechar} className={SECUNDARIO}>Cancelar</button>
          <button type="submit" disabled={!texto.trim()} className={PRIMARIO}>Guardar</button>
        </div>
      </form>
    </ModalBase>
  )
}
