# Auditoria de Design Premium — GoNext On

**Papel:** Head of Design / Senior Product Designer
**Objetivo:** elevar o GoNext On ao padrão visual e de usabilidade de Linear, Notion, Stripe Dashboard, Figma e Slack.
**Escopo analisado:** Dashboard, Empresas (lista e detalhe), Projeto (detalhe), Indicadores (lista, banco de perguntas, criação, editor), Acompanhamento, Operadores, Resultados (consolidado, respondentes, consultor, comparativo), navegação global (Sidebar/Topbar).

---

## 0. Avaliação de Experiência Premium (diagnóstico geral)

| Pergunta | Resposta | Por quê |
|---|---|---|
| Parece moderno? | Parcialmente | Usa shadcn/ui + Tailwind v4, OKLCH, gráficos recharts — base tecnológica atual. Mas a execução visual ainda tem traços de "admin template": muitas tabelas densas em `text-[10px]`/`text-[11px]`, ícones pequenos demais, cores hex hardcoded fora do design system. |
| Transmite confiança? | Em parte | A paleta institucional (navy `#003D66`, roxo `#2C2B7A`) e os gauges/donuts dão seriedade. Falta consistência: cada tela usa um tom de cinza/borda diferente (`#E8E8F0`, `#EEEEEE`, `#E5E5EE`, `#F0F0F4`...), o que destrói a sensação de "sistema único". |
| Parece caro? | Não ainda | Densidade alta, tipografia muito pequena (10–11px em texto de apoio), poucos espaços em branco generosos, sombras quase ausentes, hover states simples. Produtos "caros" usam mais espaço negativo, tipografia maior em hierarquia, motion sutil e empty states ilustrados. |
| Transmite inovação? | Os gráficos sim, o resto não | Gauge de maturidade, donuts e o mapa do Brasil são diferenciais fortes. Mas tabelas HTML cruas, selects nativos do navegador e diálogos simples quebram essa percepção nas telas operacionais (Operadores, Acompanhamento, Indicadores). |
| Parece tecnologicamente avançado? | Sim, na análise; não, na operação | A profundidade analítica (gauge, breakdown por subtema, mapa por unidade, IA mencionada em insights) é avançada. As telas de gestão (CRUD de operadores, indicadores, empresas) parecem genéricas. |

**Resumo:** o produto tem um "motor" analítico forte mas uma "carroceria" inconsistente — paleta fragmentada, tipografia minúscula, componentes nativos do browser (selects, checkboxes, tabelas HTML) ao lado de componentes shadcn refinados. O salto para "referência de mercado" vem mais de **consistência, espaço em branco, tipografia e polimento de microinterações** do que de reformular telas inteiras.

---

## 1. Visual Design

### 1.1 Cores — problema crítico de consistência

O `globals.css` define um design system OKLCH limpo (`--primary`, `--border`, `--secondary`, `--muted` etc.), mas **a maioria das telas ignora os tokens** e usa hex hardcoded ad-hoc:

- Bordas: `#E8E8F0` (sidebar/topbar/acompanhamento), `#EEEEEE` (operadores/acompanhamento), `#E5E5EE` (empresas/inputs), `#F0F0F4`, `#E0E0E8`, `border-border` (token) — **6 tons de cinza para a mesma função**.
- Texto secundário: `#888`, `#666`, `#555`, `#AAAAAA`, `#9999AA`, `#6B6B80`, `text-muted-foreground` — **7 variações** para "texto de apoio".
- Roxo de marca: `#534AB7` (UI/score) vs `#2C2B7A` / `--primary` (sidebar ativo, navy `#003D66` para identidade). Três roxos/azuis "de marca" competindo.
- Verde sucesso: `#639922`/`#3B6D11`/`#0F6E56` usados de forma intercambiável para "positivo".

**Impacto: Alto.** Isso é o que mais barateia a percepção visual — cada tela "parece" de um produto ligeiramente diferente.

**Solução recomendada:**
1. Migrar todos os hex hardcoded para tokens semânticos no `globals.css`/`@theme`: `--color-success`, `--color-warning`, `--color-danger`, `--color-info`, `--color-border-subtle`, `--color-text-secondary`, `--color-text-tertiary`.
2. Definir **uma única escala de cinza neutra** (ex.: `slate` 50→900) e mapear `border`, `muted-foreground`, `placeholder` a ela.
3. Consolidar a marca em **dois tons**: `--brand-primary` (roxo `#534AB7`/`#2C2B7A` para ações e dados) e `--brand-identity` (navy `#003D66`, reservado a logo/branding institucional, não para botões/links).
4. Cores semânticas (sucesso/alerta/erro/info) com 1 valor de texto + 1 de fundo cada, reaproveitando o que já existe em `badgeVariants` (`red`, `amber`, `green`, `blue`, `teal`, `gray`) — esses já são bons, só faltam ser a **única fonte de verdade**.

