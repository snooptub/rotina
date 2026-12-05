import { Link } from 'react-router-dom'
import { buttonClass } from '../lib/buttonStyles.ts'

export function NotFoundPage() {
  return (
    <div className="mx-auto grid max-w-lg gap-4 py-16 text-center">
      <p className="text-sm font-semibold tracking-wide text-leaf uppercase">404</p>
      <h1 className="font-serif text-4xl">Esta página não existe</h1>
      <p className="text-muted">O endereço não corresponde a nenhuma tela do Rotina.</p>
      <div>
        <Link to="/habitos" className={buttonClass('primary')}>
          Voltar aos hábitos
        </Link>
      </div>
    </div>
  )
}
