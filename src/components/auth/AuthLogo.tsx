import Link from "next/link";
import { Tag } from "lucide-react";

export default function AuthLogo() {
  return (
    <Link href="/" className="flex w-fit items-center gap-2.5" aria-label="Bechedaw.com home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 text-white">
        <Tag className="h-5 w-5" />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-ink-900">
        Bechedaw<span className="text-secondary-500">.com</span>
      </span>
    </Link>
  );
}