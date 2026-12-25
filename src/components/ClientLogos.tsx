import Image from "next/image";
import { clients } from "@/data/empresa";

interface ClientLogosProps {
  limit?: number;
  className?: string;
}

export function ClientLogos({ limit = clients.length, className = "" }: ClientLogosProps) {
  return (
    <ul className={`grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 ${className}`}>
      {clients.slice(0, limit).map((client) => (
        <li key={client.file} className="overflow-hidden rounded border border-line">
          <Image
            src={`/clientes/${client.file}.webp`}
            alt={client.name}
            width={300}
            height={132}
            unoptimized
            className="h-auto w-full"
          />
        </li>
      ))}
    </ul>
  );
}
