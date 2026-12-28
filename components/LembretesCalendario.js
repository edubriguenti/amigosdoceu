import { useEffect, useState } from 'react'
import { linksDeAssinatura } from '../lib/ics'
import { ativarNotificacoes, desativarNotificacoes, notificacoesAtivas, notificacoesSuportadas } from '../lib/notificacoes'

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const BOTAO = `inline-flex items-center justify-center min-h-11 px-5 rounded-lg font-semibold transition-colors ${FOCO}`
const PRIMARIO = `${BOTAO} bg-cosmic-gold text-[#1b1406] hover:bg-amber-300`
const SECUNDARIO = `${BOTAO} border border-cosmic-border bg-cosmic-surface-2 text-neutral-100 hover:border-cosmic-gold/60`

const OPCOES = [
  { todas: false, titulo: 'Solenidades, festas e novenas', detalhe: 'As grandes datas do ano' },
  { todas: true, titulo: 'Também as memórias dos santos', detalhe: 'Uma celebração em boa parte dos dias' },
]

const RESULTADO = {
  ativadas: 'Avisos ativados.',
  desativadas: 'Avisos desativados.',
  negadas: 'O navegador não deu permissão. Dá para mudar isso nas configurações do site, no navegador.',
  indisponiveis: 'Este aparelho não deixa o site enviar avisos. Use a agenda, acima.',
}

/** Seção "Lembretes" de `/calendario`: assinar o calendário na agenda e avisos do navegador. */
export default function LembretesCalendario() {
  const [todas, setTodas] = useState(false)
  const [copia, setCopia] = useState('')
  // null até o mount: o HTML gerado não sabe se este navegador tem notificações.
  const [avisos, setAvisos] = useState(null)
  const [resultado, setResultado] = useState('')
  const links = linksDeAssinatura(todas)

  useEffect(() => {
    if (notificacoesSuportadas()) setAvisos(notificacoesAtivas())
  }, [])

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(links.https)
      setCopia('Endereço copiado.')
    } catch {
      setCopia('Não foi possível copiar. Selecione o endereço e copie.')
    }
  }

  const alternarAvisos = async () => {
    if (avisos) {
      desativarNotificacoes()
      setAvisos(false)
      setResultado('desativadas')
      return
    }
    const r = await ativarNotificacoes()
    setAvisos(r === 'ativadas')
    setResultado(r)
  }

  return (
    <section
      id="lembretes"
      aria-labelledby="titulo-lembretes"
      className="scroll-mt-20 mt-16 max-w-4xl mx-auto rounded-2xl border border-cosmic-border bg-cosmic-surface/60 p-5 sm:p-8"
    >
      <h2 id="titulo-lembretes" className="text-3xl font-serif mb-2">Lembretes na sua agenda</h2>
      <p className="text-neutral-300 mb-6">
        Assine o calendário e as celebrações aparecem junto dos seus compromissos. As datas que mudam
        todo ano, como a Páscoa e Corpus Christi, se atualizam sozinhas.
      </p>

      <fieldset className="mb-6">
        <legend className="text-sm text-neutral-400 mb-2">O que incluir</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {OPCOES.map((o) => (
            <label
              key={o.titulo}
              className={`flex items-start gap-3 min-h-11 rounded-xl border p-4 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-cosmic-gold ${
                todas === o.todas ? 'border-cosmic-gold bg-cosmic-surface-2' : 'border-cosmic-border hover:border-cosmic-gold/60'
              }`}
            >
              <input
                type="radio"
                name="lembretes-tipos"
                checked={todas === o.todas}
                onChange={() => { setTodas(o.todas); setCopia('') }}
                className="mt-1 accent-amber-400"
              />
              <span>
                <span className="block text-neutral-100">{o.titulo}</span>
                <span className="block text-sm text-neutral-400">{o.detalhe}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col sm:flex-row gap-3">
        <a href={links.google} target="_blank" rel="noopener noreferrer" className={PRIMARIO}>Google Agenda</a>
        <a href={links.webcal} className={PRIMARIO}>iPhone, iPad ou Mac</a>
        <button type="button" onClick={copiar} className={SECUNDARIO}>Copiar endereço</button>
      </div>
      <p className="mt-3 text-sm text-neutral-400 break-all select-all">{links.https}</p>
      <p role="status" className="min-h-5 text-sm text-cosmic-gold">{copia}</p>

      <ul className="mt-3 space-y-1 text-sm text-neutral-400 list-disc pl-5">
        <li>No Android, abra esta página num computador para assinar pelo Google Agenda: depois as datas aparecem também no celular.</li>
        <li>No Outlook e em outras agendas, copie o endereço e escolha “assinar calendário pela internet”.</li>
        <li>O horário do lembrete depende da sua agenda: em algumas, é preciso ligar as notificações deste calendário.</li>
      </ul>

      {avisos !== null && (
        <div className="mt-6 pt-6 border-t border-cosmic-border flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex-1 min-w-56">
            <p className="text-neutral-100">Avisos do navegador</p>
            <p className="text-sm text-neutral-400">Nas solenidades e festas, só quando o site estiver aberto.</p>
          </div>
          <button type="button" onClick={alternarAvisos} className={SECUNDARIO}>
            {avisos ? 'Desativar avisos' : 'Ativar avisos'}
          </button>
          <p role="status" className="basis-full text-sm text-cosmic-gold empty:hidden">{RESULTADO[resultado]}</p>
        </div>
      )}
    </section>
  )
}
