import { diaLocal } from './datas'

const TIPOS = { json: 'application/json', txt: 'text/plain' }

/** Baixa `conteudo` como `<nome>-amigos-do-ceu-AAAA-MM-DD.<extensao>` (só no navegador). */
export function baixarArquivo(nome, conteudo, extensao) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: TIPOS[extensao] }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${nome}-amigos-do-ceu-${diaLocal()}.${extensao}`
  a.click()
  URL.revokeObjectURL(url)
}