**Benefício esperado:** percepção imediata de "produto único e cuidado" (consistência), reduz tempo de manutenção, base para dark mode real (já existe `.dark` no CSS mas nada o usa).

### 1.2 Tipografia

- Escala atual é dominada por `text-[10px]`, `text-[11px]`, `text-xs` (12px) — texto de apoio, badges, labels de tabela em 10–11px é **abaixo do recomendado para WCAG/legibilidade** (mínimo confortável ~12px, ideal 13px para metadados).
- Pouca hierarquia de peso: a maior parte do produto usa `font-semibold` para tudo que é "importante", sem uma escala de `font-medium/semibold/bold` por nível.
- Títulos de página ficam em `text-base font-semibold` (16px) — para um dashboard "premium" como Linear/Stripe, títulos de página costumam ser `text-lg`/`text-xl` (18–20px) com `font-semibold` e tracking levemente negativo.

**Impacto: Médio-Alto** (acessibilidade + percepção de qualidade).

**Solução recomendada — escala tipográfica única:**

| Token | Tamanho | Uso |
|---|---|---|
| `text-display` | 24px / font-bold | Score hero, números grandes (dashboard cards, gauges) |
| `text-h1` | 18px / font-semibold | Título de página (PageHeader) |
| `text-h2` | 14px / font-semibold | Título de card/seção |
| `text-body` | 13px / font-normal | Texto padrão de tabelas, listas, formulários |
| `text-caption` | 12px / text-muted-foreground | Metadados, datas, labels secundários |
| `text-micro` | 11px (uso restrito) | Apenas badges/pills muito pequenos |

Eliminar `text-[10px]` do produto — nada deveria ser menor que 11px.

### 1.3 Espaçamento, grid e densidade

- `PageHeader` usa `p-4`/`p-5` consistentemente — bom.
- Mas dentro das telas, paddings de card variam entre `p-3`, `p-3.5`, `p-4`, `p-5` sem critério aparente (ex.: empresas usa `p-3.5` na linha, dashboard usa `p-4`/`p-5`).
- Tabelas (Operadores, Acompanhamento) são densas: `px-4 py-3` com fonte 11–12px e zebra striping (`bg-[#FAFAFA]`) — funcional, mas visualmente "Excel". Produtos premium usam **linha mais alta (py-3.5/py-4), sem zebra, com hover sutil e bordas quase invisíveis** (border-color ~5% opacity).
- Grids fixos `grid-cols-2`/`grid-cols-3`/`grid-cols-4` quebram em telas menores (não há `xl:`/`2xl:` responsivos) — em monitores ultrawide, 4 cards de stat ficam esticados; em notebooks 13", podem apertar.

**Solução:**
1. Definir escala de espaçamento em múltiplos de 4: `--space-1..8` (4/8/12/16/20/24/32/40px) e usar consistentemente (cards = 16–20px internos, gaps entre cards = 12–16px).
2. Tabelas: aumentar para `py-3.5`, remover zebra striping, usar `divide-y` com `border-color` em ~`#F0F0F4` a 60% e hover `bg-muted/40`.
3. Adicionar breakpoints responsivos (`lg:grid-cols-2 xl:grid-cols-3`) em todos os grids fixos.

### 1.4 Elevação, bordas e cantos

- `Card` usa `ring-1 ring-foreground/10` (sem sombra real) — visual "flat", o que é uma escolha válida (estilo Notion), mas então **hover states deveriam ganhar sombra** para dar profundidade/feedback (já ocorre em alguns lugares com `hover:shadow-sm`, mas não em todos — ex. cards do Acompanhamento e tabela de Operadores não têm nenhum estado de elevação).
- `radius` = 0.5rem (8px) para a maioria, mas `PageHeader` usa `rounded-xl` (12px) e badges usam `rounded-4xl` (pill) — ok, mas formalizar: **8px para inputs/botões, 12px para cards/containers, pill para badges/avatares**.

---

## 2. Componentes — auditoria

### 2.1 Inventário atual

