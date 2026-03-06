# Requirements: Marketplace Frontend

**Defined:** 2026-03-05
**Core Value:** Permitir que usuários comprem e vendam produtos com segurança, controle de estoque e pagamento por carteira interna em uma experiência única e clara.

## v1 Requirements

### Authentication

- [ ] **AUTH-01**: Usuário pode criar conta com email e senha
- [ ] **AUTH-02**: Usuário pode fazer login/logout e manter sessão ativa entre refreshes
- [ ] **AUTH-03**: Usuário pode recuperar senha por fluxo de redefinição

### Roles & Access

- [ ] **RBAC-01**: Usuário pode acumular papéis de admin, vendedor e comprador simultaneamente
- [ ] **RBAC-02**: Acesso a dashboards e ações é controlado por papel ativo/permissão

### Profile

- [ ] **PROF-01**: Usuário pode editar dados de perfil (nome, avatar e contato)
- [ ] **PROF-02**: Usuário pode visualizar seu próprio perfil atualizado no dashboard

### Catalog & Seller

- [ ] **CATA-01**: Comprador pode listar produtos com informações de preço e estoque disponível
- [ ] **CATA-02**: Comprador pode abrir página de detalhe de produto
- [ ] **SELL-01**: Vendedor pode cadastrar produto com nome, descrição, preço e estoque inicial
- [ ] **SELL-02**: Vendedor pode editar produto e ajustar estoque
- [ ] **SELL-03**: Sistema impede compra acima do estoque disponível

### Cart

- [ ] **CART-01**: Comprador pode adicionar e remover produtos do carrinho
- [ ] **CART-02**: Comprador pode atualizar quantidades no carrinho
- [ ] **CART-03**: Carrinho persiste durante sessão autenticada

### Wallet & Payments

- [ ] **WALL-01**: Usuário possui carteira interna com saldo atual
- [ ] **WALL-02**: Carteira registra histórico de movimentações (crédito/débito)
- [ ] **PAYM-01**: Checkout permite pagar pedido usando saldo da carteira
- [ ] **PAYM-02**: Checkout falha com mensagem clara quando saldo é insuficiente

### Orders

- [ ] **ORDR-01**: Finalização de compra gera pedido com itens, valores e status inicial
- [ ] **ORDR-02**: Comprador pode visualizar lista de "Minhas compras"
- [ ] **ORDR-03**: Comprador pode visualizar detalhes de um pedido realizado

### Admin

- [ ] **ADMN-01**: Admin pode visualizar e gerenciar usuários e papéis
- [ ] **ADMN-02**: Admin pode visualizar e moderar produtos cadastrados
- [ ] **ADMN-03**: Admin pode visualizar pedidos e movimentações da carteira para auditoria

## v2 Requirements

### Commerce Enhancements

- **COMM-01**: Sistema de avaliações e comentários de produtos
- **COMM-02**: Cupons e regras promocionais
- **COMM-03**: Notificações transacionais por email/push

### Payments

- **PAYX-01**: Integração com gateway externo (cartão, PIX)
- **PAYX-02**: Estorno parcial/total automatizado

## Out of Scope

| Feature | Reason |
|---------|--------|
| App mobile nativo | v1 focado em web para acelerar validação do produto |
| Marketplace multi-tenant completo | exige modelagem adicional de lojas e isolamento de dados |
| Programa de fidelidade/gamificação | não é essencial para validar fluxo principal de compra/venda |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| AUTH-03 | Phase 1 | Pending |
| RBAC-01 | Phase 1 | Pending |
| RBAC-02 | Phase 1 | Pending |
| PROF-01 | Phase 2 | Pending |
| PROF-02 | Phase 2 | Pending |
| CATA-01 | Phase 2 | Pending |
| CATA-02 | Phase 2 | Pending |
| SELL-01 | Phase 2 | Pending |
| SELL-02 | Phase 2 | Pending |
| SELL-03 | Phase 2 | Pending |
| CART-01 | Phase 3 | Pending |
| CART-02 | Phase 3 | Pending |
| CART-03 | Phase 3 | Pending |
| WALL-01 | Phase 4 | Pending |
| WALL-02 | Phase 4 | Pending |
| PAYM-01 | Phase 5 | Pending |
| PAYM-02 | Phase 5 | Pending |
| ORDR-01 | Phase 5 | Pending |
| ORDR-02 | Phase 5 | Pending |
| ORDR-03 | Phase 5 | Pending |
| ADMN-01 | Phase 6 | Pending |
| ADMN-02 | Phase 6 | Pending |
| ADMN-03 | Phase 6 | Pending |

**Coverage:**
- v1 requirements: 25 total
- Mapped to phases: 25
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-05*
*Last updated: 2026-03-05 after initial definition*
