'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

interface Tutor {
  id: string;
  bio: string;
  specialization?: string | string[]; // Can be string (old) or string[] (new)
  grades: string[];
  languages: string[];
  hourly_rate: number;
  rating_average: number;
  rating_count: number;
  is_online: boolean;
  verification_status: string;
  profiles: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
}

interface StudentDashboardClientProps {
  initialTutors: Tutor[];
  hasActiveBooking: boolean;
}

const SPECIALIZATIONS = [
  'Conversational',
  'Business English',
  'IELTS Prep',
  'MUET Prep'
];

const PRICE_CATEGORIES = [
  { label: 'Under RM30/hr', min: 0, max: 30 },
  { label: 'RM30 - RM50/hr', min: 30, max: 50 },
  { label: 'RM50 - RM80/hr', min: 50, max: 80 },
  { label: 'Above RM80/hr', min: 80, max: Infinity }
];

export default function StudentDashboardClient({ initialTutors, hasActiveBooking }: StudentDashboardClientProps) {
  const supabase = createClient();
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedPriceCategory, setSelectedPriceCategory] = useState('');

  // Helper function to get public URL from avatar_url (which might be a path or full URL)
  const getAvatarUrl = (avatarUrl: string | null): string | null => {
    if (!avatarUrl) return null;
    // If it's already a full URL, return it
    if (avatarUrl.startsWith('http') || avatarUrl.startsWith('blob:')) {
      return avatarUrl;
    }
    // Otherwise, it's a path - get the public URL
    const { data } = supabase.storage.from('avatars').getPublicUrl(avatarUrl);
    return data.publicUrl;
  };

  // Filter and rank tutors
  const filteredTutors = useMemo(() => {
    // 1. Basic Filtering
    let filtered = initialTutors.filter(tutor => {
      // Filter by specialization (handle both string and array)
      if (selectedSpecialization) {
        const tutorSpecializations = Array.isArray(tutor.specialization) 
          ? tutor.specialization 
          : tutor.specialization 
            ? [tutor.specialization] 
            : [];
        if (!tutorSpecializations.includes(selectedSpecialization)) return false;
      }
      
      // Filter by price category
      if (selectedPriceCategory) {
        const priceRange = PRICE_CATEGORIES.find(cat => 
          cat.label === selectedPriceCategory
        );
        if (priceRange) {
          const rate = tutor.hourly_rate || 0;
          if (rate < priceRange.min || (priceRange.max !== Infinity && rate >= priceRange.max)) {
            return false;
          }
        }
      }
      
      return true;
    });

    // 2. Ranking - sort by rating_average desc
    return filtered.sort((a, b) => b.rating_average - a.rating_average);

  }, [initialTutors, selectedSpecialization, selectedPriceCategory]);

  if (hasActiveBooking) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-bold text-yellow-800 mb-4">Active Class in Progress</h2>
        <p className="text-yellow-700 mb-6">
          You currently have an ongoing class or a pending booking. 
          Please complete your current session before booking a new tutor.
        </p>
        <Link 
          href="/student/bookings" 
          className="inline-block bg-yellow-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-yellow-700 transition-colors"
        >
          View My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Tutors</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Specialization */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border"
            >
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>

          {/* Price Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price Category</label>
            <select
              value={selectedPriceCategory}
              onChange={(e) => setSelectedPriceCategory(e.target.value)}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border"
            >
              <option value="">All Prices</option>
              {PRICE_CATEGORIES.map(cat => (
                <option key={cat.label} value={cat.label}>{cat.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tutors List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTutors.length > 0 ? (
          filteredTutors.map((tutor) => (
            <div
              key={tutor.id}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow flex flex-col"
            >
              <div className="flex items-center gap-4 mb-4">
                {tutor.profiles.avatar_url ? (
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
                    <Image 
                      src={getAvatarUrl(tutor.profiles.avatar_url)!} 
                      alt={tutor.profiles.full_name} 
                      fill 
                      sizes="48px"
                      style={{ objectFit: 'cover' }} 
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {tutor.profiles.full_name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {tutor.profiles.full_name}
                  </h3>
                  <div className="flex items-center text-yellow-500 text-sm">
                    <span className="mr-1">★</span>
                    {tutor.rating_average > 0 ? tutor.rating_average.toFixed(1) : 'New'}
                    <span className="text-gray-400 ml-1">({tutor.rating_count})</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4 flex-grow">
                <div className="text-sm">
                  <span className="font-medium text-gray-700">Specializations: </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {Array.isArray(tutor.specialization) && tutor.specialization.length > 0 ? (
                      tutor.specialization.map((spec, idx) => (
                        <span
                          key={idx}
                          className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs"
                        >
                          {spec}
                        </span>
                      ))
                    ) : tutor.specialization ? (
                      <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs">
                        {tutor.specialization}
                      </span>
                    ) : (
                      <span className="text-gray-500 text-xs">Not specified</span>
                    )}
                  </div>
                </div>
                <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-gray-900 font-bold text-lg">
                    RM{tutor.hourly_rate?.toFixed(2)}
                    <span className="text-sm font-normal text-gray-500">/hr</span>
                  </span>
                </div>
              </div>

              <Link
                href={`/student/tutor/${tutor.id}`}
                className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                View Details
              </Link>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">No tutors found matching your criteria.</p>
            <button 
              onClick={() => {
                setSelectedSpecialization('');
                setSelectedPriceCategory('');
              }}
              className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