| Componente | Estado | Observações |
|---|---|---|
| Button | ✅ Bom | `cva` com variantes consistentes (default/outline/secondary/ghost/destructive/link), tamanhos xs→lg+icon. Falta variante `loading` (spinner inline). |
| Card | ✅ Bom | Flat, com `CardHeader/Title/Content/Footer`. Falta variante "interativa" padronizada (hoje cada tela reimplementa `hover:border-[#CECBF6] hover:shadow-sm` manualmente). |
| Badge | ✅ Bom, subutilizado | Já tem variantes semânticas (`red/amber/green/blue/teal/gray`) — mas várias telas usam `<span>` customizado em vez do Badge (ex. dashboard usa `<span className="text-[10px] font-semibold text-amber-700 bg-amber-100...">` ao invés de `<Badge variant="amber">`). |
| Input | OK | Não vi customizações além do shadcn padrão — falta variante de erro inline visual (hoje só `InlineError` separado, sem destacar a borda do campo). |
| Select | ❌ Nativo do browser | `<select>` HTML cru em Operadores, Empresas (Setor), Acompanhamento (filtros), Resultados (respondente). Visualmente destoa muito do resto (sem ícone de chevron customizado, sem animação de abertura, fonte do SO em alguns navegadores). |
| Dialog | ✅ Bom | shadcn Dialog com Header/Title/Description/Footer — consistente. |
| ConfirmDialog | ✅ Bom | Padrão claro para ações destrutivas. |
| Tabs / PageTabs | ✅ Bom, mas duplicado | Existem `Tabs` (radix, em Operadores/Resultados) e `PageTabs` (custom, em Empresa detalhe/Projeto/Indicadores) — dois sistemas de abas com visual ligeiramente diferente. |
| Tabela | ❌ HTML cru | `<table>` manual em Operadores e Acompanhamento, sem componente `Table` reutilizável, sem sort, sem paginação, sem estados de loading/empty padronizados (Operadores tem empty state próprio, Acompanhamento não trata). |
| Toast | ✅ Muito bom | `ToastProvider`/`useToast`, variantes success/error/info, animação `slide-in-from-bottom-2`. |
| EmptyState | ✅ Bom, subutilizado | Existe e é usado em Resultados/Projeto, mas Acompanhamento, Indicadores (lista vazia) e outras listas vazias usam `<div>` de texto cru em vez do componente. |
| Tooltip | ❌ Ausente | Nenhum uso de tooltip nativo do shadcn — várias ações usam `title=""` HTML (tooltip do navegador, sem estilo, delay longo, sem suporte a touch). |
| Skeleton/Loading | ❌ Ausente | Não há nenhum skeleton ou estado de carregamento — tudo é renderizado síncrono com mock data. Em produção (dados reais via API) isso vai gerar "pop-in" feio. |
| Avatar | ✅ Existe | Usado no Topbar (`Avatar`/`AvatarFallback`), mas as "iniciais em quadrado roxo" espalhadas pelo produto (`w-9 h-9 rounded-lg bg-[#EEEDFE]`) são reimplementadas manualmente dezenas de vezes em vez de usar `Avatar`. |
| Breadcrumb | ❌ Ausente / inconsistente | `PageHeader` aceita `breadcrumb` mas quase nenhuma tela o usa — empresa detalhe e projeto detalhe usam botão "← Voltar" textual em vez de breadcrumb estrutural. |
| Accordion | Existe (`accordion.tsx`) mas o "detalhamento por tema" em Empresa Detalhe reimplementa accordion manualmente com `useState<string|null>` + chevron — duplica o componente já disponível. |

### 2.2 Componentes novos recomendados

1. **`<DataTable>`** genérico (header sortável, zebra opcional, estados loading/empty/error, paginação ou "carregar mais"), substituindo as `<table>` manuais de Operadores e Acompanhamento.
2. **`<Select>` shadcn** (Radix Select) substituindo todos os `<select>` nativos — ganha ícone de chevron, animação, busca opcional, consistência de altura/borda com `Input`.
3. **`<Tooltip>`** shadcn para todos os botões de ícone (arquivar, editar, excluir, notificar) — hoje dependem de `title` nativo.
4. **`<Skeleton>`** para cards, linhas de tabela e gráficos — necessário antes de plugar dados reais.
5. **`<StatCard>`** padronizado para os "cards de número grande" (dashboard tem 3, mas o padrão deveria ser reutilizável em outras telas, ex. Acompanhamento, Operadores).
6. **`<PageBreadcrumb>`** simples para empresa → projeto → indicador, substituindo "← Voltar" por trilha clicável (`Empresas / Plantar Agro / Avaliação de Compliance`).
7. **`<ScoreBadge>`** unificando os 3 lugares que calculam `scoreColor`/`scoreBg` manualmente (dashboard, empresas, empresa detalhe) numa função utilitária + componente único.
8. Unificar `Tabs` vs `PageTabs` num único componente parametrizável.

---

## 3. UX Writing & Copy

Pontos levantados e reescritas sugeridas:

