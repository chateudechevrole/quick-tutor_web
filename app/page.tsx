import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          QuickTutor
        </h1>
        <p className="text-3xl font-semibold text-indigo-700 mb-6">
          Master English Speaking
        </p>
        
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 text-left max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to QuickTutor</h2>
          <p className="text-gray-700 mb-4 leading-relaxed">
            QuickTutor is your dedicated platform for mastering English speaking skills. Whether you&apos;re preparing for MUET, IELTS, or simply want to improve your conversational English, we&apos;re here to help you succeed.
          </p>
          
          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🤖</span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">AI Conversation Practice</h3>
                <p className="text-gray-600 text-sm">
                  Practice anytime with Quicky, our friendly AI tutor. Get instant grammar corrections, vocabulary suggestions, and engaging conversation practice - completely free!
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <span className="text-2xl">👨‍🏫</span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Expert Human Tutors</h3>
                <p className="text-gray-600 text-sm">
                  Book 25-minute sessions with certified English tutors. Get personalized feedback, practice real conversations, and accelerate your learning journey.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <span className="text-2xl">📚</span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Specialized Learning</h3>
                <p className="text-gray-600 text-sm">
                  Choose from Conversational English, Business English, IELTS Prep, or MUET Prep. Find tutors that match your learning goals and budget.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
          <Link
            href="/signup?role=student"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors text-lg shadow-lg hover:shadow-xl"
          >
            Create Account
          </Link>
          <Link
            href="/login"
            className="bg-white hover:bg-gray-50 text-indigo-600 font-semibold py-3 px-8 rounded-lg transition-colors text-lg border-2 border-indigo-600 shadow-lg hover:shadow-xl"
          >
            Login
          </Link>
        </div>

        <div className="text-sm text-gray-600">
          <p>Are you a tutor? <Link href="/signup?role=tutor" className="text-indigo-600 hover:text-indigo-800 underline">Join as a tutor</Link></p>
          <p className="mt-2">Admin? <Link href="/admin/login" className="text-orange-600 hover:text-orange-800 underline">Admin Login</Link></p>
        </div>
      </div>
    </div>
  );
}

