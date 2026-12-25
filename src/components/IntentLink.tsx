"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

interface IntentLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

/**
 * Link que só carrega o destino quando o dedo ou o mouse encosta nele. Com quase
 * cem produtos na tela, carregar todos de antemão pesaria na conexão do celular.
 */
export function IntentLink({ href, className, children }: IntentLinkProps) {
  const [intent, setIntent] = useState(false);
  const prepare = () => setIntent(true);
  return (
    <Link
      href={href}
      prefetch={intent}
      onPointerEnter={prepare}
      onTouchStart={prepare}
      onFocus={prepare}
      className={className}
    >
      {children}
    </Link>
  );
}
