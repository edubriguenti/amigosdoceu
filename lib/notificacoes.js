/**
 * Notificações do navegador para solenidades e festas. Só no cliente.
 *
 * Só funcionam com o site aberto. No Chrome para Android, `new Notification()` existe mas lança
 * TypeError: por isso todo aviso passa por `notificar()`, que nunca lança. Este módulo entra no
 * bundle de todas as páginas (via _app): não importe JSON aqui.
 */
import { diaLocal } from './datas.js'

const ATIVADAS_KEY = 'amigos-do-ceu-notificacoes-ativadas'
const ULTIMA_KEY = 'amigos-do-ceu-ultima-notificacao'
const ICONE = '/images/site/rosario_icon2.png'

export function lerLocal(chave) {
  try { return localStorage.getItem(chave) } catch { return null }
}

export function gravarLocal(chave, valor) {
  try { localStorage.setItem(chave, valor) } catch {}
}

export const notificacoesSuportadas = () => typeof window !== 'undefined' && 'Notification' in window

export const notificacoesAtivas = () =>
  notificacoesSuportadas() && Notification.permission === 'granted' && lerLocal(ATIVADAS_KEY) === 'true'

export const desativarNotificacoes = () => gravarLocal(ATIVADAS_KEY, 'false')

/** Mostra a notificação; `false` se o aparelho não permitir. */
export function notificar(titulo, { corpo, tag, href } = {}) {
  try {
    const aviso = new Notification(titulo, { body: corpo, icon: ICONE, tag })
    if (href) {
      aviso.onclick = () => {
        window.focus()
        window.location.href = href
      }
    }
    return true
  } catch {
    return false
  }
}

/** Pede permissão e ativa: 'ativadas', 'negadas' ou 'indisponiveis' (o aparelho não deixa o site avisar). */
export async function ativarNotificacoes() {
  if (!notificacoesSuportadas()) return 'indisponiveis'
  let permissao
  try { permissao = await Notification.requestPermission() } catch { return 'indisponiveis' }
  if (permissao !== 'granted') return 'negadas'
  const funcionou = notificar('Avisos ativados', {
    corpo: 'Nas solenidades e festas, o site avisa quando estiver aberto.',
    tag: 'amigos-do-ceu-teste',
  })
  if (!funcionou) return 'indisponiveis'
  gravarLocal(ATIVADAS_KEY, 'true')
  return 'ativadas'
}

/** Avisa da solenidade ou festa de hoje, uma vez por dia. Aparelho que não permite: desativa. */
export async function avisarCelebracaoDeHoje() {
  if (!notificacoesAtivas()) return
  const hoje = new Date()
  const iso = diaLocal(hoje)
  if (lerLocal(ULTIMA_KEY) === iso) return
  // O calendário (e os santos) só é baixado por quem ativou os avisos.
  const { getCelebracaoDoDia } = await import('./calendarUtils')
  const celebracao = getCelebracaoDoDia(hoje)
  if (!celebracao || !['Solenidade', 'Festa'].includes(celebracao.tipo)) return
  // Outra chamada pode ter avisado enquanto o calendário baixava.
  if (lerLocal(ULTIMA_KEY) === iso) return
  gravarLocal(ULTIMA_KEY, iso)
  const funcionou = notificar(`🙏 ${celebracao.nome}`, {
    corpo: celebracao.descricao,
    tag: 'amigos-do-ceu-celebracao',
    href: `/calendario?dia=${iso}`,
  })
  if (!funcionou) desativarNotificacoes()
}
