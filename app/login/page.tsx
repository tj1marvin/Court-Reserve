'use client';

import AppLayout from '@/components/app-layout';
import { useApp } from '@/hooks/use-app';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Trophy, Mail, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock login
    const role = email.includes('admin') ? 'admin' : 'user';
    setUser({
      id: Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0],
      email: email,
      role: role as any,
    });
    router.push('/');
  };

  return (
    <AppLayout>
      <div className="flex min-h-[80vh] items-center justify-center bg-stone-50 px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-white">
              <Trophy className="h-6 w-6" />
            </div>
            <h2 className="mt-6 font-display text-3xl font-bold tracking-tight text-stone-900">Welcome back</h2>
            <p className="mt-2 text-stone-500">Sign in to your account to manage your bookings.</p>
          </div>

          <div className="mt-10 rounded-[2.5rem] bg-white p-8 shadow-xl shadow-stone-200/50 sm:p-10">
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-stone-900">Email address</label>
                <div className="relative mt-2">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 py-3 pl-12 pr-4 text-sm focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
                  />
                </div>
                <p className="mt-1 text-[10px] text-stone-400 uppercase tracking-wider">Tip: use &apos;admin@test.com&apos; for admin role</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-900">Password</label>
                <div className="relative mt-2">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 py-3 pl-12 pr-4 text-sm focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input type="checkbox" className="h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900" />
                  <label className="ml-2 text-sm text-stone-600">Remember me</label>
                </div>
                <a href="#" className="text-sm font-semibold text-stone-900 hover:underline">Forgot password?</a>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 py-4 text-base font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Sign In
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-stone-500">
                Don&apos;t have an account?{' '}
                <a href="#" className="font-bold text-stone-900 hover:underline">Sign up for free</a>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
