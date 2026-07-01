import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';

/**
 * Checagem rápida (sem round-trip ao banco) só para redirecionar visitantes
 * sem sessão para /login antes de renderizar qualquer coisa do wizard. A
 * checagem autoritativa (sessão válida + domínio @witly.digital) acontece em
 * wizard/layout.tsx e na rota do proxy de webhook, que consultam o banco.
 */
export async function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/wizard/:path*'],
};
