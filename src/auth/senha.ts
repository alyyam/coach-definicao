// Regras do login com senha e da troca de senha.

export const SENHA_MIN = 8

/** Confere a nova senha antes de mandar ao Supabase. Devolve a mensagem de erro, ou null se está ok. */
export function erroNovaSenha(senha: string, confirmacao: string): string | null {
  if (senha === '') return 'Digite a nova senha.'
  if (senha.length < SENHA_MIN) return `A senha precisa ter pelo menos ${SENHA_MIN} caracteres (tem ${senha.length}).`
  if (confirmacao !== senha) return 'As duas senhas não estão iguais. Digite de novo.'
  return null
}

/** Erro devolvido pelo Supabase (só os campos que usamos). */
export type ErroSupabase = { code?: string; status?: number; message: string }

function muitasTentativas(erro: ErroSupabase): boolean {
  return erro.code === 'over_email_send_rate_limit' || erro.code === 'over_request_rate_limit' || erro.status === 429
}

/** Erro ao entrar com e-mail e senha. */
export function mensagemErroEntrar(erro: ErroSupabase): string {
  if (erro.code === 'invalid_credentials' || /invalid login credentials/i.test(erro.message)) {
    return 'E-mail ou senha errados. Se você ainda não criou uma senha, entre pelo link e crie na aba Progresso.'
  }
  if (erro.code === 'email_not_confirmed') return 'Seu e-mail ainda não foi confirmado. Entre pelo link do e-mail.'
  if (muitasTentativas(erro)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.'
  return `Não deu para entrar: ${erro.message}`
}

/** Erro ao enviar o link por e-mail. */
export function mensagemErroLink(erro: ErroSupabase): string {
  if (muitasTentativas(erro)) return 'Muitos e-mails em pouco tempo. Espere alguns minutos e tente de novo.'
  return `Não deu para enviar o e-mail: ${erro.message}`
}

/** Erro ao definir ou trocar a senha. */
export function mensagemErroTrocar(erro: ErroSupabase): string {
  if (erro.code === 'same_password') return 'Essa já é a sua senha atual. Escolha uma diferente.'
  if (erro.code === 'weak_password') return 'Senha fraca demais. Use uma mais longa, misturando letras e números.'
  if (erro.code === 'reauthentication_needed' || erro.code === 'session_not_found' || /session missing/i.test(erro.message)) {
    return 'Por segurança, saia e entre de novo pelo link do e-mail antes de trocar a senha.'
  }
  if (muitasTentativas(erro)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.'
  return `Não deu para salvar a senha: ${erro.message}`
}
