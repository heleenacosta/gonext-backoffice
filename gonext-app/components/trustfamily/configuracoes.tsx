import { Input } from "@/components/ui/input"
import { PageHeader, Section, Switch, ActionLink } from "@/components/governance"

function Field({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="grid grid-cols-1 gap-1.5 py-3.5 sm:grid-cols-[200px_1fr] sm:items-center sm:gap-4">
      <label className="text-sm text-muted-foreground">{label}</label>
      <div>
        <Input defaultValue={value} className="max-w-md" />
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  )
}

function ToggleRow({
  label,
  descricao,
  on,
}: {
  label: string
  descricao: string
  on?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm">{label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{descricao}</p>
      </div>
      <Switch defaultOn={on} />
    </div>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="divide-y divide-border rounded-lg border border-border px-4">
      {children}
    </div>
  )
}

export function ConfiguracoesPage() {
  return (
    <div className="max-w-3xl space-y-10">
      <PageHeader title="Configurações" subtitle="Preferências da conta e da organização." />

      <Section title="Perfil">
        <Card>
          <Field label="Nome" value="Eduardo Vianello Neto" />
          <Field label="Cargo" value="Presidente do Conselho" />
          <Field label="E-mail" value="eduardo@vianello.com.br" />
        </Card>
      </Section>

      <Section title="Empresa">
        <Card>
          <Field label="Razão social" value="Grupo Vianello S.A." />
          <Field label="Setor" value="Agronegócio e Logística" />
          <Field label="Sede" value="São Paulo, SP" />
          <Field label="Fundação" value="1962" hint="Atualmente na 3ª geração." />
        </Card>
      </Section>

      <Section title="Preferências de notificação">
        <Card>
          <ToggleRow label="Convocações de reunião" descricao="Receber por e-mail novas convocações do Conselho." on />
          <ToggleRow label="Documentos para assinatura" descricao="Avisar quando um documento aguardar sua assinatura." on />
          <ToggleRow label="Prazos de deliberações" descricao="Lembrar dos prazos das deliberações sob sua responsabilidade." />
        </Card>
      </Section>

      <Section title="Segurança">
        <Card>
          <ToggleRow label="Autenticação em duas etapas" descricao="Exigir código adicional ao entrar." on />
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-sm">Senha</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Última alteração há 3 meses.</p>
            </div>
            <ActionLink>Alterar senha</ActionLink>
          </div>
        </Card>
      </Section>
    </div>
  )
}