| Onde | Atual | Problema | Sugestão |
|---|---|---|---|
| Dashboard, banner | "Olá, Helena! 👋 Bem-vinda ao GoNext On — sua plataforma de diagnóstico de governança corporativa." | Emoji solto destoa do tom corporativo do restante; "Bem-vinda" toda vez é cansativo após o 1º acesso. | "Olá, Helena. Aqui está o panorama das suas empresas hoje." (sem emoji; foco em valor imediato, não em boas-vindas repetidas) |
| Topbar search | "Buscar empresa, indicador ou projeto..." | Bom, claro. | Manter — mas implementar funcionalmente (hoje é decorativo na maioria das telas). |
| Empresas, empty state | "Nenhuma empresa encontrada para “{search}”" | Correto, mas sem próximo passo. | "Nenhuma empresa encontrada para “{search}”. Tente outro termo ou [cadastre uma nova empresa]." |
| Indicadores pendentes (dashboard) | "Notifique os respondentes para garantir o andamento dos projetos." | Tom de aviso genérico, sem ação direta. | "X respondentes ainda não preencheram. [Notificar todos]" — copy + CTA acionável. |
| Acompanhamento, botão | "Reenviar selecionados (N)" | Ok, mas "reenviar" pressupõe que já foi enviado — para "Convites enviados" status faz sentido, mas para "Aguardando início" (0/8) seria o primeiro envio. | Diferenciar: "Enviar convites" (primeira vez) vs. "Reenviar lembrete (N)" (já enviado). |
| ConfirmDialog "Arquivar empresa?" | "...será removida da lista de empresas ativas. Você poderá reativá-la depois." | Boa — clara e reversível. | Manter como padrão de copy para todas as ações destrutivas reversíveis. |
| ConfirmDialog "Excluir operador?" | "...perderá o acesso ao backoffice. Essa ação não pode ser desfeita." | Boa, mas inconsistente com "Arquivar" (uma é reversível, outra não — ok que sejam diferentes, mas falta indicar visualmente essa diferença, ex. ícone de alerta mais forte para irreversíveis). | Adicionar ícone/cor mais intensa para ações **irreversíveis** vs. apenas `variant="destructive"` igual para ambas. |
| Indicador "Resultado parcial" | "Resultado parcial — exibindo X de Y respostas. O resultado final e a avaliação do consultor ficam disponíveis quando todos concluírem." | Muito boa — clara, define expectativa. | Modelo a replicar em outros estados parciais do produto. |
| Sidebar | "Sair" | Ok. | Manter. |
| Botões "Nova Empresa" / "Novo Indicador" / "Novo Usuário" | Padrão "Novo(a) X" | Consistente — bom. | Manter padrão `Novo/Nova + substantivo`. |
| Análise > "Comparar com anterior" (dialog) | "Esta é a primeira avaliação registrada... A comparação ficará disponível após o próximo diagnóstico." | Boa, didática. | Manter. |

**Padrão geral recomendado:** toda mensagem de erro/vazio/confirmação deve responder a 3 perguntas em ≤2 frases: *o que aconteceu, por que, o que fazer agora* (ou por que não há ação). O produto já acerta isso em alguns toasts e no "resultado parcial" — falta aplicar uniformemente.

---

## 4. Fluxos de Navegação

### 4.1 Mapeamento

- **Fluxo principal:** Dashboard → Empresas (lista) → Empresa (detalhe, 4 abas: Visão Geral / Projeto / Cronograma / Usuários) → dentro de "Projeto" → Indicador (drilldown: Respondentes/Resultados) → Respondente (resultado individual).
- **Fluxo de gestão de conteúdo:** Indicadores (Lista / Banco de Perguntas / Criar Novo) → Editor de indicador.
- **Fluxo de acompanhamento:** Acompanhamento (tabela cross-empresa) → "Ver resultado" → `/analise/resultados` (página separada, mas conceitualmente é o mesmo "Resultados" que aparece dentro de Empresa → Projeto → Indicador → Resultados).
- **Administrativo:** Operadores (CRUD simples).

### 4.2 Problemas identificados

1. **Duplicação conceitual de "Resultados".** Existem pelo menos dois lugares que mostram resultado de diagnóstico: `app/analise/resultados/page.tsx` (com tabs Consolidado/Por respondente/Avaliação Consultor/Comparativo) e o drilldown dentro de `empresas/[id]` → Projeto → Indicador → "Resultados" (com Gauge, Temas, Detalhamento, Resultados Individuais, Avaliação do Consultor). São visualmente diferentes para a mesma informação. **Risco:** usuário que chega por Acompanhamento vê um layout, e o mesmo dado dentro de Empresa vê outro — quebra o modelo mental.
   - **Solução:** unificar em um único componente "ResultadoIndicador" reutilizável, renderizado tanto no drilldown da empresa quanto na rota `/analise/resultados` (com query param da empresa/indicador).

