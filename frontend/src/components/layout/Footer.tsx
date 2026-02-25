import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Blogverse" className="w-6 h-6 rounded-md object-contain" />
            <span className="text-sm font-semibold text-gray-900">
              Blogverse
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <Link href="/feed" className="hover:text-gray-700 transition-colors">Feed</Link>
            <Link href="/register" className="hover:text-gray-700 transition-colors">Get Started</Link>
          </div>

          {/* Copyright */}
          <p className="text-xs text-gray-400 flex items-center gap-1">
            &copy; {new Date().getFullYear()} Blogverse. Made with
            <svg className="w-3.5 h-3.5 text-red-500 fill-red-500 inline-block" viewBox="0 0 24 24">
              <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </p>
        </div>
      </div>
    </footer>
  );
}
