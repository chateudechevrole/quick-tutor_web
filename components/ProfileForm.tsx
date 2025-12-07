'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import AvatarUpload from './AvatarUpload';

interface ProfileFormProps {
  profile: any;
  studentProfile?: any;
  tutorProfile?: any;
  role: 'student' | 'tutor';
}

export default function ProfileForm({ profile, studentProfile, tutorProfile, role }: ProfileFormProps) {
  const router = useRouter();
  const supabase = createClient(); // Move this up
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile?.avatar_url || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Student-specific fields
  const [englishLevel, setEnglishLevel] = useState<string>(
    studentProfile?.english_level || ''
  );

  // Tutor-specific fields
  const [bio, setBio] = useState(tutorProfile?.bio || '');
  const [specializations, setSpecializations] = useState<string[]>(
    Array.isArray(tutorProfile?.specialization) 
      ? tutorProfile.specialization 
      : tutorProfile?.specialization 
        ? [tutorProfile.specialization] 
        : []
  );
  const [hourlyRate, setHourlyRate] = useState(tutorProfile?.hourly_rate || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          full_name: fullName,
          avatar_url: avatarUrl
        })
        .eq('id', user.id);

      if (profileError) {
        setError(profileError.message);
        setLoading(false);
        return;
      }

      // Update role-specific profile
      if (role === 'student') {
        const { error: studentError } = await supabase
          .from('student_profiles')
          .update({
            english_level: englishLevel,
          })
          .eq('id', user.id);

        if (studentError) {
          setError(studentError.message);
          setLoading(false);
          return;
        }
      } else if (role === 'tutor') {
        const { error: tutorError } = await supabase
          .from('tutor_profiles')
          .update({
            bio,
            specialization: specializations,
            hourly_rate: hourlyRate,
          })
          .eq('id', user.id);

        if (tutorError) {
          setError(tutorError.message);
          setLoading(false);
          return;
        }
      }

      setSuccess('Profile updated successfully!');
      setLoading(false);
      router.refresh();
    } catch (err) {
      setError('An unexpected error occurred');
      setLoading(false);
    }
  };

  const addToArray = (array: string[], setArray: (arr: string[]) => void, value: string) => {
    if (value.trim() && !array.includes(value.trim())) {
      setArray([...array, value.trim()]);
    }
  };

  const removeFromArray = (array: string[], setArray: (arr: string[]) => void, value: string) => {
    setArray(array.filter((item) => item !== value));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-center mb-6">
        <AvatarUpload 
          uid={profile.id}
          url={avatarUrl}
          onUpload={(url) => setAvatarUrl(url)}
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name *
          </label>
          <input
            id="fullName"
            type="text"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        {role === 'student' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              English Level
            </label>
            <select
              value={englishLevel}
              onChange={(e) => setEnglishLevel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select English Level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        )}

        {role === 'tutor' && (
          <>
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              <textarea
                id="bio"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell students about yourself..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Specializations</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 mb-2"
                onChange={(e) => {
                  addToArray(specializations, setSpecializations, e.target.value);
                  e.target.value = '';
                }}
              >
                <option value="">Select a specialization...</option>
                <option value="Conversational" disabled={specializations.includes('Conversational')}>
                  Conversational
                </option>
                <option value="Business English" disabled={specializations.includes('Business English')}>
                  Business English
                </option>
                <option value="IELTS Prep" disabled={specializations.includes('IELTS Prep')}>
                  IELTS Prep
                </option>
                <option value="MUET Prep" disabled={specializations.includes('MUET Prep')}>
                  MUET Prep
                </option>
              </select>
              <div className="flex flex-wrap gap-2">
                {specializations.map((spec) => (
                  <span
                    key={spec}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  >
                    {spec}
                    <button
                      type="button"
                      onClick={() => removeFromArray(specializations, setSpecializations, spec)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700 mb-1">
                Hourly Rate (RM)
              </label>
              <input
                id="hourlyRate"
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