2. **Navegação por abas dentro de abas.** Empresa detalhe tem 4 abas de topo; dentro da aba "Projeto" há sub-abas de indicador (Respondentes/Resultados) implementadas como botões customizados (não `Tabs`); dentro de Resultados há ainda accordion por tema e drilldown por respondente. São **4 níveis de profundidade** sem breadcrumb — fácil se perder e difícil voltar a um ponto específico (o "← Voltar" só volta um nível, perde o estado anterior em alguns casos).
   - **Solução:** breadcrumb persistente (`Empresas / Plantar Agro / Avaliação de Compliance / Maria Silva`) + preservar estado de aba na URL (query params), permitindo deep-link e botão voltar do navegador funcionar de forma previsível.

3. **CTAs que levam ao lugar "errado".** No Dashboard, o card "Projetos em Atraso" tem `<Link href="/empresas">` genérico (não leva ao projeto específico), enquanto os cards individuais de `projetosAtraso` linkam para `/empresas/${p.id}` — inconsistente (já corrigido parcialmente na sessão anterior para `empresasAtivas`/`indicadoresPendentes`, mas o card-resumo do topo ainda é genérico).

4. **Busca decorativa.** O campo de busca do Topbar (presente em quase todas as páginas) não tem `value`/`onChange` — não funciona. Em páginas como Empresas e Operadores existe uma segunda busca (funcional) dentro do `PageHeader`. **Dois campos de busca na mesma tela, um funcional e outro não**, é confuso.
   - **Solução:** decidir um único padrão — busca global no Topbar (com resultados cross-entidade, estilo Linear/Notion `Cmd+K`) **ou** busca local por página (atual), não ambos. Recomendo: Topbar vira um **command palette (`Cmd+K`)** de busca global + navegação rápida (alto impacto de percepção "premium"), e a busca local de cada lista permanece como filtro de tabela.

5. **Acompanhamento vs. Empresas.** "Acompanhamento de Respostas" mostra essencialmente os mesmos projetos/indicadores que aparecem dentro de cada empresa, mas como uma visão cross-empresa — ótimo conceito (visão do consultor/gestor), mas **não está acessível pelo Sidebar** (não há item de menu para `/acompanhamento` nem `/analise/resultados` em `sidebar.tsx`). Hoje só é alcançável a partir de... nenhum lugar visível — são "telas órfãs".
   - **Solução:** adicionar "Acompanhamento" ao Sidebar (provavelmente entre Dashboard e Empresas, é uma visão operacional do dia a dia).

### 4.3 Reorganização da navegação (proposta)

```
Sidebar
├── Dashboard
├── Acompanhamento        ← novo item (visão cross-empresa do dia a dia)
├── Empresas
│     └── [empresa] → Visão Geral | Projetos | Cronograma | Usuários
│           └── [projeto] → Visão Geral | Respondentes | Resultados | Avaliação | Documentos | Histórico
├── Indicadores  → Lista | Banco de Perguntas | Criar Novo
└── Operadores
```

---

## 5. Design System — recomendações de tokens

```
Cores
  --color-brand-50..900       (escala roxa, base #534AB7)
  --color-success-fg / -bg    (#3B6D11 / #EAF3DE)
  --color-warning-fg / -bg    (#BA7517 / #FAEEDA)
  --color-danger-fg / -bg     (#A32D2D / #FCEBEB)
  --color-info-fg / -bg       (#185FA5 / #E6F1FB)
  --color-neutral-50..900     (1 escala única de cinza para texto/borda/fundo)

Tipografia
  --text-display: 24px/1.2 700
  --text-h1: 18px/1.3 600
  --text-h2: 14px/1.4 600
  --text-body: 13px/1.5 400
  --text-caption: 12px/1.4 400 (cor neutral-500)

Espaçamento
  4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 (px)

Raios
  --radius-sm: 8px   (inputs, botões, badges quadrados)
  --radius-md: 12px  (cards, painéis)
  --radius-full: pill (badges, avatares)

Elevação
  --shadow-none (cards em repouso)
  --shadow-hover: 0 2px 8px rgba(16,24,40,.06)
  --shadow-modal: 0 12px 32px rgba(16,24,40,.16)

Ícones
  lucide-react, tamanhos padronizados: 12 (micro/badge) · 14 (inline) · 16 (default) · 20 (destaque)
```

Biblioteca de componentes alvo (para chegar a "Linear-like"): Button, Input, Select (Radix), Textarea, Checkbox/Radix Checkbox, Switch, Badge, Avatar, Card, DataTable, Tabs (unificado), Dialog, Drawer (novo — para detalhes rápidos sem sair da lista, ex. clicar numa empresa abre drawer lateral em vez de navegar), Tooltip, Toast, EmptyState, Skeleton, Breadcrumb, CommandPalette (`Cmd+K`), StatCard, ScoreBadge/GaugeMini.

---

## 6. Motion Design

