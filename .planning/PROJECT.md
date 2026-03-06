# Marketplace Frontend

## What This Is

Aplicação web de marketplace tradicional com três papéis (admin, vendedor e comprador), permitindo que a mesma pessoa atue em múltiplos papéis ao mesmo tempo. O produto terá catálogo de produtos, carrinho, checkout e carteira interna, com dashboards separados para administração e para operações de compra/venda. O objetivo é cobrir o fluxo completo: cadastro/listagem de produto com estoque, compra e pagamento com carteira.

## Core Value

Permitir que usuários comprem e vendam produtos com segurança, controle de estoque e pagamento por carteira interna em uma experiência única e clara.

## Requirements

### Validated

- ✓ Base Angular 20 + SSR inicial configurada e executável — existing
- ✓ Estrutura inicial de rotas e bootstrap de aplicação pronta para expansão — existing
- ✓ Setup mínimo de testes unitários com Jasmine/Karma — existing

### Active

- [ ] Autenticação com papéis combináveis (admin/vendedor/comprador)
- [ ] Dashboard admin separado de dashboard comprador/vendedor
- [ ] Edição de perfil para usuário autenticado
- [ ] Cadastro e gestão de produtos com controle de estoque
- [ ] Listagem e detalhe de produtos para compra
- [ ] Carrinho de compras persistente
- [ ] Checkout com criação de pedido
- [ ] Pagamento com carteira interna
- [ ] Área “Minhas compras” para histórico do comprador

### Out of Scope

- App mobile nativo — foco inicial é web Angular SSR
- Marketplace multi-tenant (múltiplas lojas independentes) — aumenta complexidade de domínio para v1
- Integração com gateway externo de pagamento — v1 validará carteira interna primeiro

## Context

Projeto iniciado em Angular 20 standalone com SSR e roteamento habilitados. O código atual está em estágio de scaffold (sem domínio de negócio implementado). O mapeamento de código foi gerado em `.planning/codebase/` para orientar evolução brownfield. O domínio alvo é marketplace de produtos físicos/digitais com controle de estoque, pedido e carteira.

## Constraints

- **Tech stack**: Angular 20 + SSR Node/Express — manter coerência com base já criada
- **Arquitetura inicial**: Frontend-first com estrutura evolutiva — reduzir retrabalho no início
- **Qualidade**: TypeScript/Angular strict ativo — evitar dívida técnica estrutural
- **Escopo v1**: Fluxo completo de compra e venda com carteira interna — priorização por valor de negócio

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Usar Angular 20 SSR como base | Projeto já inicializado nessa stack e adequado para SEO/performance inicial | — Pending |
| Permitir múltiplos papéis por usuário | Requisito central do domínio e reduz duplicidade de contas | — Pending |
| Separar dashboards admin e comprador/vendedor | Clarifica responsabilidades e reduz complexidade de UI por contexto | — Pending |
| Priorizar carteira interna em v1 | Atende fluxo de pagamento sem dependência imediata de gateway externo | — Pending |

---
*Last updated: 2026-03-05 after initialization*
