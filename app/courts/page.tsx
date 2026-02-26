'use client';

import AppLayout from '@/components/app-layout';
import { useState } from 'react';
import { useApp } from '@/hooks/use-app';
import { Search, MapPin, Star, SlidersHorizontal } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';

export default function CourtsPage() {
  const { courts } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);

  const filteredCourts = courts.filter(court => 
    court.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    court.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="bg-stone-50 min-h-screen py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="font-display text-4xl font-bold tracking-tight text-stone-900">Find a Court</h1>
              <p className="mt-2 text-stone-500">Discover and book the best basketball courts in your area.</p>
            </div>
            
            <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search by name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-stone-200 bg-white py-3 pl-12 pr-4 text-sm focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-4">
            {/* Filters Sidebar */}
            <aside className="hidden lg:block">
              <div className="rounded-3xl bg-white p-6 shadow-sm border border-stone-100">
                <div className="flex items-center gap-2 mb-6">
                  <SlidersHorizontal className="h-4 w-4 text-stone-900" />
                  <h2 className="font-bold text-stone-900">Filters</h2>
                </div>
                
                <div className="space-y-8">
                  <div>
                    <h3 className="text-sm font-semibold text-stone-900 mb-4">Price Range</h3>
                    <div className="space-y-4">
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        step="5"
                        className="w-full accent-stone-900" 
                      />
                      <div className="flex justify-between text-xs text-stone-500">
                        <span>$0</span>
                        <span>$100+</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-stone-900 mb-4">Amenities</h3>
                    <div className="space-y-2">
                      {['Parking', 'Locker Rooms', 'Water Fountain', 'WiFi', 'Showers'].map(amenity => (
                        <label key={amenity} className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer">
                          <input type="checkbox" className="rounded border-stone-300 text-stone-900 focus:ring-stone-900" />
                          {amenity}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-stone-900 mb-4">Rating</h3>
                    <div className="space-y-2">
                      {[4, 3, 2].map(rating => (
                        <label key={rating} className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer">
                          <input type="checkbox" className="rounded border-stone-300 text-stone-900 focus:ring-stone-900" />
                          {rating}+ Stars
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Court Grid */}
            <div className="lg:col-span-3">
              {filteredCourts.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {filteredCourts.map((court, index) => (
                    <motion.div
                      key={court.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="group overflow-hidden rounded-3xl bg-white shadow-sm border border-stone-100 transition-all hover:shadow-md"
                    >
                      <div className="aspect-[16/10] overflow-hidden">
                        <Image
                          src={court.imageUrl}
                          alt={court.name}
                          width={800}
                          height={500}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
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
                        <div className="mt-4 flex flex-wrap gap-2">
                          {court.amenities.slice(0, 3).map(amenity => (
                            <span key={amenity} className="rounded-full bg-stone-50 px-3 py-1 text-[10px] font-medium text-stone-500 uppercase tracking-wider">
                              {amenity}
                            </span>
                          ))}
                        </div>
                        <div className="mt-6 flex items-center justify-between border-t border-stone-50 pt-6">
                          <div className="text-sm">
                            <span className="text-lg font-bold text-stone-900">${court.pricePerHour}</span>
                            <span className="text-stone-500"> / hour</span>
                          </div>
                          <Link
                            href={`/courts/${court.id}`}
                            className="rounded-full bg-stone-900 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="rounded-full bg-stone-100 p-6 text-stone-400 mb-4">
                    <Search className="h-10 w-10" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-900">No courts found</h3>
                  <p className="mt-2 text-stone-500">Try adjusting your search or filters to find what you&apos;re looking for.</p>
                  <button 
                    onClick={() => {setSearchQuery('');}}
                    className="mt-6 font-semibold text-stone-900 underline"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
