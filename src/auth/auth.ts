import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { LibsqlDialect } from '@libsql/kysely-libsql';

export const ALLOWED_EMAIL_DOMAIN = process.env.ALLOWED_EMAIL_DOMAIN ?? 'witly.digital';

const dialect = new LibsqlDialect({
  // Sem DATABASE_URL (Turso) configurada, cai para um arquivo SQLite local —
  // útil para rodar o wizard localmente antes de provisionar o Turso, mas
  // não serve para produção na Vercel (filesystem efêmero).
  url: process.env.DATABASE_URL || 'file:local.db',
  authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
});

export const auth = betterAuth({
  database: { dialect, type: 'sqlite' },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      // Restringe o login à Google Workspace do domínio: better-auth valida o
      // claim `hd` do id token do Google e rejeita o sign-in antes de criar
      // sessão quando o claim não bate. Enforcement primário (ver também a
      // checagem redundante em middleware.ts e wizard/layout.tsx).
      hd: ALLOWED_EMAIL_DOMAIN,
    },
  },
  plugins: [nextCookies()],
});
