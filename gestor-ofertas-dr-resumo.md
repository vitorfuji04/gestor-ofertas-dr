# Gestor de Ofertas DR – Resumo do Projeto

## O que é
Sistema simples e funcional (single-file HTML + vanilla JS + localStorage) para gerenciar uma operação de Direct Response com várias ofertas.

**Oferta matriz:** Tarot na Itália (cash cow).  
**Objetivo:** Visualizar e controlar o que precisa ser feito em cada oferta (matriz + testes), sem se perder.

---

## Funcionalidades atuais

### 1. Visualizações
- **Cards** → Visão geral de todas as ofertas
- **Kanban Geral** → Todos os passos de todas as ofertas juntos
- **Kanban por Oferta** → Cada oferta tem seu próprio Kanban (estilo Trello)

### 2. Gestão de Ofertas
- Criar nova oferta
- Editar oferta
- Excluir oferta
- Filtrar por: Todas / Matriz / Testes
- Exportar JSON

### 3. Próximos Passos
- Lista numerada por oferta
- Botão redondo (checkbox) para marcar como feito / não feito
- Status visual claro (A Fazer / Andamento / Concluído)

### 4. Tarefas Recorrentes
- Cadastro de tarefas que se repetem (ex: “Testar novos ads a cada 5 dias”)
- Aparecem **junto** com os próximos passos
- Mostra data do próximo vencimento
- Destaque quando atrasada
- Botão “Feito” que reinicia o contador

### 5. Outros
- Métricas por oferta (Gasto, Receita, Lucro, ROAS)
- Stats gerais no topo (incluindo contador de recorrentes atrasadas)
- Persistência em localStorage
- Design moderno (dark theme, glassmorphism)

---

## Arquivo principal

O sistema inteiro está em um único arquivo:

**`gestor-ofertas-dr.html`**

Ele é self-contained (HTML + CSS + JS). Basta abrir no navegador ou fazer deploy estático.

---

## Histórico de evolução

1. Versão inicial com Cards + CRUD básico
2. Design mais bonito
3. Adição de Kanban global
4. Deploy na Vercel (com problemas de upload/corrupção do arquivo)
5. Desativação da proteção SSO da Vercel
6. Adição de tarefas recorrentes
7. Refatoração das visualizações:
   - Kanban por Oferta
   - Checkboxes nos próximos passos
   - Recorrentes misturadas com próximos passos
   - Três modos de visualização

---

## Como fazer o deploy automático (para o Claude)

### Opção 1 – Vercel (recomendado)
1. Baixar o arquivo `gestor-ofertas-dr.html`
2. Criar/usar o projeto `gestor-ofertas-dr` na Vercel
3. Fazer deploy do arquivo como `index.html` (ou renomear)
4. A proteção SSO já foi desativada anteriormente

### Opção 2 – Qualquer host estático
- Cloudflare Pages
- Netlify
- GitHub Pages
- etc.

Basta subir o arquivo HTML.

---

## Dados de exemplo iniciais
A oferta **Tarot Itália** já vem pré-carregada com:
- 3 próximos passos
- 1 tarefa recorrente (“Testar novos ads a cada 5 dias”)

---

## Observações técnicas
- Chave do localStorage: `dr_offers_v3`
- Sem backend – tudo no browser
- Responsivo
- Sem dependências externas (além da fonte Inter opcional)

---

## Próximos passos sugeridos (se quiser evoluir)
- Drag & drop real no Kanban
- Notificações de tarefas atrasadas
- Histórico de conclusão das recorrentes
- Integração com Google Sheets ou banco real
- Modo claro/escuro

---

**Arquivo atual:** `gestor-ofertas-dr.html` (versão mais recente com todas as melhorias acima)