Hoje praticamente não há motion além de `transition-all`/`transition-colors` em hovers e a animação de toast (`slide-in-from-bottom-2 fade-in`). Propostas:

| Interação | Comportamento recomendado | Duração / easing |
|---|---|---|
| Hover em card clicável | leve elevação (`shadow-sm` + `translateY(-1px)`) | 150ms ease-out |
| Hover em linha de tabela/lista | background fade-in | 100ms linear |
| Botão `active`/press | `scale(0.98)` (já existe `active:translate-y-px` — trocar por scale sutil, mais "tátil") | 80ms ease-in |
| Abertura de Dialog/Drawer | fade + scale 0.98→1 (Dialog) / slide-in-from-right (Drawer) | 200ms cubic-bezier(0.16,1,0.3,1) |
| Troca de Tabs | conteúdo faz fade+slide vertical curto (4px) | 150ms ease-out |
| Accordion (detalhamento por tema) | já usa `accordion-down/up` do tw-animate-css — ok, manter |
| Expansão de barra de progresso/score | animar `width`/`stroke-dashoffset` de 0 ao valor real ao montar (hoje `isAnimationActive={false}` nos gráficos recharts — **desligado**) | 600–800ms ease-out, leve atraso escalonado (stagger 50ms) entre itens de uma lista |
| Toast | manter slide-in-from-bottom, adicionar leve "pop" na entrada do ícone | 200ms |
| Loading / processamento (ex. gerar resultado) | Skeleton com shimmer sutil, não spinner genérico | shimmer 1.5s infinite |
| Sucesso (ex. "Resposta enviada") | ícone check com pequeno bounce/scale | 300ms spring |
| Erro de validação | input com leve "shake" horizontal (2-3px, 2 ciclos) + borda vermelha | 200ms |
| Sidebar item ativo | barra lateral (`border-l`) anima de altura 0→100% ao trocar de rota | 200ms ease-out |
| Notificar respondente (ConfirmDialog) | botão muda para "Notificado ✓" com fade, sem reload | 200ms |

**Princípio geral:** nada acima de ~300ms para microinterações; transições de tela/painel até 250ms. Easing `ease-out` para entradas, `ease-in` para saídas. Hoje os gráficos recharts têm `isAnimationActive={false}` em todos os componentes (`DonutChart`, `GaugeChart`, `TemaDonut`, etc.) — **ligar a animação de entrada é o quick win de motion mais visível** (gauges "enchendo" ao carregar a página transmitem qualidade imediatamente).

---

## 7. Benchmark de Mercado

| Critério | GoNext On hoje | Linear / Stripe / Notion |
|---|---|---|
| Densidade tipográfica | Muito alta (10–11px comum) | Moderada (12–14px), mais espaço em branco |
| Paleta | Fragmentada (10+ tons de cinza/roxo hardcoded) | 1 escala neutra + 1-2 cores de marca, tokens rígidos |
| Tabelas | HTML cru, zebra striping | Linhas altas, sem zebra, hover sutil, ações reveladas no hover |
| Inputs/Selects | Mistura de shadcn Input + `<select>` nativo | 100% componentizado, mesma altura/raio |
| Motion | Quase nenhum | Transições de 100-250ms onipresentes, gráficos animam ao montar |
| Busca | Decorativa no topo | Command palette (`Cmd+K`) global |
| Empty/Loading states | Inconsistente, sem skeleton | Skeletons em toda carga assíncrona, empty states ilustrados |
| Navegação profunda | Sem breadcrumb, "← Voltar" | Breadcrumb persistente + URLs deep-linkable |

**Maior gap único:** consistência de design tokens + motion em gráficos/transições. São os dois itens que, historicamente, mais mudam a percepção de "produto caro" sem exigir redesenho de telas.

---

## 8. Análise por tela — problemas, impacto, solução, benefício

### 8.1 Dashboard (`app/dashboard/page.tsx`)
- **Problemas:** (1) banner com emoji "👋" destoa do tom corporativo; (2) card-resumo "Projetos em Atraso" linka para `/empresas` genérico em vez do projeto específico; (3) `scoreColor`/`scoreBg` duplicados aqui e em outras 2 telas; (4) badges customizados com `<span>` em vez de `<Badge>`; (5) gráficos/barras sem animação de entrada.
- **Impacto:** Médio (primeira impressão do produto).
- **Solução:** remover emoji, padronizar badges, extrair `scoreColor`/`scoreBg`/`ScoreBadge` para `lib/`, corrigir link do card-resumo, ativar animação das barras de progresso.
- **Benefício:** percepção de qualidade, consistência visual desde a primeira tela, manutenção mais simples.

