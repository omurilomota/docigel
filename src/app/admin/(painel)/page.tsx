import { desc } from "drizzle-orm";
import { db } from "@/db";
import { orderRequests } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { buildWhatsAppUrl, formatBRL, formatVolumes } from "@/lib/commerce";
import { updateOrderStatus } from "../actions";

const STATUSES = ["nova", "em atendimento", "confirmada", "cancelada"];

interface SavedItem {
  name: string;
  packaging?: string | null;
  unit?: string;
  reference?: string | null;
  qty: number;
}

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export default async function AdminOrdersPage() {
  await requireAdmin();
  const orders = await db.select().from(orderRequests).orderBy(desc(orderRequests.id)).limit(200);

  return (
    <>
      <h1 className="text-3xl font-bold">Pedidos</h1>
      <p className="mt-1.5 max-w-2xl text-muted">
        Cópia do que o cliente montou ao tocar em enviar. A conversa e a confirmação acontecem no
        WhatsApp.
      </p>

      {orders.length === 0 ? (
        <p className="mt-8 border-t border-line pt-6">Nenhum pedido recebido ainda.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {orders.map((order) => (
            <li key={order.id} className="grid gap-x-10 gap-y-4 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
              <div>
                <h2 className="text-lg font-bold">{order.businessName}</h2>
                <p>
                  {order.buyerName}, {order.city}
                </p>
                <p>
                  <a href={buildWhatsAppUrl(order.contact)} target="_blank" rel="noreferrer" className="link">
                    {order.contact}
                  </a>
                </p>
                <p className="mt-1 text-sm text-muted">
                  Nº {order.id}
                  {order.createdAt && <>, {dateFormat.format(order.createdAt)}</>}
                </p>
              </div>

              <div>
                <ul className="space-y-1">
                  {(order.items as SavedItem[]).map((item, index) => (
                    <li key={index}>
                      <span className="font-semibold">{formatVolumes(item.qty, item.unit ?? "unidade")}</span>{" "}
                      {item.name}
                      <span className="text-sm text-muted">
                        {[item.packaging, item.reference && `ref. ${item.reference}`]
                          .filter(Boolean)
                          .map((detail) => `, ${detail}`)}
                      </span>
                    </li>
                  ))}
                </ul>
                {order.totalCents != null && (
                  <p className="mt-2">Itens com preço: {formatBRL(order.totalCents)}</p>
                )}
                {order.notes && <p className="mt-2 whitespace-pre-line text-muted">{order.notes}</p>}
              </div>

              <form action={updateOrderStatus} className="flex items-start gap-2">
                <input type="hidden" name="id" value={order.id} />
                <select
                  key={order.status}
                  name="status"
                  defaultValue={order.status}
                  aria-label={`Situação do pedido ${order.id}`}
                  className="field w-auto"
                >
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
                <button type="submit" className="btn btn-line px-4">
                  Salvar
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
