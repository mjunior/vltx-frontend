# Roadmap: Marketplace Frontend

## Overview

Este roadmap estrutura a evolução do scaffold Angular SSR para um marketplace funcional com papéis combináveis (admin/vendedor/comprador), catálogo com estoque, carrinho, checkout e carteira interna. A ordem prioriza fundação de acesso, operações de catálogo e compra, seguido por administração e auditoria.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation Access** - Autenticação e base de autorização por papéis
- [ ] **Phase 2: Catalog & Seller Workspace** - Perfil, catálogo e gestão de produtos com estoque
- [ ] **Phase 3: Cart Experience** - Fluxo completo de carrinho persistente
- [ ] **Phase 4: Wallet Core** - Carteira interna e livro de movimentações
- [ ] **Phase 5: Checkout & Orders** - Pagamento por carteira e criação de pedidos
- [ ] **Phase 6: Admin Governance** - Dashboard admin e visão de auditoria operacional

## Phase Details

### Phase 1: Foundation Access
**Goal**: Entregar autenticação e autorização básica para múltiplos papéis por usuário
**Depends on**: Nothing (first phase)
**Requirements**: [AUTH-01, AUTH-02, AUTH-03, RBAC-01, RBAC-02]
**Success Criteria** (what must be TRUE):
  1. Usuário cria conta, autentica e recupera senha com sucesso
  2. Sessão permanece válida após refresh
  3. Sistema reconhece e aplica papéis múltiplos por usuário
**Plans**: 3 plans

Plans:
- [ ] 01-01: Estruturar autenticação e sessão base
- [ ] 01-02: Implementar modelo de papéis e autorização
- [ ] 01-03: Criar shell de navegação condicional por permissões

### Phase 2: Catalog & Seller Workspace
**Goal**: Disponibilizar perfil, listagem de produtos e gestão de produtos com estoque
**Depends on**: Phase 1
**Requirements**: [PROF-01, PROF-02, CATA-01, CATA-02, SELL-01, SELL-02, SELL-03]
**Success Criteria** (what must be TRUE):
  1. Vendedor cadastra e edita produto com estoque
  2. Comprador visualiza listagem e detalhe de produtos
  3. Sistema bloqueia compra quando estoque insuficiente
**Plans**: 3 plans

Plans:
- [ ] 02-01: Construir dashboard comprador/vendedor e perfil
- [ ] 02-02: Implementar catálogo público e página de detalhe
- [ ] 02-03: Implementar CRUD de produtos e regra de estoque

### Phase 3: Cart Experience
**Goal**: Entregar carrinho com operações de itens e persistência
**Depends on**: Phase 2
**Requirements**: [CART-01, CART-02, CART-03]
**Success Criteria** (what must be TRUE):
  1. Comprador adiciona/remove itens e altera quantidade
  2. Carrinho mostra totais corretos por item e total geral
  3. Carrinho persiste na sessão autenticada
**Plans**: 2 plans

Plans:
- [ ] 03-01: Implementar domínio e UI de carrinho
- [ ] 03-02: Persistência do carrinho e validações de estoque

### Phase 4: Wallet Core
**Goal**: Construir carteira interna com saldo e extrato de movimentações
**Depends on**: Phase 3
**Requirements**: [WALL-01, WALL-02]
**Success Criteria** (what must be TRUE):
  1. Usuário visualiza saldo atualizado da carteira
  2. Sistema grava movimentações de crédito e débito em histórico
  3. Movimentações ficam acessíveis no dashboard
**Plans**: 2 plans

Plans:
- [ ] 04-01: Modelar carteira e regras de saldo
- [ ] 04-02: Construir tela de extrato e integração com dashboard

### Phase 5: Checkout & Orders
**Goal**: Finalizar compra por carteira e registrar pedidos para comprador
**Depends on**: Phase 4
**Requirements**: [PAYM-01, PAYM-02, ORDR-01, ORDR-02, ORDR-03]
**Success Criteria** (what must be TRUE):
  1. Checkout cria pedido quando saldo suficiente
  2. Sistema bloqueia pagamento e comunica motivo quando saldo insuficiente
  3. Comprador vê histórico e detalhe de compras realizadas
**Plans**: 3 plans

Plans:
- [ ] 05-01: Implementar fluxo de checkout e validações de saldo
- [ ] 05-02: Criar criação/atualização de pedidos
- [ ] 05-03: Implementar área Minhas Compras

### Phase 6: Admin Governance
**Goal**: Entregar dashboard admin para controle de usuários, produtos e auditoria
**Depends on**: Phase 5
**Requirements**: [ADMN-01, ADMN-02, ADMN-03]
**Success Criteria** (what must be TRUE):
  1. Admin gerencia papéis de usuários
  2. Admin modera produtos e acompanha estoque
  3. Admin visualiza pedidos e movimentações da carteira para auditoria
**Plans**: 2 plans

Plans:
- [ ] 06-01: Construir dashboard e permissões administrativas
- [ ] 06-02: Implementar telas de auditoria operacional

## Progress

**Execution Order:**
Phases execute in numeric order: 2 → 2.1 → 2.2 → 3 → 3.1 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation Access | 0/3 | Not started | - |
| 2. Catalog & Seller Workspace | 0/3 | Not started | - |
| 3. Cart Experience | 0/2 | Not started | - |
| 4. Wallet Core | 0/2 | Not started | - |
| 5. Checkout & Orders | 0/3 | Not started | - |
| 6. Admin Governance | 0/2 | Not started | - |