### 8.2 Empresas — Lista (`app/empresas/page.tsx`)
- **Problemas:** (1) já convertido para lista de cards nesta sessão — bom; (2) busca duplicada (Topbar decorativa + busca local funcional); (3) `<select>` nativo no diálogo "Nova Empresa" (Setor); (4) sem ordenação (por score, por última atividade).
- **Impacto:** Baixo-Médio.
- **Solução:** remover/conectar busca do Topbar, trocar `<select>` por componente Select estilizado, adicionar dropdown de ordenação no header da lista.
- **Benefício:** usabilidade (encontrar empresa relevante mais rápido), consistência de componentes.

### 8.3 Empresa — Detalhe (`app/empresas/[id]/page.tsx`)
- **Problemas:** (1) arquivo com ~2500 linhas — sintoma de que várias telas conceituais (Visão Geral, Resultados de indicador, Resultado individual de respondente, Cronograma) estão amassadas num único componente, dificultando manutenção e consistência; (2) "Resultados" duplica layout do `/analise/resultados`; (3) accordion de temas reimplementado manualmente em vez de usar `components/ui/accordion.tsx`; (4) gauges/donuts com `isAnimationActive={false}`; (5) navegação interna por `useState` (sub-views "respondentes/resultados", "selectedRespondente") não reflete na URL — back do navegador sai da página inteira em vez de voltar um nível.
- **Impacto:** Alto (é a tela mais usada e mais complexa do produto).
- **Solução:** quebrar em subcomponentes/arquivos por aba (`VisaoGeral`, `ProjetoTab`, `CronogramaTab`, `UsuariosTab`, `ResultadoIndicador`, `RespondenteResultado`); usar `Accordion` do design system; mover sub-navegação para query params (`?tab=resultados&indicador=2&respondente=Carlos`); ativar animações dos gráficos.
- **Benefício:** consistência com Resultados, navegação com URL compartilhável, base de código sustentável, percepção de fluidez.

### 8.4 Projeto — Detalhe (`app/projetos/detalhe/page.tsx`)
- **Problemas:** (1) 6 abas (Visão Geral, Respondentes, Resultados, Avaliação Consultor, Documentos, Histórico) — possível sobreposição com as abas de Empresa Detalhe (Projeto/Cronograma); checar se as duas telas não estão competindo pelo mesmo conceito; (2) busca "Buscar respondente..." dentro da aba Respondentes — ok, mas decorativa? confirmar `value`/`onChange`.
- **Impacto:** Médio-Alto (potencial confusão de IA — duas telas para "projeto").
- **Solução:** mapear se `projetos/detalhe` e a aba "Projeto" de `empresas/[id]` são a mesma entidade vista de formas diferentes; se sim, consolidar em uma só rota (`/empresas/[id]/projetos/[projetoId]`) com as 6 abas, eliminando duplicação.
- **Benefício:** elimina ambiguidade de IA, reduz superfície de manutenção, fluxo mais previsível.

### 8.5 Indicadores (`app/indicadores/page.tsx`) + Editor (`app/indicadores/editor/page.tsx`)
- **Problemas:** (1) 3 abas (Lista, Banco de Perguntas, Criar Novo) — "Criar Novo" como aba em vez de fluxo dedicado/dialog pode ficar perdido entre os outros dois; (2) editor de pergunta usa modal próprio ("Editar pergunta") — confirmar consistência com `Dialog` padrão; (3) `EmptyState` usado corretamente aqui — bom exemplo a replicar.
- **Impacto:** Médio.
- **Solução:** considerar mover "Criar Novo Indicador" para um botão de ação no header (`+ Novo Indicador`) que abre o editor em tela cheia/drawer, em vez de competir como 3ª aba ao lado de "visualizar".
- **Benefício:** hierarquia mais clara entre "consultar" (Lista/Banco) e "criar" (ação).

### 8.6 Acompanhamento (`app/acompanhamento/page.tsx`)
- **Problemas:** (1) tabela HTML crua com `<select>` nativos para filtros; (2) não está no Sidebar (tela órfã); (3) "Reenviar selecionados" sempre com o mesmo label, mesmo para projetos que nunca tiveram envio (0/8); (4) card "Detalhe — Plantar Agro · respondentes" é hardcoded/estático, não reage à seleção da tabela acima — parece protótipo não conectado.
- **Impacto:** Alto (tela importante para consultores, mas estruturalmente "solta").
- **Solução:** adicionar ao Sidebar; trocar `<table>`/`<select>` por `DataTable`/`Select` do design system; tornar o card de detalhe dinâmico (reflete a linha clicada/selecionada); diferenciar copy "Enviar convites" vs "Reenviar lembrete".
- **Benefício:** tela passa a ser navegável e confiável; consultor entende imediatamente o estado de cada projeto.

