export default function Hero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="bg-[#0F1F2E]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <h1 className="font-['Poppins'] text-3xl font-bold tracking-tight text-white sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-xl text-slate-300">{subtitle}</p>}
        <div className="mt-6 h-1 w-16 rounded-full bg-[#FFA51F]" />
      </div>
    </section>
  )
}
