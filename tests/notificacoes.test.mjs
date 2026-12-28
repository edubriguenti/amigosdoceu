import test from 'node:test'
import assert from 'node:assert/strict'
import { ativarNotificacoes, notificacoesAtivas, notificar } from '../lib/notificacoes.js'

function ambiente(Notification) {
  const dados = new Map()
  globalThis.window = { Notification }
  globalThis.Notification = Notification
  globalThis.localStorage = { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, String(v)) }
}

test('Chrome no Android (construtor lança TypeError): nada quebra e os avisos não ficam ativos', async () => {
  ambiente(class {
    static permission = 'granted'
    static requestPermission() { return Promise.resolve('granted') }
    constructor() { throw new TypeError('Illegal constructor') }
  })
  assert.equal(notificar('x'), false)
  assert.equal(await ativarNotificacoes(), 'indisponiveis')
  assert.equal(notificacoesAtivas(), false)
})

test('navegador que permite: ativa; permissão negada: não ativa', async () => {
  class N {
    static permission = 'granted'
    static requestPermission() { return Promise.resolve(N.permission) }
  }
  ambiente(N)
  assert.equal(await ativarNotificacoes(), 'ativadas')
  assert.equal(notificacoesAtivas(), true)
  ambiente(N)
  N.permission = 'denied'
  assert.equal(await ativarNotificacoes(), 'negadas')
  assert.equal(notificacoesAtivas(), false)
})
