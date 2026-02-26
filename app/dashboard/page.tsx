'use client';

import AppLayout from '@/components/app-layout';
import { useApp } from '@/hooks/use-app';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  CreditCard, 
  ChevronRight, 
  AlertCircle, 
  ArrowRight, 
  Edit2, 
  Trash2, 
  X, 
  Check,
  AlertTriangle
} from 'lucide-react';
import { format, isAfter, parseISO, addHours, isWithinInterval, startOfHour, addMinutes } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Booking, Court } from '@/lib/types';
import { toast } from 'sonner';

export default function DashboardPage() {
  const { user, bookings, courts, cancelBooking, updateBooking } = useApp();
  const router = useRouter();

  // Modal States
  const [isModifyModalOpen, setIsModifyModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Form States for Modification
  const [modDate, setModDate] = useState('');
  const [modTime, setModTime] = useState('');
  const [modCourtId, setModCourtId] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  if (!user) return null;

  const userBookings = bookings
    .filter(b => b.userId === user.id)
    .sort((a, b) => parseISO(b.startTime).getTime() - parseISO(a.startTime).getTime());

  const upcomingBookings = userBookings.filter(b => b.status === 'confirmed' && isAfter(parseISO(b.startTime), new Date()));
  const pastBookings = userBookings.filter(b => b.status !== 'confirmed' || !isAfter(parseISO(b.startTime), new Date()));

  const handleOpenModify = (booking: Booking) => {
    setSelectedBooking(booking);
    setModDate(format(parseISO(booking.startTime), 'yyyy-MM-dd'));
    setModTime(format(parseISO(booking.startTime), 'HH:mm'));
    setModCourtId(booking.courtId);
    setIsModifyModalOpen(true);
  };

  const handleOpenCancel = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsCancelModalOpen(true);
  };

  const handleModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    const start = parseISO(`${modDate}T${modTime}`);
    const end = addHours(start, 1); // Assuming 1 hour bookings for simplicity

    // Overlap validation
    const hasOverlap = bookings.some(b => {
      if (b.id === selectedBooking.id || b.courtId !== modCourtId || b.status === 'cancelled') return false;
      const bStart = parseISO(b.startTime);
      const bEnd = parseISO(b.endTime);
      return (
        isWithinInterval(start, { start: bStart, end: bEnd }) ||
        isWithinInterval(end, { start: bStart, end: bEnd }) ||
        (start <= bStart && end >= bEnd)
      );
    });

    if (hasOverlap) {
      toast.error('This court is already booked for the selected time slot.');
      return;
    }

    updateBooking(selectedBooking.id, {
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      courtId: modCourtId
    });
    setIsModifyModalOpen(false);
  };

  const confirmCancel = () => {
    if (selectedBooking) {
      cancelBooking(selectedBooking.id);
      setIsCancelModalOpen(false);
    }
  };

  return (
    <AppLayout>
      <div className="bg-stone-50 min-h-screen py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-4xl font-bold tracking-tight text-stone-900">My Bookings</h1>
              <p className="mt-2 text-stone-500">Manage your upcoming games and view your history.</p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/courts"
                className="rounded-full bg-stone-900 px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105"
              >
                Book New Court
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-12">
              {/* Upcoming Bookings Table */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <h2 className="text-lg font-bold text-stone-900">Upcoming Games</h2>
                  </div>
                </div>
                
                <div className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-stone-100 bg-stone-50/50">
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Date</th>
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Court</th>
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Time</th>
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Status</th>
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {upcomingBookings.length > 0 ? (
                          upcomingBookings.map((booking) => {
                            const court = courts.find(c => c.id === booking.courtId);
                            return (
                              <tr key={booking.id} className="group hover:bg-stone-50/50 transition-colors">
                                <td className="px-6 py-4">
                                  <p className="text-sm font-bold text-stone-900">
                                    {format(parseISO(booking.startTime), 'MMM d, yyyy')}
                                  </p>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 overflow-hidden rounded-lg relative">
                                      <Image src={court?.imageUrl || ''} alt="" fill className="object-cover" />
                                    </div>
                                    <p className="text-sm font-bold text-stone-900">{court?.name}</p>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <p className="text-sm text-stone-600">
                                    {format(parseISO(booking.startTime), 'HH:mm')} - {format(parseISO(booking.endTime), 'HH:mm')}
                                  </p>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                                    <Check className="h-3 w-3" />
                                    Confirmed
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => handleOpenModify(booking)}
                                      className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-all"
                                      title="Modify Booking"
                                    >
                                      <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => handleOpenCancel(booking)}
                                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                      title="Cancel Booking"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-6 py-12 text-center">
                              <Calendar className="mx-auto h-8 w-8 text-stone-200" />
                              <p className="mt-2 text-sm text-stone-500 font-medium">No upcoming bookings found.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              {/* Past & Cancelled */}
              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="h-2 w-2 rounded-full bg-stone-300" />
                  <h2 className="text-lg font-bold text-stone-900">Past & Cancelled</h2>
                </div>
                
                <div className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white opacity-70">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-stone-100 bg-stone-50/50">
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Date</th>
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Court</th>
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-stone-400">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {pastBookings.map((booking) => {
                          const court = courts.find(c => c.id === booking.courtId);
                          return (
                            <tr key={booking.id}>
                              <td className="px-6 py-4">
                                <p className="text-sm font-medium text-stone-600">
                                  {format(parseISO(booking.startTime), 'MMM d, yyyy')}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-sm font-medium text-stone-900">{court?.name}</p>
                              </td>
                              <td className="px-6 py-4">
                                <span className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                                  booking.status === 'cancelled' ? "bg-red-50 text-red-600" : "bg-stone-100 text-stone-500"
                                )}>
                                  {booking.status === 'cancelled' ? 'Cancelled' : 'Completed'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>

            {/* Sidebar Stats */}
            <aside className="space-y-6">
              <div className="rounded-[2.5rem] bg-stone-900 p-8 text-white shadow-xl shadow-stone-900/20">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Player Profile</h3>
                <div className="mt-6 flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-stone-800 flex items-center justify-center font-bold text-2xl border border-stone-700">
                    {user.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-lg">{user.name}</p>
                    <p className="text-xs text-stone-400">{user.email}</p>
                  </div>
                </div>
                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-stone-800 pt-8">
                  <div>
                    <p className="text-3xl font-bold">{userBookings.filter(b => b.status === 'confirmed').length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Total Games</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{upcomingBookings.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Upcoming</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[2.5rem] border border-stone-200 bg-white p-8">
                <h3 className="font-bold text-stone-900">Quick Actions</h3>
                <div className="mt-6 space-y-3">
                  <Link
                    href="/courts"
                    className="flex items-center justify-between w-full rounded-2xl border border-stone-100 p-4 text-sm font-bold text-stone-900 hover:bg-stone-50 transition-all"
                  >
                    Find a Court
                    <ChevronRight className="h-4 w-4 text-stone-400" />
                  </Link>
                  <button className="flex items-center justify-between w-full rounded-2xl border border-stone-100 p-4 text-sm font-bold text-stone-900 hover:bg-stone-50 transition-all">
                    Contact Support
                    <ChevronRight className="h-4 w-4 text-stone-400" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Modify Booking Modal */}
      <AnimatePresence>
        {isModifyModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModifyModalOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg overflow-hidden rounded-[2.5rem] bg-white p-8 shadow-2xl sm:p-10"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-stone-900">Modify Booking</h2>
                  <p className="text-sm text-stone-500 mt-1">Update your game details below.</p>
                </div>
                <button
                  onClick={() => setIsModifyModalOpen(false)}
                  className="rounded-full p-2 hover:bg-stone-100 transition-colors"
                >
                  <X className="h-6 w-6 text-stone-400" />
                </button>
              </div>

              <form onSubmit={handleModifySubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-stone-900 mb-2">Select Court</label>
                  <select
                    value={modCourtId}
                    onChange={(e) => setModCourtId(e.target.value)}
                    className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
                    required
                  >
                    {courts.map(court => (
                      <option key={court.id} value={court.id}>{court.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Date</label>
                    <input
                      type="date"
                      value={modDate}
                      onChange={(e) => setModDate(e.target.value)}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Time</label>
                    <input
                      type="time"
                      value={modTime}
                      onChange={(e) => setModTime(e.target.value)}
                      className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
                      required
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-50 p-4 flex gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Modifying a booking is subject to court availability. We&apos;ll check for overlaps before confirming your changes.
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModifyModalOpen(false)}
                    className="flex-1 rounded-full border border-stone-200 py-4 text-sm font-bold text-stone-600 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-full bg-stone-900 py-4 text-sm font-bold text-white hover:bg-stone-800 transition-all"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {isCancelModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCancelModalOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] bg-white p-8 shadow-2xl text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 mb-6">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-stone-900">Cancel Booking?</h2>
              <p className="mt-2 text-stone-500">
                Are you sure you want to cancel your booking at <span className="font-bold text-stone-900">{courts.find(c => c.id === selectedBooking?.courtId)?.name}</span>? This action cannot be undone.
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <button
                  onClick={confirmCancel}
                  className="w-full rounded-full bg-red-600 py-4 text-sm font-bold text-white hover:bg-red-700 transition-all"
                >
                  Yes, Cancel Booking
                </button>
                <button
                  onClick={() => setIsCancelModalOpen(false)}
                  className="w-full rounded-full border border-stone-200 py-4 text-sm font-bold text-stone-600 hover:bg-stone-50"
                >
                  No, Keep it
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
