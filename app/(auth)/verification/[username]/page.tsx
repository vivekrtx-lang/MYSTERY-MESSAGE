'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import axios, { AxiosError } from 'axios';
import { Loader2 } from 'lucide-react';

// Agar src/schemas/verifySchema.ts pehle se bana hai toh use import kar sakte ho
const verifySchema = z.object({
  code: z.string().length(6, 'Verification code must be 6 digits'),
});

export default function VerifyAccountPage() {
  const router = useRouter();
  const params = useParams<{ username: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const form = useForm<z.infer<typeof verifySchema>>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      code: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof verifySchema>) => {
    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await axios.post('/api/verify-code', {
        username: params.username,
        code: data.code,
      });

      setSuccessMessage(response.data.message);
      // Verify hote hi sign-in page par bhej do
      router.replace('/sign-in');
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      setErrorMessage(
        axiosError.response?.data.message ??
          'Verification failed. Please check the code and try again.'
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
            Verify Your Account
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            Enter the 6-digit verification code sent to your email
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Verification Code
            </label>
            <input
              type="text"
              placeholder="123456"
              maxLength={6}
              {...form.register('code')}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-md focus:outline-none focus:border-cyan-400 tracking-widest text-center text-lg"
            />
            {form.formState.errors.code && (
              <p className="text-xs text-red-400 mt-1">
                {form.formState.errors.code.message}
              </p>
            )}
          </div>

          {errorMessage && (
            <p className="text-sm text-red-400 text-center">{errorMessage}</p>
          )}
          {successMessage && (
            <p className="text-sm text-green-400 text-center">
              {successMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-md transition flex justify-center items-center disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              'Verify Account'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}