import { Logo } from '../components/brand/Logo.tsx'

const steps = [
  'Crie um projeto em supabase.com.',
  'No SQL Editor, cole e execute o arquivo supabase/schema.sql.',
  'Em Authentication, deixe o provedor de e-mail ativo. Para entrar logo após o cadastro, desative a confirmação de e-mail.',
  'Em Project Settings → API, copie a URL do projeto e a chave anon (publicável).',
  'Crie um arquivo .env na raiz, a partir de .env.example, e reinicie o npm run dev.',
]

export function ConfigPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-8 px-4 py-12 sm:px-6">
      <Logo />
      <div className="grid gap-3">
        <p className="text-sm font-semibold tracking-wide text-leaf uppercase">Configuração</p>
        <h1 className="font-serif text-4xl sm:text-5xl">O Rotina ainda não está ligado a um banco.</h1>
        <p className="text-lg text-muted">
          A interface abre sem credenciais para não quebrar. Os hábitos, os registros e o login passam a
          funcionar quando o Supabase estiver configurado.
        </p>
      </div>
      <ol className="grid gap-3">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3 rounded-2xl border border-line bg-card px-4 py-3">
            <span className="font-serif text-xl text-leaf">{index + 1}</span>
            <p>{step}</p>
          </li>
        ))}
      </ol>
      <pre className="overflow-auto rounded-2xl bg-ink px-4 py-4 text-sm break-all whitespace-pre-wrap text-paper">
        {`VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica`}
      </pre>
      <p className="text-sm text-muted">
        Use só a chave anon/publicável. A chave service_role ignora as regras de segurança e não pode
        entrar neste projeto.
      </p>
    </main>
  )
}
