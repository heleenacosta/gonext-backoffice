# Auditoria PO/UX — GoNext On

Varredura de todas as páginas (`dashboard`, `empresas`, `empresas/[id]`, `indicadores`, `indicadores/editor`, `projetos/detalhe`, `acompanhamento`, `analise/resultados`, `operadores`).

---

## 1. Crítico — botões e ações sem função

| Local | Item | Problema | Sugestão |
|---|---|---|---|
| `empresas/page.tsx:46` | Botão "Nova Empresa" (Topbar) | Sem `onClick` | Abrir dialog de cadastro de empresa (nome, setor, consultor responsável, indicador inicial) |
| `empresas/page.tsx:80` | Ícone "Arquivar empresa" (hover no card) | Só dá `stopPropagation`, não arquiva nada | Implementar `ConfirmDialog` de arquivamento + remover/mover o card |
| `empresas/[id]/page.tsx:1575` | "Vincular Indicador" (aba Projeto) | Sem `onClick` | Abrir dialog para selecionar indicador do banco e vincular à empresa |
| `empresas/[id]/page.tsx:1636` | "Adicionar" (Documentos do Projeto) | Sem `onClick` | Abrir input de upload (mesmo padrão usado no Cronograma) |
| `empresas/[id]/page.tsx:1650` | "Baixar" (cada documento) | Sem `onClick` | Disparar download do arquivo (mock: toast "Download iniciado") |
| `projetos/detalhe/page.tsx:271-272` | "Reenviar" / "Ver resp." (tabela de Respondentes) | Sem `onClick` | "Reenviar" → mesmo fluxo de `Reenviar pendentes`; "Ver resp." → abrir as respostas do respondente (reaproveitar `RespondenteResultado`) |
| `acompanhamento/page.tsx:127` | "Ver resultado" (status "Aguardando análise") | Sem `onClick`/navegação | Navegar para `/analise/resultados` (ou `/projetos/detalhe`) da empresa |
| `indicadores/page.tsx` (Lista de Indicadores) | Ícone "Excluir" (Trash2) | Só `stopPropagation`, sem lógica | Adicionar `ConfirmDialog` de exclusão |

---

## 2. Fluxos incompletos (abas placeholder)

| Local | Aba | Estado atual |
|---|---|---|
| `projetos/detalhe/page.tsx` | "Visão Geral" | Texto fixo, sem conteúdo real |
| `projetos/detalhe/page.tsx` | "Avaliação Consultor" | Texto fixo — já existe componente equivalente em `empresas/[id]` (`avaliacao`/estrelas) que pode ser reaproveitado |
| `projetos/detalhe/page.tsx` | "Documentos" | Texto fixo — já existe lista de documentos em `empresas/[id]` (ProjetoTab) que pode ser reaproveitada |
| `projetos/detalhe/page.tsx` | "Histórico" | Texto fixo |
| `analise/resultados/page.tsx` | "Avaliação Consultor" | Texto fixo — mesmo caso acima |
| `analise/resultados/page.tsx` | "Comparativo" | Texto fixo (a aba "Comparar com anterior" no topo já tem um empty state, mas a aba em si não) |

Esses cinco/seis pontos são, no fundo, o mesmo conteúdo (avaliação do consultor, documentos, histórico/comparativo) duplicado em três lugares (`empresas/[id]`, `projetos/detalhe`, `analise/resultados`) — vale considerar extrair como componentes compartilhados para evitar manter 3 versões.

---

## 3. Itens que deveriam ser clicáveis e não são

| Local | Item | Problema |
|---|---|---|
| `dashboard/page.tsx` | Cards de "Projetos em Atraso" | Têm `cursor-pointer` e hover, mas nenhum `onClick`/`Link` — usuário clica e nada acontece |
| `dashboard/page.tsx` | Linhas de "Indicadores Aguardando Resposta" | Têm `cursor-pointer` + `ChevronRight` no hover (sugerindo navegação), mas sem `Link`/`onClick` |
| `dashboard/page.tsx` | Linhas de "Empresas Ativas" | São `Link`, mas **todas apontam para `/empresas/1`** fixo, independente da empresa da linha — precisa usar o `id` real de cada empresa |

---

## 4. Melhorias visuais e de usabilidade

- **Dashboard**: os números dos 3 cards no topo (8 empresas, 4 indicadores, 3 projetos) e o badge "+2 adicionadas este mês" são hardcoded — não refletem os dados reais (`empresasData`, `acompanhamento`, etc.). Idealmente derivar dos mesmos arrays usados nas outras páginas para manter consistência.
- **Status "Em andamento"** no header de `projetos/detalhe` é um badge fixo — não muda conforme `pendentes`/progresso do projeto.
- **Tabela de Respondentes** em `projetos/detalhe` x **Acompanhamento**: ações parecidas ("Reenviar") têm comportamentos diferentes (uma funciona, a outra não) — padronizar.
- **Excluir indicador / arquivar empresa**: ambos precisam de confirmação (`ConfirmDialog`) já que são ações destrutivas, hoje nem sequer existem.
- **Banco de Perguntas** (recém-criado): falta ação de editar/excluir uma pergunta existente — hoje só é possível adicionar.
- **Empty states**: a maioria das listas já tem bons empty states (Análise, Acompanhamento); vale aplicar o mesmo padrão em "Documentos do Projeto" e "Histórico" quando vazios.

---

## Priorização sugerida

1. **Corrigir links quebrados do Dashboard** (Projetos em Atraso, Indicadores Aguardando, Empresas Ativas com `id` fixo) — alta visibilidade, é a primeira tela do app.
2. **"Ver resultado"/"Reenviar"/"Ver resp."** em Acompanhamento e Projetos/Detalhe — ações centrais do fluxo de acompanhamento.
3. **"Nova Empresa"** e **"Vincular Indicador"** — fluxos de criação que hoje são becos sem saída.
4. Completar abas placeholder reaproveitando componentes já existentes (Avaliação Consultor, Documentos).
5. Ações de exclusão/arquivamento com confirmação.
