import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/dbConnect';
import UserModel from '@/models/user.model';

export const authOptions: NextAuthOptions = {
  // 1. PROVIDERS: Batata hai user login kaise karega (Email/Password, Google, GitHub, etc.)
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      // authorize() tab chalta hai jab frontend se signIn('credentials', ...) call hota hai
      async authorize(credentials: any): Promise<any> {
        await dbConnect();
        try {
          // MongoDB $or: chahe email match kare YA username match kare, user le aao
          const user = await UserModel.findOne({
            $or: [
              { email: credentials.identifier },
              { username: credentials.identifier },
            ],
          });

          if (!user) {
            throw new Error('No user found with this email');
          }

          // Unverified user ko login nahi karne denge
          if (!user.isVerified) {
            throw new Error('Please verify your account before logging in');
          }

          // Plain password (user ne jo type kiya) vs Hashed password (DB mein jo save hai)
          const isPasswordCorrect = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (isPasswordCorrect) {
            // Return kiya hua 'user' object seedha neeche jwt({ token, user }) mein jata hai
            return user;
          } else {
            throw new Error('Incorrect password');
          }
        } catch (err: any) {
          throw new Error(err);
        }
      },
    }),
  ],

  // 2. CALLBACKS: Login ke baad token aur session mein apna custom data daalne ke liye
  callbacks: {
    async jwt({ token, user }) {
      // 'user' sirf login ke time pehli baar milta hai
      if (user) {
        token._id = user._id?.toString(); // ObjectId ko string bana kar token mein rakha
        token.isVerified = user.isVerified;
        token.isAcceptingMessages = user.isAcceptingMessages;
        token.username = user.username;
      }
      return token; // Yeh token encrypt hokar browser cookie mein save ho jata hai
    },
    async session({ session, token }) {
      // Har baar jab app session maangta hai, token se data session.user mein copy hota hai
      if (token) {
        session.user._id = token._id;
        session.user.isVerified = token.isVerified;
        session.user.isAcceptingMessages = token.isAcceptingMessages;
        session.user.username = token.username;
      }
      return session;
    },
  },

  // 3. PAGES: NextAuth ka default login UI overwrite karke apna page batana
  pages: {
    signIn: '/sign-in',
  },

  // 4. SESSION: Database sessions ki jagah JWT (stateless cookie) use karna
  session: {
    strategy: 'jwt',
  },

  // 5. SECRET: JWT token sign/verify karne ki secret key (.env se)
  secret: process.env.NEXTAUTH_SECRET,
};