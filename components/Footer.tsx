'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          {/* Left Side - Copyright */}
          <div className="text-sm text-gray-500">
            © 2026 QuickTutor. All rights reserved.
          </div>

          {/* Right Side - Links */}
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-of-service"
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/contact-support"
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
