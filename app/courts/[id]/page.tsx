'use client';

import AppLayout from '@/components/app-layout';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/hooks/use-app';
import { Booking } from '@/lib/types';
import { Star, MapPin, Clock, Users, Shield, ArrowLeft, Calendar as CalendarIcon, CheckCircle2, CreditCard } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { format, addHours, startOfHour, addDays } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function CourtDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { courts, user, addBooking } = useApp();
  const court = courts.find(c => c.id === id);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [duration, setDuration] = useState(1);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'google_pay'>('card');

  if (!court) {
    return (
      <AppLayout>
        <div className="flex h-[60vh] flex-col items-center justify-center">
          <h1 className="text-2xl font-bold">Court not found</h1>
          <button onClick={() => router.push('/courts')} className="mt-4 text-stone-900 underline">
            Back to courts
          </button>
        </div>
      </AppLayout>
    );
  }

  const timeSlots = Array.from({ length: 14 }, (_, i) => {
    const hour = i + 8; // 8 AM to 10 PM
    return format(new Date().setHours(hour, 0, 0, 0), 'HH:mm');
  });

  const handleBooking = () => {
    if (!user) {
      toast.error('Please sign in to book a court');
      router.push('/login');
      return;
    }

    if (!selectedTime) {
      toast.error('Please select a time slot');
      return;
    }

    const [hours, minutes] = selectedTime.split(':').map(Number);
    const startTime = new Date(selectedDate);
    startTime.setHours(hours, minutes, 0, 0);
    
    const endTime = addHours(startTime, duration);

    const booking = addBooking({
      courtId: court.id,
      userId: user.id,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      totalPrice: court.pricePerHour * duration,
      status: 'confirmed',
    });

    setLastBooking(booking);
    setIsBookingModalOpen(true);
  };

  return (
    <AppLayout>
      <div className="bg-white min-h-screen pb-24">
        {/* Header / Image Gallery */}
        <div className="relative h-[40vh] w-full overflow-hidden lg:h-[60vh]">
          <Image
            src={court.imageUrl}
            alt={court.name}
            fill
            className="object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 w-full p-8 text-white">
            <div className="mx-auto max-w-7xl">
              <button 
                onClick={() => router.back()}
                className="mb-6 flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <h1 className="font-display text-4xl font-bold sm:text-6xl">{court.name}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold">{court.rating}</span>
                  <span className="text-white/60">({court.reviewsCount} reviews)</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-5 w-5" />
                  <span>{court.location}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Left Column: Details */}
            <div className="lg:col-span-2">
              <section>
                <h2 className="text-2xl font-bold text-stone-900">About this court</h2>
                <p className="mt-4 text-lg leading-relaxed text-stone-600">
                  {court.description}
                </p>
              </section>

              <section className="mt-12">
                <h2 className="text-xl font-bold text-stone-900">Amenities</h2>
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {court.amenities.map(amenity => (
                    <div key={amenity} className="flex items-center gap-3 rounded-2xl bg-stone-50 p-4 text-stone-700">
                      <Shield className="h-5 w-5 text-stone-400" />
                      <span className="text-sm font-medium">{amenity}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-12">
                <h2 className="text-xl font-bold text-stone-900">Rules & Policies</h2>
                <ul className="mt-6 space-y-4 text-stone-600">
                  <li className="flex items-start gap-3">
                    <div className="mt-1 h-1.5 w-1.5 rounded-full bg-stone-900" />
                    <span>Non-marking basketball shoes only.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1 h-1.5 w-1.5 rounded-full bg-stone-900" />
                    <span>Cancellations must be made at least 24 hours in advance.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1 h-1.5 w-1.5 rounded-full bg-stone-900" />
                    <span>No food or sugary drinks on the court.</span>
                  </li>
                </ul>
              </section>
            </div>

            {/* Right Column: Booking Widget */}
            <div className="lg:sticky lg:top-24 h-fit">
              <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-xl shadow-stone-200/50">
                <div className="flex items-end justify-between mb-8">
                  <div>
                    <span className="text-3xl font-bold text-stone-900">${court.pricePerHour}</span>
                    <span className="text-stone-500"> / hour</span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-3">Select Date</label>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                      {[0, 1, 2, 3, 4, 5, 6].map(offset => {
                        const date = addDays(new Date(), offset);
                        const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                        return (
                          <button
                            key={offset}
                            onClick={() => setSelectedDate(date)}
                            className={cn(
                              "flex min-w-[64px] flex-col items-center rounded-2xl py-3 transition-all",
                              isSelected ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-600 hover:bg-stone-100"
                            )}
                          >
                            <span className="text-[10px] uppercase tracking-wider font-bold">{format(date, 'EEE')}</span>
                            <span className="text-lg font-bold">{format(date, 'd')}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-3">Available Times</label>
                    <div className="grid grid-cols-3 gap-2">
                      {timeSlots.map(time => (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={cn(
                            "rounded-xl py-2 text-sm font-medium transition-all",
                            selectedTime === time ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-600 hover:bg-stone-100"
                          )}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-3">Duration (Hours)</label>
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setDuration(Math.max(1, duration - 1))}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 hover:bg-stone-50"
                      >
                        -
                      </button>
                      <span className="text-lg font-bold w-4 text-center">{duration}</span>
                      <button 
                        onClick={() => setDuration(Math.min(4, duration + 1))}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 hover:bg-stone-50"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-3">Payment Method</label>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        onClick={() => setPaymentMethod('card')}
                        className={cn(
                          "flex items-center justify-between rounded-xl border p-3 transition-all",
                          paymentMethod === 'card' ? "border-stone-900 bg-stone-50 ring-1 ring-stone-900" : "border-stone-200 hover:border-stone-300"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <CreditCard className="h-5 w-5 text-stone-600" />
                          <span className="text-sm font-medium text-stone-900">Credit or Debit Card</span>
                        </div>
                        {paymentMethod === 'card' && <CheckCircle2 className="h-4 w-4 text-stone-900" />}
                      </button>
                      <button
                        onClick={() => setPaymentMethod('apple_pay')}
                        className={cn(
                          "flex items-center justify-between rounded-xl border p-3 transition-all",
                          paymentMethod === 'apple_pay' ? "border-stone-900 bg-stone-50 ring-1 ring-stone-900" : "border-stone-200 hover:border-stone-300"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-5 w-5 items-center justify-center rounded bg-black text-white text-[10px] font-bold"></div>
                          <span className="text-sm font-medium text-stone-900">Apple Pay</span>
                        </div>
                        {paymentMethod === 'apple_pay' && <CheckCircle2 className="h-4 w-4 text-stone-900" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100">
                    <div className="flex justify-between mb-4">
                      <span className="text-stone-500">Total</span>
                      <span className="text-xl font-bold text-stone-900">${court.pricePerHour * duration}</span>
                    </div>
                    <button
                      onClick={handleBooking}
                      className="w-full rounded-full bg-stone-900 py-4 text-base font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Reserve Now
                    </button>
                    <p className="mt-4 text-center text-xs text-stone-400">
                      You won&apos;t be charged yet.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBookingModalOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md rounded-[2.5rem] bg-white p-10 text-center shadow-2xl"
            >
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h2 className="font-display text-3xl font-bold text-stone-900">Booking Confirmed!</h2>
              <p className="mt-4 text-stone-500">
                Your reservation at <span className="font-bold text-stone-900">{court.name}</span> has been successfully placed.
              </p>
              
              <div className="mt-8 space-y-3 rounded-3xl bg-stone-50 p-6 text-left">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-400">Reference</span>
                  <span className="font-mono font-bold text-stone-900">#{lastBooking?.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-400">Date</span>
                  <span className="font-bold text-stone-900">{format(selectedDate, 'MMMM d, yyyy')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-400">Time</span>
                  <span className="font-bold text-stone-900">{selectedTime} ({duration}h)</span>
                </div>
                <div className="flex justify-between text-sm pt-3 border-t border-stone-200">
                  <span className="text-stone-400">Payment</span>
                  <span className="font-bold text-stone-900 capitalize">{paymentMethod.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-400">Total Paid</span>
                  <span className="font-bold text-stone-900">${court.pricePerHour * duration}</span>
                </div>
              </div>

              <button
                onClick={() => router.push('/dashboard')}
                className="mt-10 w-full rounded-full bg-stone-900 py-4 text-base font-bold text-white transition-transform hover:scale-[1.02]"
              >
                Go to My Bookings
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
