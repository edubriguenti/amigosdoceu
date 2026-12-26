import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import CategoriasRapidas from '../../components/CategoriasRapidas'
import FavoritoCartao from '../../components/FavoritoCartao'
import ModalBase from '../../components/album/ModalBase'
import { useFavoritos } from '../../hooks/useFavoritos'
import { comoTexto, contarFavoritos, lerCopia, TIPOS_FAVORITOS } from '../../lib/favoritosRegras'
import { diaLocal } from '../../lib/datas'
import { getAllConexoes } from '../../lib/conexoesData'
import santos from '../../data/santos.json'
import igrejas from '../../data/igrejas.json'
import aparicoes from '../../data/aparicoes.json'
import oracoes from '../../data/oracoes.json'

// Os favoritos guardam só a identidade do item; nome, imagem e detalhe vêm daqui, sempre atuais.
export async function getStaticProps() {
  const indexar = (itens, fn) => Object.fromEntries(itens.map((i) => [i.slug, fn(i)]))
  const comum = (i, detalhe) => ({ nome: i.nome, imagem: i.imagem || null, detalhe: detalhe || null })
  return {
    props: {
      catalogo: {
        santos: indexar(santos, (s) => comum(s, (s.tags || []).slice(0, 2).join(', '))),
        igrejas: indexar(igrejas, (i) => comum(i, i.local)),
        aparicoes: indexar(aparicoes, (a) => comum(a, a.local)),
        oracoes: indexar(oracoes, (o) => comum(o, o.categoria)),
        conexoes: indexar(getAllConexoes(), (c) => ({
          nome: c.tema,
          imagem: null,
          detalhe: `${c.antigoTestamento.referencia} e ${c.novoTestamento.referencia}`,
        })),
      },
    },
  }
}

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const PRIMARIO = `inline-flex min-h-11 items-center justify-center rounded-full bg-cosmic-gold px-5 text-sm font-semibold text-[#1b1406] transition-opacity hover:opacity-90 disabled:opacity-40 ${FOCO}`
const SECUNDARIO = `inline-flex min-h-11 items-center justify-center rounded-full border border-cosmic-border bg-cosmic-surface-2 px-4 text-sm font-medium text-neutral-100 transition-colors hover:border-cosmic-gold/60 ${FOCO}`
const CAMPO = 'w-full rounded-lg border border-cosmic-border bg-cosmic-bg px-4 py-3 text-base text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-cosmic-gold'
const GRADE = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5'

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

function baixar(conteudo, tipo, extensao) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }))
  const a = document.createElement('a')
  a.href = url
  a.download = `favoritos-amigos-do-ceu-${diaLocal()}.${extensao}`
  a.click()
  URL.revokeObjectURL(url)
}

