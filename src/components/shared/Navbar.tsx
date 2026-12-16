'use client';
import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AuthUser, NavRoute } from '@/types/nav';


interface NavbarProps {
  currentRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (query: string) => void;
  user: AuthUser | null;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onLogout: () => void;
}

const NAV_LINKS: { label: string; route: NavRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'Browse Listings', route: '/listings' },
  { label: 'Categories', route: '/categories' },
  { label: 'About Us', route: '/about' },
  { label: 'Contact', route: '/contact' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getDashboardRoute(role: AuthUser['role']): NavRoute {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'seller') return '/dashboard/seller';
  return '/dashboard/user';
}

function getRoleLabel(user: AuthUser): string {
  if (user.role === 'admin') return 'Administrator';
  if (user.role === 'seller') {
    return user.sellerStatus === 'approved' ? 'Verified Seller' : 'Pending Seller';
  }
  return 'Buyer Account';
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  user,
  onOpenAuthModal,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.profileImage]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLinkClick = (route: NavRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  };

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery.trim());
    setMobileMenuOpen(false);
  };

  const handleOpenMobileSearch = () => {
    setMobileMenuOpen(true);
    setTimeout(() => {
      mobileSearchInputRef.current?.focus();
    }, 50);
  };

  const dashboardRoute = user ? getDashboardRoute(user.role) : '/dashboard/user';

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 lg:gap-6 h-16">
          {/* Brand Logo & Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            aria-label="Bechedaw.com Home"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-teal-700 text-white shadow-xs shrink-0">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4 7.5C4 5.567 5.567 4 7.5 4H13.172C14.1 4 14.99 4.369 15.646 5.025L19.975 9.354C20.631 10.01 21 10.9 21 11.828V16.5C21 18.433 19.433 20 17.5 20H7.5C5.567 20 4 18.433 4 16.5V7.5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="9" cy="9" r="1.5" fill="#F59E0B" />
                <path
                  d="M9.5 14.5L11.5 16.5L16 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Bechedaw<span className="text-teal-700">.com</span>
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 shrink-0"
          >
            {NAV_LINKS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleLinkClick(item.route)}
                  className={`group relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-sm ${
                    isActive
                      ? 'text-teal-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full transition-transform duration-150 origin-left ${
                      isActive
                        ? 'bg-teal-700 scale-x-100'
                        : 'bg-slate-900 scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchFormSubmit}
            role="search"
            className="hidden lg:flex items-center flex-1 max-w-xs xl:max-w-sm"
          >
            <div className="relative flex items-center w-full">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search pre-owned goods..."
                aria-label="Search products"
                className="w-full h-10 pl-9 pr-16 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-100/80 border border-slate-200 rounded-lg transition-colors duration-150 focus:bg-white focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-12 p-1 text-slate-400 hover:text-slate-700 rounded-sm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-1.5 px-2.5 py-1 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                Find
              </button>
            </div>
          </form>

          {/* Desktop Auth Controls */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {!user ? (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('login')}
                  className="h-10 px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('register')}
                  className="h-10 px-4 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg shadow-xs transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                >
                  Register
                </button>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2.5 h-10 pl-1.5 pr-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  {user.profileImage && !avatarFailed ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <span className="flex items-center justify-center w-7 h-7 rounded-full bg-teal-700 text-white text-xs font-semibold shrink-0">
                      {getInitials(user.name)}
                    </span>
                  )}
                  <span className="hidden xl:block text-sm font-medium text-slate-800 max-w-[120px] truncate whitespace-nowrap">
                    {user.name}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-150 shrink-0 ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    aria-label="User account menu"
                    className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {user.email}
                      </p>
                      <p className="text-xs font-medium text-teal-700 mt-1">
                        {getRoleLabel(user)}
                      </p>
                    </div>

                    <div className="py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick(dashboardRoute)}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="whitespace-nowrap">Dashboard</span>
                      </button>

                      {user.role === 'seller' && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleLinkClick('/dashboard/seller/listings')}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                        >
                          <Package className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="whitespace-nowrap">My Listings</span>
                        </button>
                      )}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick('/dashboard/orders')}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="whitespace-nowrap">My Orders</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick('/dashboard/profile')}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="whitespace-nowrap">Profile Settings</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap">Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Action Bar (Search shortcut + Hamburger Button) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenMobileSearch}
              aria-label="Open product search"
              className="flex items-center justify-center w-11 h-11 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="lg:hidden border-t border-slate-200 bg-white shadow-lg"
        >
          <div className="px-4 py-4 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
            {/* Mobile Search Bar */}
            <form onSubmit={handleSearchFormSubmit} role="search">
              <div className="relative flex items-center">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search pre-owned goods..."
                  aria-label="Search products"
                  className="w-full h-11 pl-10 pr-20 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-100 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 h-8 px-3 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Mobile Nav Links */}
            <nav aria-label="Mobile navigation" className="space-y-1">
              {NAV_LINKS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleLinkClick(item.route)}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Mobile Auth Section */}
            <div className="pt-3 border-t border-slate-200">
              {!user ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuthModal('login');
                    }}
                    className="min-h-[44px] px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuthModal('register');
                    }}
                    className="min-h-[44px] px-4 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                  >
                    Register
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-lg bg-slate-50 border border-slate-200/80">
                    {user.profileImage && !avatarFailed ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <span className="flex items-center justify-center w-10 h-10 rounded-full bg-teal-700 text-white text-sm font-semibold shrink-0">
                        {getInitials(user.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {getRoleLabel(user)} · {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLinkClick(dashboardRoute)}
                    className="w-full flex items-center gap-3 min-h-[44px] px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Dashboard</span>
                  </button>

                  {user.role === 'seller' && (
                    <button
                      type="button"
                      onClick={() => handleLinkClick('/dashboard/seller/listings')}
                      className="w-full flex items-center gap-3 min-h-[44px] px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <Package className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>My Listings</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleLinkClick('/dashboard/orders')}
                    className="w-full flex items-center gap-3 min-h-[44px] px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>My Orders</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLinkClick('/dashboard/profile')}
                    className="w-full flex items-center gap-3 min-h-[44px] px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Profile Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-3 min-h-[44px] px-3.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-1"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};