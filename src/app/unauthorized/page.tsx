import Link from 'next/link';
import { ALLOWED_EMAIL_DOMAIN } from '@/auth/auth';

export default function UnauthorizedPage() {
  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Acesso não autorizado</h1>
        <p>
          Sua conta não pertence ao domínio <strong>@{ALLOWED_EMAIL_DOMAIN}</strong>.
          Entre com uma conta autorizada para acessar o portal.
        </p>
        <Link className="btn btn-primary" style={{ justifyContent: 'center', width: '100%' }} href="/login">
          Voltar para o login
        </Link>
      </div>
    </div>
  );
}
