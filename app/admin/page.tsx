'use client';

import AppLayout from '@/components/app-layout';
import { useApp } from '@/hooks/use-app';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { 
  Users, 
  Trophy, 
  Calendar, 
  TrendingUp, 
  Plus, 
  MoreVertical,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Edit2,
  Trash2,
  Download,
  AlertTriangle,
  ChevronRight,
  Filter,
  MapPin,
  Star,
  X,
  Check
} from 'lucide-react';
import { format, parseISO, isSameDay, startOfDay, endOfDay, eachDayOfInterval, subDays } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Court, Booking, User } from '@/lib/types';
import { toast } from 'sonner';

export default function AdminPage() {
  const { 
    user, 
    bookings, 
    courts, 
    users, 
    addCourt, 
    updateCourt, 
    deleteCourt, 
    updateBookingStatus, 
    updateUserRole, 
    deleteUser 
  } = useApp();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'courts' | 'bookings' | 'users' | 'reports'>('dashboard');
  
  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal States
  const [isCourtModalOpen, setIsCourtModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [isCancelBookingModalOpen, setIsCancelBookingModalOpen] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);

  // Form states for booking edit
  const [editBookingDate, setEditBookingDate] = useState('');
  const [editBookingTime, setEditBookingTime] = useState('');
  const [editBookingStatus, setEditBookingStatus] = useState<Booking['status']>('pending');
  const [editBookingCourtId, setEditBookingCourtId] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);

  // --- Data Processing for Reports ---
  const reportData = useMemo(() => {
    const last7Days = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date(),
    });

    const dailyBookings = last7Days.map(day => {
      const count = bookings.filter(b => isSameDay(parseISO(b.startTime), day)).length;
      return {
        name: format(day, 'MMM d'),
        bookings: count,
      };
    });

    const courtPopularity = courts.map(court => ({
      name: court.name,
      value: bookings.filter(b => b.courtId === court.id).length,
    })).sort((a, b) => b.value - a.value);

    const statusDistribution = [
      { name: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, color: '#10b981' },
      { name: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length, color: '#ef4444' },
      { name: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: '#f59e0b' },
    ];

    return { dailyBookings, courtPopularity, statusDistribution };
  }, [bookings, courts]);

  if (!user || user.role !== 'admin') return null;

  // --- Stats Calculation ---
  const stats = [
    { name: 'Total Revenue', value: `$${bookings.filter(b => b.status === 'confirmed').reduce((acc, b) => acc + b.totalPrice, 0)}`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { name: 'Active Bookings', value: bookings.filter(b => b.status === 'confirmed').length, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'Total Courts', value: courts.length, icon: Trophy, color: 'text-amber-600', bg: 'bg-amber-50' },
    { name: 'Total Users', value: users.length, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  // --- Handlers ---
  const handleOpenEditBooking = (booking: Booking) => {
    setEditingBooking(booking);
    setEditBookingDate(format(parseISO(booking.startTime), 'yyyy-MM-dd'));
    setEditBookingTime(format(parseISO(booking.startTime), 'HH:mm'));
    setEditBookingStatus(booking.status);
    setEditBookingCourtId(booking.courtId);
    setIsBookingModalOpen(true);
  };

  const handleOpenCancelBooking = (booking: Booking) => {
    setBookingToCancel(booking);
    setIsCancelBookingModalOpen(true);
  };

  const handleEditBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;

    const start = parseISO(`${editBookingDate}T${editBookingTime}`);
    const end = addHours(start, 1); // Default 1 hour

    updateBooking(editingBooking.id, {
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      status: editBookingStatus,
      courtId: editBookingCourtId
    });
    setIsBookingModalOpen(false);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Court', 'User', 'Start Time', 'End Time', 'Price', 'Status'];
    const rows = bookings.map(b => [
      b.id,
      courts.find(c => c.id === b.courtId)?.name || 'Unknown',
      users.find(u => u.id === b.userId)?.name || 'Unknown',
      b.startTime,
      b.endTime,
      b.totalPrice,
      b.status
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `bookings_report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Report exported successfully');
  };

  return (
    <AppLayout>
      <div className="bg-stone-50 min-h-screen py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between mb-12">
            <div>
              <h1 className="font-display text-4xl font-bold tracking-tight text-stone-900">Admin Panel</h1>
              <p className="mt-2 text-stone-500">Manage your facility, bookings, and users from one place.</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold text-stone-900 transition-all hover:bg-stone-50"
              >
                <Download className="h-4 w-4" />
                Export Data
              </button>
              <button 
                onClick={() => {
                  setEditingCourt(null);
                  setIsCourtModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105"
              >
                <Plus className="h-4 w-4" />
                Add Court
              </button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-12">
            {stats.map((stat) => (
              <div key={stat.name} className="rounded-3xl bg-white p-6 shadow-sm border border-stone-100">
                <div className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl mb-4", stat.bg, stat.color)}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-stone-500">{stat.name}</p>
                <p className="mt-1 text-2xl font-bold text-stone-900">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="rounded-[2.5rem] bg-white shadow-sm border border-stone-100 overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-stone-100 px-8 overflow-x-auto scrollbar-hide">
              {([
                { id: 'dashboard', label: 'Overview' },
                { id: 'courts', label: 'Courts' },
                { id: 'bookings', label: 'Bookings' },
                { id: 'users', label: 'Users' },
                { id: 'reports', label: 'Reports' }
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-6 py-6 text-sm font-bold capitalize transition-all relative whitespace-nowrap",
                    activeTab === tab.id ? "text-stone-900" : "text-stone-400 hover:text-stone-600"
                  )}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-1 bg-stone-900 rounded-t-full"
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="p-8">
              {activeTab === 'dashboard' && (
                <div className="space-y-8">
                  {/* Alerts Section */}
                  <section>
                    <h3 className="text-lg font-bold text-stone-900 mb-4">System Alerts</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {bookings.filter(b => b.status === 'pending').length > 0 && (
                        <div className="flex items-center gap-4 rounded-2xl bg-amber-50 p-4 border border-amber-100">
                          <AlertTriangle className="h-5 w-5 text-amber-600" />
                          <div className="flex-1">
                            <p className="text-sm font-bold text-amber-900">Pending Bookings</p>
                            <p className="text-xs text-amber-700">There are {bookings.filter(b => b.status === 'pending').length} bookings awaiting confirmation.</p>
                          </div>
                          <button onClick={() => setActiveTab('bookings')} className="text-xs font-bold text-amber-900 underline">Review</button>
                        </div>
                      )}
                      <div className="flex items-center gap-4 rounded-2xl bg-blue-50 p-4 border border-blue-100">
                        <Clock className="h-5 w-5 text-blue-600" />
                        <div className="flex-1">
                          <p className="text-sm font-bold text-blue-900">Peak Hours Approaching</p>
                          <p className="text-xs text-blue-700">High demand expected for evening slots today.</p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Recent Activity */}
                  <section>
                    <h3 className="text-lg font-bold text-stone-900 mb-4">Recent Bookings</h3>
                    <div className="space-y-3">
                      {bookings.slice(0, 5).map(booking => {
                        const court = courts.find(c => c.id === booking.courtId);
                        const bUser = users.find(u => u.id === booking.userId);
                        return (
                          <div key={booking.id} className="flex items-center justify-between rounded-2xl border border-stone-100 p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center font-bold text-stone-500">
                                {bUser?.name[0]}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-stone-900">{bUser?.name} booked {court?.name}</p>
                                <p className="text-xs text-stone-400">{format(parseISO(booking.createdAt), 'MMM d, HH:mm')}</p>
                              </div>
                            </div>
                            <span className={cn(
                              "text-[10px] font-bold uppercase px-2 py-1 rounded-full",
                              booking.status === 'confirmed' ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                            )}>
                              {booking.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'courts' && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {courts.map((court) => (
                    <div key={court.id} className="group relative rounded-3xl border border-stone-100 bg-white p-4 transition-all hover:shadow-md">
                      <div className="relative h-40 w-full overflow-hidden rounded-2xl mb-4">
                        <Image 
                          src={court.imageUrl} 
                          alt={court.name} 
                          fill 
                          className="object-cover transition-transform group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-3 right-3 flex gap-2">
                          <button 
                            onClick={() => {
                              setEditingCourt(court);
                              setIsCourtModalOpen(true);
                            }}
                            className="p-2 rounded-full bg-white/90 text-stone-600 hover:text-stone-900 shadow-sm"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => {
                              if(confirm('Are you sure you want to delete this court?')) deleteCourt(court.id);
                            }}
                            className="p-2 rounded-full bg-white/90 text-red-500 hover:text-red-700 shadow-sm"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-stone-900">{court.name}</h3>
                      <p className="text-sm text-stone-500 flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" /> {court.location}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-stone-900">${court.pricePerHour}/hr</span>
                          <span className="text-xs text-stone-400">Cap: {court.capacity}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-bold">{court.rating}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'bookings' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input 
                        type="text" 
                        placeholder="Search bookings..." 
                        className="w-full rounded-full border border-stone-200 py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      {['all', 'confirmed', 'cancelled', 'pending'].map(status => (
                        <button
                          key={status}
                          onClick={() => setStatusFilter(status)}
                          className={cn(
                            "px-4 py-2 rounded-full text-xs font-bold capitalize transition-all",
                            statusFilter === status ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                          )}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-xs font-bold uppercase tracking-wider text-stone-400 border-b border-stone-50">
                          <th className="pb-4">Booking ID</th>
                          <th className="pb-4">Court</th>
                          <th className="pb-4">User</th>
                          <th className="pb-4">Schedule</th>
                          <th className="pb-4">Amount</th>
                          <th className="pb-4">Status</th>
                          <th className="pb-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-50">
                        {bookings
                          .filter(b => {
                            const matchesSearch = b.id.toLowerCase().includes(searchQuery.toLowerCase());
                            const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
                            return matchesSearch && matchesStatus;
                          })
                          .map((booking) => {
                            const court = courts.find(c => c.id === booking.courtId);
                            const bUser = users.find(u => u.id === booking.userId);
                            return (
                              <tr key={booking.id} className="group hover:bg-stone-50/50 transition-colors">
                                <td className="py-4 text-sm font-mono text-stone-400">#{booking.id}</td>
                                <td className="py-4">
                                  <span className="text-sm font-bold text-stone-900">{court?.name}</span>
                                </td>
                                <td className="py-4">
                                  <div className="text-sm font-medium text-stone-900">{bUser?.name}</div>
                                  <div className="text-xs text-stone-400">{bUser?.email}</div>
                                </td>
                                <td className="py-4">
                                  <div className="text-sm font-medium text-stone-900">
                                    {format(parseISO(booking.startTime), 'MMM d, yyyy')}
                                  </div>
                                  <div className="text-xs text-stone-400">
                                    {format(parseISO(booking.startTime), 'HH:mm')} - {format(parseISO(booking.endTime), 'HH:mm')}
                                  </div>
                                </td>
                                <td className="py-4 text-sm font-bold text-stone-900">${booking.totalPrice}</td>
                                <td className="py-4">
                                  <select 
                                    value={booking.status}
                                    onChange={(e) => updateBookingStatus(booking.id, e.target.value as any)}
                                    className={cn(
                                      "rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider border-none focus:ring-0 cursor-pointer",
                                      booking.status === 'confirmed' ? "bg-emerald-50 text-emerald-600" : 
                                      booking.status === 'cancelled' ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
                                    )}
                                  >
                                    <option value="confirmed">Confirmed</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="pending">Pending</option>
                                  </select>
                                </td>
                                <td className="py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button 
                                      onClick={() => handleOpenEditBooking(booking)}
                                      className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-all"
                                      title="Edit Booking"
                                    >
                                      <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button 
                                      onClick={() => handleOpenCancelBooking(booking)}
                                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                      title="Cancel Booking"
                                    >
                                      <XCircle className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input 
                        type="text" 
                        placeholder="Search users..." 
                        className="w-full rounded-full border border-stone-200 py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {users
                      .filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map(u => (
                        <div key={u.id} className="flex items-center justify-between rounded-2xl border border-stone-100 p-6 hover:bg-stone-50 transition-all">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-stone-900 text-white flex items-center justify-center font-bold text-lg">
                              {u.name[0]}
                            </div>
                            <div>
                              <h4 className="font-bold text-stone-900">{u.name}</h4>
                              <p className="text-sm text-stone-400">{u.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <select 
                              value={u.role}
                              onChange={(e) => updateUserRole(u.id, e.target.value as any)}
                              className="rounded-full border border-stone-200 px-4 py-1.5 text-xs font-bold text-stone-600 focus:ring-0"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                            <button 
                              onClick={() => {
                                if(confirm('Delete this user account?')) deleteUser(u.id);
                              }}
                              className="p-2 text-stone-400 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {activeTab === 'reports' && (
                <div className="space-y-12">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Daily Bookings Chart */}
                    <div className="rounded-3xl border border-stone-100 p-8">
                      <h3 className="text-lg font-bold text-stone-900 mb-6">Booking Trends (Last 7 Days)</h3>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={reportData.dailyBookings}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#a8a29e' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#a8a29e' }} />
                            <Tooltip 
                              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Line type="monotone" dataKey="bookings" stroke="#1c1917" strokeWidth={3} dot={{ r: 4, fill: '#1c1917' }} activeDot={{ r: 6 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Court Popularity Chart */}
                    <div className="rounded-3xl border border-stone-100 p-8">
                      <h3 className="text-lg font-bold text-stone-900 mb-6">Most Booked Courts</h3>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={reportData.courtPopularity} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f5f5f4" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#a8a29e' }} width={100} />
                            <Tooltip 
                              cursor={{ fill: '#f5f5f4' }}
                              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="value" fill="#1c1917" radius={[0, 10, 10, 0]} barSize={20} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Status Distribution */}
                  <div className="rounded-3xl border border-stone-100 p-8">
                    <h3 className="text-lg font-bold text-stone-900 mb-6">Booking Status Distribution</h3>
                    <div className="flex flex-col md:flex-row items-center gap-12">
                      <div className="h-64 w-full md:w-1/2">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={reportData.statusDistribution}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {reportData.statusDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="grid grid-cols-1 gap-4 w-full md:w-1/2">
                        {reportData.statusDistribution.map(status => (
                          <div key={status.name} className="flex items-center justify-between p-4 rounded-2xl bg-stone-50">
                            <div className="flex items-center gap-3">
                              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: status.color }} />
                              <span className="text-sm font-bold text-stone-900">{status.name}</span>
                            </div>
                            <span className="text-sm font-mono text-stone-500">{status.value} bookings</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Court Add/Edit Modal */}
      <AnimatePresence>
        {isCourtModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCourtModalOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl rounded-[2.5rem] bg-white p-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h2 className="font-display text-3xl font-bold text-stone-900 mb-8">
                {editingCourt ? 'Edit Court' : 'Add New Court'}
              </h2>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const courtData = {
                  name: formData.get('name') as string,
                  location: formData.get('location') as string,
                  description: formData.get('description') as string,
                  pricePerHour: Number(formData.get('price')),
                  capacity: Number(formData.get('capacity')),
                  imageUrl: formData.get('imageUrl') as string || 'https://picsum.photos/seed/newcourt/800/600',
                  amenities: (formData.get('amenities') as string).split(',').map(s => s.trim()),
                  rating: editingCourt?.rating || 4.5,
                  reviewsCount: editingCourt?.reviewsCount || 0,
                };

                if (editingCourt) {
                  updateCourt(editingCourt.id, courtData);
                } else {
                  addCourt(courtData);
                }
                setIsCourtModalOpen(false);
              }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Court Name</label>
                    <input name="name" defaultValue={editingCourt?.name} required className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Location</label>
                    <input name="location" defaultValue={editingCourt?.location} required className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-900 mb-2">Description</label>
                  <textarea name="description" defaultValue={editingCourt?.description} required rows={3} className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Price / Hour ($)</label>
                    <input name="price" type="number" defaultValue={editingCourt?.pricePerHour} required className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Capacity</label>
                    <input name="capacity" type="number" defaultValue={editingCourt?.capacity} required className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Image URL</label>
                    <input name="imageUrl" defaultValue={editingCourt?.imageUrl} placeholder="https://..." className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-900 mb-2">Amenities (comma separated)</label>
                  <input name="amenities" defaultValue={editingCourt?.amenities.join(', ')} placeholder="Parking, WiFi, Showers" className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" />
                </div>

                <div className="flex gap-4 pt-6">
                  <button 
                    type="button" 
                    onClick={() => setIsCourtModalOpen(false)}
                    className="flex-1 rounded-full border border-stone-200 py-4 font-bold text-stone-600 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 rounded-full bg-stone-900 py-4 font-bold text-white hover:bg-stone-800"
                  >
                    {editingCourt ? 'Save Changes' : 'Create Court'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
        {/* Edit Booking Modal */}
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setIsBookingModalOpen(false)} className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-lg rounded-[2.5rem] bg-white p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-stone-900">Edit Booking</h2>
                <button onClick={() => setIsBookingModalOpen(false)} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                  <X className="h-6 w-6 text-stone-400" />
                </button>
              </div>

              <form onSubmit={handleEditBookingSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-stone-900 mb-2">Court</label>
                  <select 
                    value={editBookingCourtId} 
                    onChange={(e) => setEditBookingCourtId(e.target.value)}
                    className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900"
                  >
                    {courts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Date</label>
                    <input 
                      type="date" 
                      value={editBookingDate} 
                      onChange={(e) => setEditBookingDate(e.target.value)} 
                      className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-stone-900 mb-2">Time</label>
                    <input 
                      type="time" 
                      value={editBookingTime} 
                      onChange={(e) => setEditBookingTime(e.target.value)} 
                      className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-900 mb-2">Status</label>
                  <select 
                    value={editBookingStatus} 
                    onChange={(e) => setEditBookingStatus(e.target.value as any)}
                    className="w-full rounded-2xl border border-stone-200 p-3 text-sm focus:ring-1 focus:ring-stone-900"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setIsBookingModalOpen(false)} className="flex-1 rounded-full border border-stone-200 py-4 font-bold text-stone-600 hover:bg-stone-50">Cancel</button>
                  <button type="submit" className="flex-1 rounded-full bg-stone-900 py-4 font-bold text-white hover:bg-stone-800">Save Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Cancel Booking Confirmation Modal */}
        {isCancelBookingModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setIsCancelBookingModalOpen(false)} className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md rounded-[2.5rem] bg-white p-8 shadow-2xl text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 mb-6">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-stone-900">Cancel Booking?</h2>
              <p className="mt-2 text-stone-500">Are you sure you want to cancel this booking? This action will notify the user.</p>
              <div className="mt-8 flex flex-col gap-3">
                <button 
                  onClick={() => {
                    if (bookingToCancel) updateBookingStatus(bookingToCancel.id, 'cancelled');
                    setIsCancelBookingModalOpen(false);
                  }}
                  className="w-full rounded-full bg-red-600 py-4 font-bold text-white hover:bg-red-700"
                >
                  Yes, Cancel Booking
                </button>
                <button onClick={() => setIsCancelBookingModalOpen(false)} className="w-full rounded-full border border-stone-200 py-4 font-bold text-stone-600 hover:bg-stone-50">Keep Booking</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
