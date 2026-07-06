"use client"
import { Topbar } from "@/components/layout/topbar"
import {
  PageTabs as Tabs,
  PageTabsList as TabsList,
  PageTabsTrigger as TabsTrigger,
  PageTabsContent as TabsContent,
} from "@/components/ui/page-tabs"
import { LayoutDashboard, CalendarDays, FileText, Users, Network } from "lucide-react"
import { DashboardPage } from "../familia/dashboard-component"
import { ReunioesPage } from "@/components/trustfamily/reunioes"
import { DocumentosPage } from "@/components/trustfamily/documentos"
import { MembrosPage } from "@/components/trustfamily/membros"
import { ArvoreGenealogicaPage } from "@/components/trustfamily/arvore-genealogica"

export default function ConselhoPage() {
  return (
    <>
      <Topbar
        title="Conselho"
        userName="Carlos Souza"
        userRole="Plantar Agro"
        userInitials="CS"
      />

      <Tabs defaultValue="visao-geral" className="flex flex-col flex-1 overflow-hidden">
        <TabsList>
          <TabsTrigger value="visao-geral"><LayoutDashboard />Visão Geral</TabsTrigger>
          <TabsTrigger value="reunioes"><CalendarDays />Reuniões</TabsTrigger>
          <TabsTrigger value="documentos"><FileText />Documentos</TabsTrigger>
          <TabsTrigger value="membros"><Users />Membros</TabsTrigger>
          <TabsTrigger value="arvore"><Network />Árvore Genealógica</TabsTrigger>
        </TabsList>

        <TabsContent value="visao-geral" className="flex-1 overflow-y-auto p-6">
          <DashboardPage />
        </TabsContent>

        <TabsContent value="reunioes" className="flex-1 overflow-y-auto">
          <ReunioesPage />
        </TabsContent>

        <TabsContent value="documentos" className="flex-1 overflow-y-auto">
          <DocumentosPage />
        </TabsContent>

        <TabsContent value="membros" className="flex-1 overflow-y-auto">
          <MembrosPage />
        </TabsContent>

        <TabsContent value="arvore" className="flex-1 overflow-y-auto">
          <ArvoreGenealogicaPage />
        </TabsContent>
      </Tabs>
    </>
  )
}
