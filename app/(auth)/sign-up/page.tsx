'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDebounceCallback } from 'usehooks-ts';
import axios, { AxiosError } from 'axios';
import { Loader2 } from 'lucide-react';
import { signUpSchema } from '@/schemas/signUpSchema';

export default function SignUpPage() {
  const [username, setUsername] = useState('');
  const [usernameMessage, setUsernameMessage] = useState('');
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Har keystroke par API hit na ho, isliye 300ms ka wait (Debouncing)
  const debounced = useDebounceCallback(setUsername, 300);
  const router = useRouter();

  // React Hook Form + Zod validation
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  // Live username check
  useEffect(() => {
    const checkUsernameUnique = async () => {
      if (username) {
        setIsCheckingUsername(true);
        setUsernameMessage('');
        try {
          const response = await axios.get(
            `/api/check-username-unique?username=${username}`
          );
          setUsernameMessage(response.data.message);
        } catch (error) {
          const axiosError = error as AxiosError<{ message: string }>;
          setUsernameMessage(
            axiosError.response?.data.message ?? 'Error checking username'
          );
        } finally {
          setIsCheckingUsername(false);
        }
      }
    };
    checkUsernameUnique();
  }, [username]);

  // Form submit handler
  const onSubmit = async (data: z.infer<typeof signUpSchema>) => {
    setIsSubmitting(true);
    setFormError('');
    try {
      await axios.post('/api/sign-up', data);
      // Sign-up success hone par OTP verify page par bhejo
      router.replace(`/verification/${data.username}`);
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      setFormError(
        axiosError.response?.data.message ??
          'Error signing up. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-950 text-white px-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Join Mystery Message
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            Sign up to start your anonymous adventure
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium mb-1">Username</label>
            <input
              type="text"
              placeholder="vivek_dev"
              {...form.register('username', {
                onChange: (e) => debounced(e.target.value),
              })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-md focus:outline-none focus:border-cyan-400"
            />
            {isCheckingUsername && (
              <Loader2 className="animate-spin h-4 w-4 mt-1 text-slate-400" />
            )}
            {usernameMessage && (
              <p
                className={`text-xs mt-1 ${
                  usernameMessage === 'Username is unique'
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}
              >
                {usernameMessage}
              </p>
            )}
            {form.formState.errors.username && (
              <p className="text-xs text-red-400 mt-1">
                {form.formState.errors.username.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              {...form.register('email')}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-md focus:outline-none focus:border-cyan-400"
            />
            {form.formState.errors.email && (
              <p className="text-xs text-red-400 mt-1">
                {form.formState.errors.email.message}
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

          {formError && (
            <p className="text-sm text-red-400 text-center">{formError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-md transition flex justify-center items-center disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </>
            ) : (
              'Sign Up'
            )}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400">
          Already a member?{' '}
          <Link href="/sign-in" className="text-cyan-400 hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}