import { requireAdmin } from "@/lib/auth";
import { getSettings, type Settings } from "@/lib/catalog";
import { formatPhone } from "@/lib/commerce";
import { saveSettings } from "../../actions";
import { ActionForm } from "../../forms";

const fields: { name: keyof Settings; label: string; hint?: string }[] = [
  { name: "whatsapp", label: "WhatsApp que recebe os pedidos", hint: "com DDD" },
  { name: "email", label: "E-mail" },
  { name: "address", label: "Endereço" },
  { name: "hours", label: "Horário de atendimento", hint: "opcional" },
  { name: "instagramUrl", label: "Instagram", hint: "endereço completo" },
  { name: "facebookUrl", label: "Facebook", hint: "endereço completo" },
];

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <h1 className="text-3xl font-bold">Configurações</h1>
      <ActionForm action={saveSettings} submitLabel="Salvar" className="mt-6 max-w-xl">
        <div className="space-y-5">
          {fields.map(({ name, label, hint }) => (
            <div key={name}>
              <label htmlFor={name} className="label">
                {label}
                {hint && <span className="font-normal text-muted"> ({hint})</span>}
              </label>
              <input
                id={name}
                name={name}
                defaultValue={name === "whatsapp" ? formatPhone(settings.whatsapp) : settings[name]}
                className="field"
              />
            </div>
          ))}
        </div>
      </ActionForm>
    </>
  );
}
