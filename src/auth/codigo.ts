// Regras do login por código (OTP de e-mail do Supabase).

/** O Supabase permite configurar o código entre 6 e 10 dígitos (o padrão é 6). */
export const DIGITOS_MIN = 6
export const DIGITOS_MAX = 10

/** Tira espaços e traços (ex.: "123 456" colado do e-mail vira "123456"). */
export function limparCodigo(texto: string): string {
  return texto.replace(/[\s-]/g, '')
}

/** Mensagem de erro do formato, ou null se o código está no formato certo. */
export function erroDeFormato(codigo: string): string | null {
  if (codigo === '') return 'Digite o código que chegou no seu e-mail.'
  if (!/^\d+$/.test(codigo) || codigo.length < DIGITOS_MIN || codigo.length > DIGITOS_MAX) {
    return `Digite só os números do código (${DIGITOS_MIN} dígitos).`
  }
  return null
}

/** Erro devolvido pelo Supabase (só os campos que usamos). */
export type ErroSupabase = { code?: string; status?: number; message: string }

/** Traduz o erro do Supabase para uma mensagem clara. */
export function mensagemDoErro(erro: ErroSupabase): string {
  // O Supabase usa o mesmo erro para código errado e código vencido.
  if (erro.code === 'otp_expired' || /expired|invalid/i.test(erro.message)) {
    return 'Código errado ou vencido. Confira os números ou peça um novo código.'
  }
  if (erro.code === 'over_email_send_rate_limit' || erro.code === 'over_request_rate_limit' || erro.status === 429) {
    return 'Muitas tentativas. Espere alguns minutos e tente de novo.'
  }
  return `Não deu para entrar: ${erro.message}`
}
