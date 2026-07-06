import { SidebarCliente } from "@/components/layout/sidebar-cliente";

export const metadata = {
  title: "GoNext On — Área do Cliente",
  description: "Acompanhe seu diagnóstico de governança",
};

export default function ClienteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex h-screen overflow-hidden">
      <SidebarCliente />
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {children}
      </main>
    </div>
  );
}
