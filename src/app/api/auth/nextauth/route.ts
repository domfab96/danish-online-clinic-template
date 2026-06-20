import NextAuth, { type NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

/**
 * Mock user store — replace with a real database query in production.
 * Passwords must be hashed (bcrypt) in production; this is demo-only.
 */
const MOCK_USERS = [
  {
    id: 'usr_001',
    name: 'Mette Andersen',
    email: 'test@sundhed.dk',
    password: 'password', // ← never store plaintext in production
    role: 'patient' as const,
    cpr: '010190-1234',
  },
  {
    id: 'usr_002',
    name: 'Dr. Lars Sørensen',
    email: 'lars@sundhed.dk',
    password: 'password',
    role: 'doctor' as const,
    cpr: '150575-5678',
  },
];

export const authOptions: NextAuthOptions = {
  // ---------------------------------------------------------------------------
  // Session strategy
  // ---------------------------------------------------------------------------
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 }, // 8-hour session

  // ---------------------------------------------------------------------------
  // Custom pages
  // ---------------------------------------------------------------------------
  pages: {
    signIn: '/login',
    error: '/login',
  },

  // ---------------------------------------------------------------------------
  // Providers
  // ---------------------------------------------------------------------------
  providers: [
    /**
     * Standard email + password provider.
     * Swap the mock lookup for a real DB call (Prisma, Drizzle, etc.).
     */
    CredentialsProvider({
      id: 'credentials',
      name: 'Email & Password',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = MOCK_USERS.find(
          (u) =>
            u.email === credentials.email &&
            u.password === credentials.password, // use bcrypt.compare() in prod
        );

        if (!user) return null;

        return {
          id:    user.id,
          name:  user.name,
          email: user.email,
          role:  user.role,
        };
      },
    }),

    /**
     * Mock MitID / NemID provider.
     * In production, replace with a real OAuth2/OIDC provider pointed at:
     *   https://pp.mitid.dk (pre-production) or https://mitid.dk (production)
     * and registered with Digitaliseringsstyrelsen.
     */
    CredentialsProvider({
      id: 'mitid',
      name: 'MitID',
      credentials: {
        mitidToken: { label: 'MitID Token', type: 'text' },
      },
      async authorize(credentials) {
        // In production: validate the token with the MitID broker
        if (credentials?.mitidToken === 'mock-mitid-token') {
          return {
            id:    'usr_mitid_001',
            name:  'MitID Bruger',
            email: 'mitid@sundhed.dk',
            role:  'patient' as const,
          };
        }
        return null;
      },
    }),
  ],

  // ---------------------------------------------------------------------------
  // Callbacks — extend JWT and Session with custom fields
  // ---------------------------------------------------------------------------
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id;
        token.role = (user as typeof MOCK_USERS[0]).role;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as typeof session.user & { id: string; role: string }).id   = token.id as string;
        (session.user as typeof session.user & { id: string; role: string }).role = token.role as string;
      }
      return session;
    },
  },

  // ---------------------------------------------------------------------------
  // Security
  // ---------------------------------------------------------------------------
  secret: process.env.NEXTAUTH_SECRET,

  debug: process.env.NODE_ENV === 'development',
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
