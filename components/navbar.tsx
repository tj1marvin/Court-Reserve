'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, Calendar, User, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useApp } from '@/hooks/use-app';
import { motion, AnimatePresence } from 'motion/react';

export function Navbar() {
  const pathname = usePathname();
  const { user, setUser } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navItems = [
    { name: 'Courts', href: '/courts', icon: Trophy },
    { name: 'My Bookings', href: '/dashboard', icon: Calendar },
  ];

  const handleLogout = () => {
    setUser(null);
    setIsUserMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-stone-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-white">
                <Trophy className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight">CourtReserve</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="flex items-center gap-8">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-stone-900",
                    pathname === item.href ? "text-stone-900" : "text-stone-500"
                  )}
                >
                  {item.name}
                </Link>
              ))}
              
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 rounded-full bg-stone-50 p-1 pr-3 transition-all hover:bg-stone-100"
                  >
                    <div className="h-8 w-8 rounded-full bg-stone-900 flex items-center justify-center text-white text-xs font-bold">
                      {user.name[0].toUpperCase()}
                    </div>
                    <span className="text-sm font-bold text-stone-900">{user.name}</span>
                  </button>

                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setIsUserMenuOpen(false)} 
                        />
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl bg-white p-2 shadow-xl ring-1 ring-stone-200 z-20"
                        >
                          <div className="px-3 py-2 mb-2 border-b border-stone-100">
                            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Account</p>
                            <p className="text-sm font-bold text-stone-900 truncate">{user.email}</p>
                          </div>
                          
                          {user.role === 'admin' && (
                            <Link
                              href="/admin"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-stone-900 hover:bg-stone-50 transition-colors"
                            >
                              <LayoutDashboard className="h-4 w-4 text-stone-400" />
                              Admin Panel
                            </Link>
                          )}
                          
                          <Link
                            href="/dashboard"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-stone-900 hover:bg-stone-50 transition-colors"
                          >
                            <Calendar className="h-4 w-4 text-stone-400" />
                            My Bookings
                          </Link>

                          <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors mt-2"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="rounded-full bg-stone-900 px-6 py-2.5 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-500"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-stone-100 bg-white"
          >
            <div className="space-y-1 px-2 pb-3 pt-2">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-base font-bold transition-all",
                    pathname === item.href
                      ? "bg-stone-900 text-white"
                      : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              ))}

              {user ? (
                <div className="mt-4 border-t border-stone-100 pt-4">
                  <div className="px-4 py-2 mb-2">
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Account</p>
                    <p className="text-sm font-bold text-stone-900 truncate">{user.email}</p>
                  </div>
                  
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-base font-bold text-stone-900 hover:bg-stone-50 transition-all"
                    >
                      <LayoutDashboard className="h-5 w-5 text-stone-400" />
                      Admin Panel
                    </Link>
                  )}
                  
                  <Link
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-base font-bold text-stone-900 hover:bg-stone-50 transition-all"
                  >
                    <Calendar className="h-5 w-5 text-stone-400" />
                    My Bookings
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-base font-bold text-red-600 hover:bg-red-50 transition-all mt-2"
                  >
                    <LogOut className="h-5 w-5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="mt-4 block rounded-full bg-stone-900 px-4 py-4 text-center text-base font-bold text-white shadow-lg"
                >
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
