import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ALLOWED_EMAIL_DOMAIN, auth } from '@/auth/auth';

export default async function WizardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/login');
  if (!session.user.email.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) redirect('/unauthorized');

  return <>{children}</>;
}