export default function FavoritosPage({ catalogo }) {
  const {
    estado, favoritos, listas, loaded, toggleFavorito, limparFavoritos,
    createLista, updateLista, deleteLista, toggleNaLista, desfazer, restaurarCopia,
  } = useFavoritos()
  const router = useRouter()
  const [aviso, setAviso] = useState(null) // { texto, anterior? }
  const [editando, setEditando] = useState(null) // {} = lista nova, ou a lista
  const [escolhendo, setEscolhendo] = useState(null) // item cujas listas estão abertas
  const arquivo = useRef(null)

  const total = contarFavoritos(favoritos)
  const chips = [
    ...TIPOS_FAVORITOS.map((t) => ({ id: t.id, rotulo: t.rotulo, icone: t.icone, total: favoritos[t.id].length })).filter((t) => t.total),
    { id: 'listas', rotulo: 'Minhas listas', icone: '📋', total: listas.length },
  ]
  // A URL guarda a aba: recarregar e voltar de um santo devolvem ao mesmo lugar.
  const ver = chips.some((c) => c.id === router.query.ver) ? router.query.ver : null
  const irPara = (id) => router.replace(id ? `/favoritos?ver=${id}` : '/favoritos', undefined, { shallow: true, scroll: false })

  const completar = (tipo, item) => ({ slug: item.slug, nome: item.nome, ...catalogo[tipo]?.[item.slug], tipo })

  const comDesfazer = (texto, ok) =>
    setAviso(ok ? { texto, anterior: estado } : { texto: 'O navegador não deixou salvar. A mudança vale só até você sair desta página.' })

  const restaurar = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const copia = lerCopia(await file.text().catch(() => ''))
    if (!copia) {
      setAviso({ texto: 'Este arquivo não é uma cópia dos favoritos. Escolha o arquivo .json baixado em "Baixar cópia".' })
      return
    }
    const ok = restaurarCopia(copia)
    setAviso({
      texto: ok
        ? `Cópia restaurada: ${plural(contarFavoritos(copia.favoritos), 'favorito', 'favoritos')} e ${plural(copia.listas.length, 'lista', 'listas')}. O que já estava aqui foi mantido.`
        : 'O navegador não deixou salvar a cópia.',
    })
  }

  return (
    <Layout>
      <SEO
        title="Meus Favoritos"
        description="Sua coleção pessoal de santos, igrejas, aparições, orações e conexões bíblicas, organizada em listas."
        url="https://amigosdoceu.vercel.app/favoritos"
        keywords="favoritos, lista pessoal, devoção católica, coleção"
        noindex={true}
      />
      <div className="mx-auto max-w-6xl py-8">
        <header className="mb-6">
          <h1 className="mb-2 font-serif text-3xl text-neutral-100 md:text-4xl">❤️ Meus Favoritos</h1>
          <p className="text-neutral-300">O que você guardou para reencontrar e rezar.</p>
        </header>

        {!loaded ? (
          <div className={GRADE} aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-cosmic-surface" />
            ))}
          </div>
        ) : (
          <>
            {(total > 0 || listas.length > 0) && (
              <div className="mb-8">
                <CategoriasRapidas categorias={chips} ativa={ver} onSelecionar={irPara} total={total} rotulo="Tipos de favorito" />
              </div>
            )}

            {ver === 'listas' ? (
              <Listas
                listas={listas}
                completar={completar}
                onNova={() => setEditando({})}
                onEditar={setEditando}
                onExcluir={(l) => comDesfazer(`Lista "${l.nome}" excluída.`, deleteLista(l.id))}
                onTirar={(l, item) => comDesfazer(`${item.nome} saiu da lista "${l.nome}".`, toggleNaLista(l.id, item.tipo, item))}
              />
            ) : total === 0 ? (
              <Vazio />
            ) : (
              TIPOS_FAVORITOS.filter((t) => favoritos[t.id].length && (!ver || ver === t.id)).map((t) => (
                <section key={t.id} className="mb-10">
                  <h2 className="mb-4 font-serif text-2xl text-neutral-100">{t.rotulo}</h2>
                  <ul className={GRADE}>
                    {favoritos[t.id].map((f) => {
                      const item = completar(t.id, f)
                      return (
                        <FavoritoCartao
                          key={f.slug}
                          item={item}
                          onListas={() => setEscolhendo(item)}
                          rotuloRemover="Remover"
                          onRemover={() => comDesfazer(`${item.nome} saiu dos favoritos.`, toggleFavorito(t.id, item))}
                        />
                      )
                    })}
                  </ul>
                </section>
              ))
            )}

            <section aria-labelledby="copia" className="mt-12 rounded-2xl border border-cosmic-border bg-cosmic-surface/40 p-5">
              <h2 id="copia" className="font-serif text-xl text-neutral-100">Cópia de segurança</h2>
              <p className="mb-4 mt-1 text-sm text-neutral-300">
                Seus favoritos ficam só neste navegador. Baixe uma cópia para levar a outro aparelho ou não perder nada.
              </p>
              <div className="flex flex-wrap gap-3">
                {(total > 0 || listas.length > 0) && (
                  <>
                    <button type="button" className={SECUNDARIO} onClick={() => baixar(JSON.stringify({ favoritos, listas }, null, 2), 'application/json', 'json')}>
                      Baixar cópia
                    </button>
                    <button type="button" className={SECUNDARIO} onClick={() => baixar(comoTexto(estado, (tipo, slug) => catalogo[tipo]?.[slug]?.detalhe), 'text/plain', 'txt')}>
                      Baixar como texto
                    </button>
                  </>
                )}
                <button type="button" className={SECUNDARIO} onClick={() => arquivo.current?.click()}>Restaurar cópia</button>
                <input ref={arquivo} type="file" accept=".json,application/json" onChange={restaurar} className="hidden" aria-label="Arquivo da cópia" />
                {total > 0 && (
                  <button
                    type="button"
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-red-300 hover:text-red-200 sm:ml-auto ${FOCO}`}
                    onClick={() => comDesfazer('Todos os favoritos foram removidos. Suas listas continuam aqui.', limparFavoritos())}
                  >
                    Remover todos
                  </button>
                )}
              </div>
            </section>
          </>
        )}
      </div>

      <Aviso
        aviso={aviso}
        onFechar={useCallback(() => setAviso(null), [])}
        onDesfazer={() => {
          desfazer(aviso.anterior)
          setAviso(null)
        }}
      />

      {editando && (
        <FormularioLista
          lista={editando}
          onFechar={() => setEditando(null)}
          onSalvar={(dados) => {
            if (editando.id) updateLista(editando.id, dados)
            else createLista(dados.nome, dados.descricao)
            setEditando(null)
          }}
        />
      )}

      {escolhendo && (
        <EscolherListas
          item={escolhendo}
          listas={listas}
          onAlternar={(id) => toggleNaLista(id, escolhendo.tipo, escolhendo)}
          onCriar={(nome) => toggleNaLista(createLista(nome), escolhendo.tipo, escolhendo)}
          onFechar={() => setEscolhendo(null)}
        />
      )}
    </Layout>
  )
}

function Listas({ listas, completar, onNova, onEditar, onExcluir, onTirar }) {
  if (!listas.length) {
    return (
      <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface/40 px-4 py-12 text-center">
        <p className="mb-2 font-serif text-xl text-neutral-100">Você ainda não tem listas.</p>
        <p className="mx-auto mb-6 max-w-md text-neutral-300">Junte favoritos por tema, como &ldquo;Padroeiros da família&rdquo; ou &ldquo;Igrejas para visitar&rdquo;.</p>
        <button type="button" onClick={onNova} className={PRIMARIO}>Criar lista</button>
      </div>
    )
  }
  return (
    <div className="space-y-6">
      <button type="button" onClick={onNova} className={PRIMARIO}>Criar lista</button>
      {listas.map((lista) => (
        <section key={lista.id} aria-label={lista.nome} className="rounded-2xl border border-cosmic-border bg-cosmic-surface/40 p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="break-words font-serif text-xl text-neutral-100">{lista.nome}</h2>
              {lista.descricao && <p className="break-words text-sm text-neutral-300">{lista.descricao}</p>}
              <p className="mt-1 text-xs text-neutral-400">{plural(lista.items.length, 'item', 'itens')}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => onEditar(lista)} className={SECUNDARIO} aria-label={`Editar a lista ${lista.nome}`}>Editar</button>
              <button type="button" onClick={() => onExcluir(lista)} className={SECUNDARIO} aria-label={`Excluir a lista ${lista.nome}`}>Excluir</button>
            </div>
          </div>
          {lista.items.length ? (
            <ul className={GRADE}>
              {lista.items.map((i) => {
                const item = completar(i.tipo, i)
                return <FavoritoCartao key={`${i.tipo}:${i.slug}`} item={item} rotuloRemover="Tirar da lista" onRemover={() => onTirar(lista, item)} />
              })}
            </ul>
          ) : (
            <p className="text-sm text-neutral-300">Lista vazia. Em qualquer favorito, toque em &ldquo;Listas&rdquo; para colocá-lo aqui.</p>
          )}
        </section>
      ))}
    </div>
  )
}

function Vazio() {
  return (
    <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface/40 px-4 py-14 text-center">
      <div className="mb-4 text-5xl" aria-hidden="true">🤍</div>
      <p className="mb-2 font-serif text-xl text-neutral-100">Ainda não há favoritos.</p>
      <p className="mx-auto mb-6 max-w-md text-neutral-300">Toque no coração de um santo, igreja, aparição ou oração para guardá-lo aqui.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/santos" className={PRIMARIO}>Ver santos</Link>
        <Link href="/oracoes" className={SECUNDARIO}>Ver orações</Link>
        <Link href="/igrejas" className={SECUNDARIO}>Ver igrejas</Link>
        <Link href="/aparicoes" className={SECUNDARIO}>Ver aparições</Link>
      </div>
    </div>
  )
}

/** Resultado da última ação, com "Desfazer" quando algo foi removido. Fica acima da barra inferior. */
function Aviso({ aviso, onFechar, onDesfazer }) {
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(onFechar, 10000)
    return () => clearTimeout(t)
  }, [aviso, onFechar])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center md:bottom-6">
      {aviso && (
        <div className="pointer-events-auto flex max-w-lg items-center gap-2 rounded-xl border border-cosmic-gold/50 bg-cosmic-surface-2 py-1 pl-4 pr-1 text-sm text-neutral-100 shadow-2xl">
          <span className="min-w-0 py-2">{aviso.texto}</span>
          {aviso.anterior && (
            <button type="button" onClick={onDesfazer} className={`min-h-11 shrink-0 rounded-lg px-3 font-semibold text-cosmic-gold hover:underline ${FOCO}`}>
              Desfazer
            </button>
          )}
          <button type="button" onClick={onFechar} aria-label="Fechar aviso" className={`h-11 w-11 shrink-0 rounded-lg text-xl text-neutral-300 hover:text-white ${FOCO}`}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
    </div>
  )
}

const CAIXA = 'rounded-2xl border border-cosmic-border bg-cosmic-surface p-5 shadow-2xl sm:p-6'

function FormularioLista({ lista, onFechar, onSalvar }) {
  const [nome, setNome] = useState(lista.nome || '')
  const [descricao, setDescricao] = useState(lista.descricao || '')
  const titulo = lista.id ? 'Editar lista' : 'Criar lista'
  return (
    <ModalBase onClose={onFechar} label={titulo} className="w-full max-w-md">
      <form
        className={CAIXA}
        onSubmit={(e) => {
          e.preventDefault()
          if (nome.trim()) onSalvar({ nome, descricao })
        }}
      >
        <h2 className="mb-4 font-serif text-2xl text-neutral-100">{titulo}</h2>
        <label htmlFor="lista-nome" className="mb-1 block text-sm font-medium text-neutral-300">Nome</label>
        <input id="lista-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={50} required placeholder="Ex.: Padroeiros da família" className={CAMPO} />
        <label htmlFor="lista-descricao" className="mb-1 mt-4 block text-sm font-medium text-neutral-300">Descrição (opcional)</label>
        <textarea id="lista-descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={200} rows={3} className={CAMPO} />
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onFechar} className={SECUNDARIO}>Cancelar</button>
          <button type="submit" disabled={!nome.trim()} className={PRIMARIO}>{lista.id ? 'Salvar' : 'Criar lista'}</button>
        </div>
      </form>
    </ModalBase>
  )
}

function EscolherListas({ item, listas, onAlternar, onCriar, onFechar }) {
  const [nome, setNome] = useState('')
  return (
    <ModalBase onClose={onFechar} label={`Listas de ${item.nome}`} className="w-full max-w-md">
      <div className={CAIXA}>
        <h2 className="mb-4 font-serif text-2xl text-neutral-100">{item.nome}</h2>
        {listas.length > 0 && (
          <fieldset className="mb-5">
            <legend className="mb-2 text-sm text-neutral-300">Guardar em</legend>
            <div className="max-h-[40dvh] overflow-y-auto">
              {listas.map((l) => (
                <label key={l.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-neutral-100 hover:bg-cosmic-surface-2">
                  <input
                    type="checkbox"
                    checked={l.items.some((i) => i.tipo === item.tipo && i.slug === item.slug)}
                    onChange={() => onAlternar(l.id)}
                    className="h-5 w-5 shrink-0 accent-cosmic-gold"
                  />
                  <span className="min-w-0 break-words">{l.nome}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!nome.trim()) return
            onCriar(nome)
            setNome('')
          }}
        >
          <label htmlFor="nova-lista" className="mb-1 block text-sm font-medium text-neutral-300">Nova lista</label>
          <div className="flex gap-2">
            <input id="nova-lista" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={50} placeholder="Nome da lista" className={`${CAMPO} min-w-0`} />
            <button type="submit" disabled={!nome.trim()} className={SECUNDARIO}>Criar</button>
          </div>
        </form>
        <div className="mt-5 flex justify-end">
          <button type="button" onClick={onFechar} className={PRIMARIO}>Pronto</button>
        </div>
      </div>
    </ModalBase>
  )
}
