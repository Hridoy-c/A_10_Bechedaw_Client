import Link from 'next/link'
import { Tag } from 'lucide-react'

export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Bechedaw.com home">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#167D76] text-white">
        <Tag className="h-5 w-5 -rotate-45" strokeWidth={2.2} aria-hidden />
        <span
          className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#FFA51F] ring-2 ${
            dark ? 'ring-[#0F1F2E]' : 'ring-white'
          }`}
        />
      </span>
      <span
        className={`font-['Poppins'] text-lg font-bold tracking-tight ${dark ? 'text-white' : 'text-[#0F1F2E]'}`}
      >
        Bechedaw<span className="font-medium text-slate-400">.com</span>
      </span>
    </Link>
  )
}