### 8.7 Operadores (`app/operadores/page.tsx`)
- **Problemas:** (1) tabela HTML crua, zebra striping, fonte `font-mono` para e-mail/whatsapp (estilo "dev tool", não necessariamente errado mas destoa do resto); (2) `<select>` nativo para Perfil no dialog; (3) sem busca por papel filtrável via UI (só texto livre).
- **Impacto:** Baixo (tela administrativa, baixa frequência de uso).
- **Solução:** migrar para `DataTable`, avaliar remover `font-mono` (ou aplicar só ao e-mail, não ao telefone), trocar `<select>` por Select.
- **Benefício:** consistência; menor prioridade relativa às telas de uso diário.

### 8.8 Resultados (`app/analise/resultados/page.tsx`)
- **Problemas:** já identificado em 4.2 — duplica conceito de "Resultados" do drilldown de indicador dentro de Empresa. Além disso: (2) `<select>` nativo para filtro de respondente no Topbar; (3) export PDF via `window.print()` — funcional mas rústico (sem preview, formatação de impressão não testada/garantida).
- **Impacto:** Alto (estratégico — é o "produto final" entregue ao cliente).
- **Solução:** unificar com o drilldown (ver 4.2); avaliar geração de PDF server-side/lib dedicada para layout de impressão consistente com a marca (capa, cabeçalho/rodapé, fontes).
- **Benefício:** entregável final mais profissional — diretamente ligado à percepção de valor do serviço de consultoria.

---

## 9. Priorização de Melhorias

### 1. Quick Wins (baixo esforço, alto impacto)
- Remover emoji do banner do Dashboard; revisar tom de toda a copy de boas-vindas.
- Trocar `<span>` customizados por `<Badge variant="...">` (Dashboard, Acompanhamento).
- Ativar `isAnimationActive` (true) em todos os gráficos recharts (gauges, donuts) — efeito "premium" imediato.
- Padronizar bordas/cinzas: substituir `#E8E8F0`/`#EEEEEE`/`#E5E5EE`/`#F0F0F4`/`#E0E0E8` por um único `border-border` (já existe no token).
- Aumentar `text-[10px]`/`text-[11px]` para no mínimo `text-xs` (12px) em badges, metadados e tabelas.
- Corrigir link do card-resumo "Projetos em Atraso" no Dashboard.
- Adicionar "Acompanhamento" ao Sidebar.
- Substituir `title=""` por `Tooltip` do shadcn nos botões de ícone (arquivar/editar/excluir/notificar).

### 2. Médio esforço
- Trocar todos os `<select>` nativos por `Select` (Radix/shadcn) — Empresas, Operadores, Acompanhamento, Resultados.
- Criar `DataTable` reutilizável e migrar Operadores e Acompanhamento.
- Extrair `scoreColor`/`scoreBg`/iniciais/avatar-roxo para utilitários e componente `ScoreBadge`/`Avatar` únicos.
- Unificar `Tabs` e `PageTabs` num só componente.
- Implementar busca global funcional no Topbar (ou removê-la das páginas onde é decorativa) — decidir entre filtro local vs. command palette.
- Tornar dinâmico o card "Detalhe — respondentes" do Acompanhamento.
- Adicionar `Skeleton` para estados de carregamento (preparação para dados reais).
- Diferenciar copy "Enviar convites" vs "Reenviar lembrete" conforme status do projeto.

### 3. Alto impacto estratégico
- Unificar a experiência de "Resultados" (drilldown dentro de Empresa × `/analise/resultados`) num único componente reutilizável — elimina inconsistência no entregável mais visível ao cliente final.
- Refatorar `empresas/[id]/page.tsx` (2500+ linhas) em subcomponentes por aba, com navegação refletida na URL (deep-linking, breadcrumb).
- Avaliar consolidação de `projetos/detalhe` com a aba "Projeto" de Empresa Detalhe — eliminar potencial entidade duplicada.
- Reescrever `globals.css`/tokens com a escala de cores e tipografia propostas (seção 5), aplicando-as em todas as telas — base para dark mode real e para qualquer evolução futura sem retrabalho.

### 4. Evoluções futuras (roadmap de design)
- Command palette global (`Cmd+K`) para busca e navegação rápida entre empresas/projetos/indicadores.
- Drawer lateral para visualizações rápidas (ex. clicar numa empresa na lista abre painel lateral com resumo, sem sair da lista).
- Geração de PDF de "Resultados" com layout de marca dedicado (substituir `window.print()`).
- Dark mode (tokens já existem em `.dark`, falta toggle + auditoria de contraste).
- Onboarding guiado para novos consultores/operadores (tour pelos principais fluxos).
- Auditoria formal de acessibilidade (WCAG AA): contraste de `text-[#888]`/`#AAAAAA` sobre branco está abaixo de 4.5:1 em vários pontos — revisar ao consolidar a escala de cinza.
