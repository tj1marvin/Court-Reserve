'use client';

import AppLayout from '@/components/app-layout';
import { ArrowRight, Star, MapPin, Clock, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'motion/react';
import Image from 'next/image';
import { MOCK_COURTS } from '@/lib/types';

export default function Home() {
  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-stone-900 py-24 text-white lg:py-32">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="https://picsum.photos/seed/basketball/1920/1080"
            alt="Basketball court"
            fill
            className="object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/50 to-stone-900" />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="font-display text-5xl font-bold tracking-tight sm:text-7xl"
            >
              Your Game. <br />
              <span className="text-stone-400">Your Schedule.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-6 text-lg text-stone-300 sm:text-xl"
            >
              Book premium basketball courts and gyms instantly. No more phone calls, no more waiting. Just pure basketball.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-10 flex flex-wrap gap-4"
            >
              <Link
                href="/courts"
                className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-stone-900 transition-transform hover:scale-105"
              >
                Find a Court
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                List Your Court
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            <div className="flex flex-col items-start">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-900">
                <Star className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-stone-900">Premium Facilities</h3>
              <p className="mt-2 text-stone-500">We partner with the best gyms to ensure you play on professional-grade hardwood.</p>
            </div>
            <div className="flex flex-col items-start">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-900">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-stone-900">Instant Booking</h3>
              <p className="mt-2 text-stone-500">Real-time availability means you can secure your spot in seconds, anytime, anywhere.</p>
            </div>
            <div className="flex flex-col items-start">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-900">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-stone-900">Secure Payments</h3>
              <p className="mt-2 text-stone-500">Worry-free transactions with our encrypted payment system and clear refund policies.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courts */}
      <section className="py-24 bg-stone-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">Featured Courts</h2>
              <p className="mt-4 text-lg text-stone-500">The most popular spots in your area this week.</p>
            </div>
            <Link href="/courts" className="hidden sm:flex items-center gap-2 text-sm font-semibold text-stone-900 hover:underline">
              View all courts <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_COURTS.slice(0, 3).map((court, index) => (
              <motion.div
                key={court.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative overflow-hidden rounded-3xl bg-white shadow-sm transition-all hover:shadow-xl"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <Image
                    src={court.imageUrl}
                    alt={court.name}
                    width={800}
                    height={600}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-stone-900">{court.name}</h3>
                    <div className="flex items-center gap-1 text-sm font-medium text-stone-900">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      {court.rating}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-sm text-stone-500">
                    <MapPin className="h-4 w-4" />
                    {court.location}
                  </div>
                  <div className="mt-6 flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-lg font-bold text-stone-900">${court.pricePerHour}</span>
                      <span className="text-stone-500"> / hour</span>
                    </div>
                    <Link
                      href={`/courts/${court.id}`}
                      className="rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-stone-900 px-8 py-20 text-center text-white sm:px-16">
            <div className="relative z-10 mx-auto max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">Ready to hit the court?</h2>
              <p className="mt-6 text-lg text-stone-400">
                Join thousands of players who use CourtReserve to find their next game. Sign up now and get 10% off your first booking.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <Link
                  href="/login"
                  className="rounded-full bg-white px-8 py-4 text-base font-semibold text-stone-900 transition-transform hover:scale-105"
                >
                  Get Started
                </Link>
                <Link
                  href="/courts"
                  className="rounded-full border border-white/20 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Browse Courts
                </Link>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-stone-800/50 blur-3xl" />
            <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-stone-800/50 blur-3xl" />
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
