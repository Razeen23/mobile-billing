'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Input } from '@retail-pos/ui';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import type { ApiResponse, LoginResponse } from '@retail-pos/types';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = loginSchema.extend({
  storeName: z.string().min(2, 'Store name is required'),
  ownerName: z.string().min(2, 'Your name is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', storeName: '', ownerName: '' },
  });

  const onLogin = async (data: LoginForm) => {
    try {
      setError('');
      const res = await api<ApiResponse<LoginResponse>>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setAuth(res.data);
      router.push('/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    }
  };

  const onRegister = async (data: RegisterForm) => {
    try {
      setError('');
      const res = await api<ApiResponse<LoginResponse>>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setAuth(res.data);
      router.push('/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Retail POS</h1>
          <p className="mt-2 text-zinc-500">The simplest retail operating system</p>
        </div>

        <div className="mb-6 flex rounded-2xl bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-colors ${
              mode === 'login' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-colors ${
              mode === 'register' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500'
            }`}
          >
            Create Store
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        {mode === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(onLogin)} className="flex flex-col gap-4">
            <Input label="Email" type="email" {...loginForm.register('email')} error={loginForm.formState.errors.email?.message} />
            <Input label="Password" type="password" {...loginForm.register('password')} error={loginForm.formState.errors.password?.message} />
            <Button type="submit" size="xl" loading={loginForm.formState.isSubmitting} className="w-full">
              Sign In
            </Button>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(onRegister)} className="flex flex-col gap-4">
            <Input label="Store Name" {...registerForm.register('storeName')} error={registerForm.formState.errors.storeName?.message} />
            <Input label="Your Name" {...registerForm.register('ownerName')} error={registerForm.formState.errors.ownerName?.message} />
            <Input label="Email" type="email" {...registerForm.register('email')} error={registerForm.formState.errors.email?.message} />
            <Input label="Password" type="password" {...registerForm.register('password')} error={registerForm.formState.errors.password?.message} />
            <Button type="submit" size="xl" loading={registerForm.formState.isSubmitting} className="w-full">
              Create Store
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-zinc-500">
          <Link href="/" className="text-zinc-700 underline">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
