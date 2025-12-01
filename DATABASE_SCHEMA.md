# Documentação de Modelagem de Dados - Evalli

Esta documentação descreve a estrutura ideal de banco de dados para a aplicação **Evalli**, focada em escalabilidade, multi-tenancy (múltiplas empresas/barbearias usando o mesmo sistema) e integridade de dados.

## Visão Geral
- **SGBD**: PostgreSQL 15+
- **Chaves Primárias**: UUID v4 (para segurança e evitar enumeração)
- **Timezone**: UTC (convertido no front-end para o local do usuário)
- **Moeda**: DECIMAL(10, 2)

## Diagrama de Entidade-Relacionamento (Mermaid)

```mermaid
erDiagram
    BUSINESS ||--|{ USER : "possui"
    BUSINESS ||--|{ CLIENT : "possui"
    BUSINESS ||--|{ SERVICE : "oferece"
    BUSINESS ||--|{ APPOINTMENT : "gerencia"
    BUSINESS ||--|{ TRANSACTION : "registra"
    BUSINESS ||--|{ CAMPAIGN : "realiza"
    
    CLIENT ||--|{ APPOINTMENT : "agenda"
    SERVICE ||--|{ APPOINTMENT : "contém"
    
    APPOINTMENT ||--o| TRANSACTION : "gera"
    
    CAMPAIGN ||--|{ CAMPAIGN_LOG : "envia"
    CLIENT ||--|{ CAMPAIGN_LOG : "recebe"
```

---

## Tabelas

### 1. Businesses (Tenants)
Representa a empresa/estabelecimento (Barbearia, Salão, Clínica). Todos os dados do sistema são segregados por `business_id`.

| Coluna | Tipo | Constraints | Descrição |
|Data | | | |
| `id` | UUID | PK, Default gen_random_uuid() | Identificador único da empresa |
| `name` | VARCHAR(255) | NOT NULL | Nome do estabelecimento |
| `slug` | VARCHAR(100) | UNIQUE, NOT NULL | URL amigável para o catálogo digital (ex: evalli.app/barbearia-top) |
| `phone` | VARCHAR(20) | | Telefone de contato público |
| `settings` | JSONB | Default '{}' | Configurações visuais (logo, cores) e preferências |
| `is_whatsapp_connected` | BOOLEAN | Default FALSE | Status da integração com WA |
| `created_at` | TIMESTAMPTZ | Default NOW() | Data de criação |

### 2. Users (Autenticação)
Usuários que acessam o painel administrativo.

| Coluna | Tipo | Constraints | Descrição |
|Data | | | |
| `id` | UUID | PK | Identificador do usuário |
| `business_id` | UUID | FK -> businesses.id | Empresa à qual pertence |
| `name` | VARCHAR(255) | NOT NULL | Nome do usuário |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Email de login |
| `password_hash` | VARCHAR | NOT NULL | Hash da senha (Argon2 ou Bcrypt) |
| `role` | VARCHAR(50) | Default 'owner' | Papel (owner, employee, admin) |

### 3. Clients (CRM)
Base de clientes do estabelecimento.

| Coluna | Tipo | Constraints | Descrição |
|Data | | | |
| `id` | UUID | PK | Identificador do cliente |
| `business_id` | UUID | FK -> businesses.id | Empresa proprietária do dado |
| `name` | VARCHAR(255) | NOT NULL | Nome do cliente |
| `phone` | VARCHAR(20) | NOT NULL | WhatsApp para contato |
| `email` | VARCHAR(255) | | Email opcional |
| `birthday` | DATE | | Data de nascimento para campanhas |
| `tags` | TEXT[] | Default '{}' | Array de tags (ex: ['VIP', 'Alergico']) |
| `notes` | TEXT | | Observações gerais |
| `last_visit` | TIMESTAMPTZ | | Data da última visita (cache para performance) |
| `created_at` | TIMESTAMPTZ | Default NOW() | Data de cadastro |

### 4. Services (Catálogo)
Serviços oferecidos.

