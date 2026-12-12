import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Diz ao app se há alguém logado.
// `carregando` fica true até o Supabase responder se existe uma sessão salva.
export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    // Dispara logo de cara (INITIAL_SESSION) e depois a cada entrada,
    // saída ou renovação do token. Não chame outras funções do Supabase
    // com await aqui dentro: a documentação avisa que pode travar.
    const { data } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      setSession(novaSessao)
      setCarregando(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  return { session, carregando }
}
