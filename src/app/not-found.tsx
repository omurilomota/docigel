import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-16">
      <h1 className="text-[1.75rem] font-bold sm:text-4xl">Página não encontrada</h1>
      <p className="mt-3 max-w-lg text-muted">
        O endereço pode ter mudado ou o produto pode ter saído do catálogo.
      </p>
      <Link href="/catalogo" className="btn btn-navy mt-6">
        Ver catálogo
      </Link>
    </div>
  );
}
