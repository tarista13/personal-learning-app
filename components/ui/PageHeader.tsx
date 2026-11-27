import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  back,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <header className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="-ml-1.5 mb-3 flex w-fit items-center gap-0.5 py-1 text-[15px] font-medium text-neutral-500 active:text-neutral-900"
        >
          <ChevronLeft size={20} aria-hidden />
          {back.label}
        </Link>
      )}
      {children}
      <h1 className="text-3xl font-bold tracking-tight text-balance">{title}</h1>
      {subtitle && <p className="mt-1.5 text-[17px] text-neutral-500 text-pretty">{subtitle}</p>}
    </header>
  );
}
