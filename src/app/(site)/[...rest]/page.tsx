import { notFound } from "next/navigation";

/** Endereço desconhecido: mostra o "não encontrado" com cabeçalho e rodapé do site. */
export default function UnknownPage(): never {
  notFound();
}
