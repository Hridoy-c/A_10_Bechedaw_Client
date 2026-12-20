import { Suspense, type ReactNode } from "react";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import AssistantWidget from "@/components/public/assistant/assistant-widget";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Suspense fallback={<div className="h-16 border-b border-ink-100 bg-white/90" />}>
        <Navbar />
      </Suspense>
      <div className="flex-1">{children}</div>
      <Footer />
      <Suspense fallback={null}>
        <AssistantWidget />
      </Suspense>
    </div>
  );
}