'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const navLink = (href: string, label: string) => {
    const isActive = href === '/feed' ? pathname === '/feed' : pathname.startsWith(href);
    return (
      <Link
        href={href}
        className={`relative text-sm font-medium px-3 py-1.5 rounded-full transition-all duration-200 ${
          isActive ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'
        }`}
      >
        {label}
        {isActive && (
          <motion.span
            layoutId="nav-pill"
            className="absolute inset-0 bg-gray-100 rounded-full -z-10"
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          />
        )}
      </Link>
    );
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="bg-white/80 backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-50"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14 items-center">
          {/* Left: Logo + nav */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <motion.img
                whileHover={{ rotate: 6, scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 300 }}
                src="/logo.png"
                alt="Blogverse"
                className="w-8 h-8 rounded-lg object-contain"
              />
              <span className="text-lg font-bold text-gray-900 tracking-tight">
                Blogverse
              </span>
            </Link>

            <div className="hidden sm:flex items-center gap-1">
              {navLink('/feed', 'Feed')}
              {isAuthenticated && navLink('/dashboard', 'My Posts')}
            </div>
          </div>

          {/* Right: user actions */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                {/* Write button */}
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/dashboard/new"
                    className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-gray-900 px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    Write
                  </Link>
                </motion.div>

                <div className="hidden sm:flex items-center gap-2 pl-2.5 ml-1 border-l border-gray-200/70">
                  <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center text-xs font-bold text-white ring-2 ring-gray-200">
                    {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-gray-700 font-medium max-w-28 truncate">
                    {user?.name || user?.email}
                  </span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors ml-1"
                >
                  Logout
                </motion.button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Login
                </Link>
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/register"
                    className="text-sm font-semibold bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
                  >
                    Sign Up
                  </Link>
                </motion.div>
              </>
            )}

            {/* Mobile menu toggle */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileOpen(!mobileOpen)}
              className="sm:hidden p-1.5 rounded-md text-gray-500 hover:bg-gray-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </motion.button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="sm:hidden overflow-hidden border-t border-gray-100"
            >
              <div className="pb-3 pt-2 flex flex-col gap-0.5">
                <Link href="/feed" className="px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md" onClick={() => setMobileOpen(false)}>
                  Feed
                </Link>
                {isAuthenticated && (
                  <>
                    <Link href="/dashboard" className="px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md" onClick={() => setMobileOpen(false)}>
                      My Posts
                    </Link>
                    <Link href="/dashboard/new" className="px-3 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-50 rounded-md flex items-center gap-1.5" onClick={() => setMobileOpen(false)}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                      Write
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