| Coluna | Tipo | Constraints | Descrição |
|Data | | | |
| `id` | UUID | PK | Identificador do serviço |
| `business_id` | UUID | FK -> businesses.id | Empresa proprietária |
| `name` | VARCHAR(255) | NOT NULL | Nome do serviço |
| `description` | TEXT | | Descrição para o catálogo público |
| `price` | DECIMAL(10,2) | NOT NULL | Preço padrão |
| `duration_minutes` | INTEGER | NOT NULL | Duração estimada em minutos |
| `is_active` | BOOLEAN | Default TRUE | Se aparece no agendamento |

### 5. Appointments (Agenda)
O coração do sistema.

| Coluna | Tipo | Constraints | Descrição |
|Data | | | |
| `id` | UUID | PK | Identificador do agendamento |
| `business_id` | UUID | FK -> businesses.id | Tenant |
| `client_id` | UUID | FK -> clients.id | Cliente |
| `service_id` | UUID | FK -> services.id | Serviço realizado |
| `start_time` | TIMESTAMPTZ | NOT NULL | Início do atendimento |
| `end_time` | TIMESTAMPTZ | NOT NULL | Fim calculado (start + duration) |
| `status` | ENUM | Default 'pending' | `pending`, `confirmed`, `completed`, `cancelled`, `no_show` |
| `price_charged` | DECIMAL(10,2) | NOT NULL | Preço cobrado (pode diferir do serviço) |
| `notes` | TEXT | | Observações do agendamento |

### 6. Transactions (Financeiro)
Controle de fluxo de caixa.

| Coluna | Tipo | Constraints | Descrição |
|Data | | | |
| `id` | UUID | PK | Identificador da transação |
| `business_id` | UUID | FK -> businesses.id | Tenant |
| `appointment_id` | UUID | FK -> appointments.id | Vínculo opcional com agendamento |
| `type` | ENUM | NOT NULL | `income` (Receita) ou `expense` (Despesa) |
| `amount` | DECIMAL(10,2) | NOT NULL | Valor monetário |
| `category` | VARCHAR(100) | | Categoria (ex: "Produtos", "Aluguel", "Serviço") |
| `date` | DATE | NOT NULL | Data de competência |
| `payment_method` | VARCHAR(50) | | Pix, Cartão, Dinheiro, etc. |

### 7. Campaigns (Marketing)
Gestão de campanhas de marketing (Bulk Sender).

| Coluna | Tipo | Constraints | Descrição |
|Data | | | |
| `id` | UUID | PK | Identificador da campanha |
| `business_id` | UUID | FK -> businesses.id | Tenant |
| `name` | VARCHAR(255) | NOT NULL | Nome interno da campanha |
| `type` | VARCHAR(50) | NOT NULL | `general`, `promotion`, `birthday` |
| `status` | ENUM | Default 'draft' | `draft`, `scheduled`, `active`, `completed`, `paused` |
| `message_template` | TEXT | NOT NULL | Texto da mensagem com variáveis {nome} |
| `target_filters` | JSONB | Default '{}' | Filtros usados (ex: `{"tags": ["VIP"], "last_visit_gt": 30}`) |
| `scheduled_at` | TIMESTAMPTZ | | Data programada para envio |
| `stats` | JSONB | | Cache de estatísticas (ex: `{"sent": 10, "failed": 0}`) |

---

## Índices de Performance (Sugestões)

```sql
-- Busca rápida de clientes por nome/telefone
CREATE INDEX idx_clients_search ON clients USING gin (name gin_trgm_ops, phone gin_trgm_ops);

-- Busca de agendamentos por período (Dashboard e Agenda)
CREATE INDEX idx_appointments_range ON appointments (business_id, start_time);

-- Relatórios financeiros por período
CREATE INDEX idx_transactions_date ON transactions (business_id, date);

-- Tags de clientes (busca rápida para campanhas)
CREATE INDEX idx_clients_tags ON clients USING gin (tags);
```

## Notas de Implementação

1.  **Campanhas Filtradas**: A coluna `target_filters` na tabela `campaigns` armazena o JSON com as regras de filtro (ex: tags selecionadas) que o usuário definiu no `CampaignModal`.
2.  **Tags**: Utilizar um array nativo do Postgres (`TEXT[]`) para tags de clientes é muito mais performático e simples do que criar uma tabela `tags` + tabela pivo `client_tags` para este caso de uso.
3.  **Catálogo Digital**: O `slug` na tabela `businesses` permite que você gere rotas públicas como `evalli.app/barbearia-do-joao` sem expor IDs.

