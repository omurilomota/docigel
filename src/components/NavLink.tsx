"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavLinkProps {
  href: string;
  prefetch?: boolean;
  className?: string;
  children: string;
}

export function NavLink({ href, prefetch, className = "", children }: NavLinkProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      prefetch={prefetch ? true : null}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-md px-2 sm:px-3 ${className} ${
        active
          ? "underline decoration-brand decoration-2 underline-offset-8"
          : "text-white/85 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
