'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Loader2 } from 'lucide-react';

// Agar src/schemas/signInSchema.ts pehle se bana hai toh use import kar sakte ho
const signInSchema = z.object({
  identifier: z.string().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

export default function SignInPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof signInSchema>) => {
    setIsSubmitting(true);
    setErrorMessage('');

    const result = await signIn('credentials', {
      redirect: false,
      identifier: data.identifier,
      password: data.password,
    });

    setIsSubmitting(false);

    if (result?.error) {
      if (result.error === 'CredentialsSignin') {
        setErrorMessage('Incorrect username/email or password');
      } else {
        setErrorMessage(result.error);
      }
      return;
    }

    if (result?.url) {
      router.replace('/dashboard');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-950 text-white px-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome Back
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            Sign in to continue your anonymous adventure
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Email or Username */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Email / Username
            </label>
            <input
              type="text"
              placeholder="you@example.com or vivek_dev"
              {...form.register('identifier')}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-md focus:outline-none focus:border-cyan-400"
            />
            {form.formState.errors.identifier && (
              <p className="text-xs text-red-400 mt-1">
                {form.formState.errors.identifier.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              {...form.register('password')}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-md focus:outline-none focus:border-cyan-400"
            />
            {form.formState.errors.password && (
              <p className="text-xs text-red-400 mt-1">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          {errorMessage && (
            <p className="text-sm text-red-400 text-center">{errorMessage}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-md transition flex justify-center items-center disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400">
          Not a member yet?{' '}
          <Link href="/sign-up" className="text-cyan-400 hover:underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}