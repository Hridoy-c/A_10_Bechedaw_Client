'use client'

import type { SVGProps } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from './logo'

const QUICK_LINKS = ['Home', 'Browse Listings', 'Categories', 'About Us', 'Contact', 'Terms']

type IconProps = SVGProps<SVGSVGElement>

const XIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

const FacebookIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
)

const InstagramIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)

const YouTubeIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
    <path d="M2.5 17a24.1 24.1 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.1 24.1 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" />
  </svg>
)

const SOCIALS = [
  { name: 'X', icon: XIcon },
  { name: 'Facebook', icon: FacebookIcon },
  { name: 'Instagram', icon: InstagramIcon },
  { name: 'YouTube', icon: YouTubeIcon },
]

export default function Footer() {
  return (
    <footer className="bg-[#0F1F2E] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.4fr] lg:px-8">
        {/* Brand */}
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            A community marketplace to buy and sell pre-owned goods, so good things find a second home.
          </p>
          <div className="mt-5 flex gap-2.5">
            {SOCIALS.map(({ name, icon: Icon }) => (
              <a
                key={name}
                href="#"
                aria-label={name}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-slate-300 transition hover:bg-[#FFA51F] hover:text-[#0F1F2E]"
              >
                <Icon className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h2 className="font-['Poppins'] text-sm font-semibold text-white">Quick links</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map((l) => (
              <li key={l}>
                <a href="#" className="text-slate-400 transition hover:text-[#FFA51F]">
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h2 className="font-['Poppins'] text-sm font-semibold text-white">Contact us</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFA51F]" aria-hidden />
              House 12, Road 5, Dhanmondi, Dhaka 1209
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#FFA51F]" aria-hidden />
              +880 1700-000000
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#FFA51F]" aria-hidden />
              hello@bechedaw.com
            </li>
          </ul>
        </div>

        {/* Newsletter (UI only) */}
        <div>
          <h2 className="font-['Poppins'] text-sm font-semibold text-white">Get new listings in your inbox</h2>
          <p className="mt-4 text-sm text-slate-400">Weekly picks from sellers near you.</p>
          <form onSubmit={(e) => e.preventDefault()} className="mt-4 flex gap-2">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Your email"
              className="h-11 min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FFA51F] focus:outline-none focus:ring-2 focus:ring-[#FFA51F]/30"
            />
            <button
              type="submit"
              className="h-11 rounded-lg bg-[#FFA51F] px-4 text-sm font-semibold text-[#0F1F2E] transition hover:bg-[#ffb340]"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-white/[0.08]">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
        </p>
      </div>
    </footer>
  )
}