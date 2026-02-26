'use client';

import Link from 'next/link';
import { AppProvider } from '@/hooks/use-app';
import { Navbar } from '@/components/navbar';
import { motion } from 'motion/react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <motion.main 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1"
        >
          {children}
        </motion.main>
        <footer className="border-t border-stone-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              <div className="col-span-1 md:col-span-2">
                <span className="font-display text-xl font-bold tracking-tight">CourtReserve</span>
                <p className="mt-4 max-w-xs text-sm text-stone-500">
                  The easiest way to find and book premium basketball courts in your city. Join the community of ballers today.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Platform</h3>
                <ul className="mt-4 space-y-2 text-sm text-stone-500">
                  <li><Link href="/courts" className="hover:text-stone-900">Find Courts</Link></li>
                  <li><Link href="/pricing" className="hover:text-stone-900">Pricing</Link></li>
                  <li><Link href="/mobile" className="hover:text-stone-900">Mobile App</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Support</h3>
                <ul className="mt-4 space-y-2 text-sm text-stone-500">
                  <li><Link href="/help" className="hover:text-stone-900">Help Center</Link></li>
                  <li><Link href="/contact" className="hover:text-stone-900">Contact Us</Link></li>
                  <li><Link href="/privacy" className="hover:text-stone-900">Privacy Policy</Link></li>
                </ul>
              </div>
            </div>
            <div className="mt-12 border-t border-stone-100 pt-8 text-center text-sm text-stone-400">
              © {new Date().getFullYear()} CourtReserve. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </AppProvider>
  );
}
