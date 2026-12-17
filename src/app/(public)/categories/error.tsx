'use client'

import { Button } from '@/components/ui/button'

export default function CategoriesError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="px-4 py-24 text-center">
      <h1 className="font-['Poppins'] text-xl font-semibold text-[#0F1F2E]">We couldn’t load this page</h1>
      <p className="mt-2 text-sm text-slate-500">Check your connection and try again.</p>
      <Button className="mt-6 bg-[#167D76] hover:bg-[#0F635D]" onClick={() => reset()}>Try again</Button>
    </main>
  )
}
