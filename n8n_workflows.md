# Guia de Configuração dos Fluxos no n8n

Este documento contém os templates de fluxos do **n8n**, as queries SQL necessárias e o passo a passo para configurar as conexões dinâmicas aos bancos de dados de cada cliente e a auditoria de transações.

---

## 1. Estrutura Base (Lookup de Credenciais Dinâmicas via Data Table)

Para tornar o fluxo dinâmico, **todo webhook** de escrita ou leitura deve iniciar localizando as credenciais de acesso do cliente na **Data Table** interna do n8n e injetando-as nos nós do Postgres subsequentes.

### Fluxo de Resolução
```mermaid
graph LR
  A[Webhook POST] --> B[Get Credentials DataTable]
  B --> C[Tratamento de Dados]
  C --> D[Dynamic Postgres Action]
```

### 1.1 Nó de Consulta DataTable (Interno do n8n)
Adicione um nó de **DataTable** (`n8n-nodes-base.dataTable`) configurado para ler da sua tabela master de clientes:

- **Nome do Nó**: `Get Credentials DataTable`
- **Operação**: `Get`
- **Data Table ID**: `mXJKaymM1XVHytnS` (`admin.wtl_customers`)
- **Filtro**:
  - Chave: `customer_slug`
  - Operador: `equal`
  - Valor: `={{ $json.cliente?.slug || $json.slug }}`

### 1.2 Configuração das Credenciais Dinâmicas no Nó Postgres do Cliente
Nos nós subsequentes que farão ações no banco de dados do cliente, marque a seção **Connection Override** (ou preencha via expressions na conexão Postgres) apontando para os dados retornados pelo nó `Get Credentials DataTable`:

- **Host**: `{{ $node["Get Credentials DataTable"].json["db_host"] }}`
- **Database**: `{{ $node["Get Credentials DataTable"].json["db_name"] }}`
- **User**: `{{ $node["Get Credentials DataTable"] .json["db_user"] }}`
- **Password**: `{{ $node["Get Credentials DataTable"].json["db_password"] }}`
- **Port**: `{{ $node["Get Credentials DataTable"].json["db_port"] || 5432 }}`

---

## 2. Fluxos de Leitura (Novas Funcionalidades)

### 2.1 Catálogo de Produtos (`N8N_WEBHOOK_PRODUCTS_CATALOG`)
Esse fluxo alimenta o dropdown com chevron no configurador de campanhas.

1. **Webhook (POST)**: Recebe `{ "slug": "slug-do-cliente" }`.
2. **Get Credentials**: Consulta o master pelo slug do cliente.
3. **Execute Query (Postgres Dinâmico)**:
   ```sql
   SELECT DISTINCT field_product_code, field_product_name 
   FROM google_sheets.wtl_offer_products 
   WHERE field_product_name IS NOT NULL AND field_product_name != '';
   ```
4. **Resposta do Webhook**: Retorna o JSON diretamente (array de produtos).

---

### 2.2 Reconciliação de Vendas (`N8N_WEBHOOK_RECONCILIATION`)
Esse fluxo alimenta a página **Planilha de Ofertas/Produtos**.

1. **Webhook (POST)**: Recebe `{ "slug": "slug-do-cliente" }`.
2. **Get Credentials**: Consulta o master.
3. **Consulta de Produtos Faltantes (Postgres Dinâmico)**:
   - **Query**:
     ```sql
     SELECT DISTINCT
         t.field_product_code as product_code,
         t.field_product as product_name,
         t.conversion as conversion,
         COUNT(*) as transaction_count
     FROM public.wtl_transactions t
     LEFT JOIN google_sheets.wtl_offer_products op
         ON t.field_product_code = op.field_product_code
     WHERE op.field_product_code IS NULL
       AND t.field_product_code IS NOT NULL
       AND t.field_product_code != ''
     GROUP BY t.field_product_code, t.field_product, t.conversion
     ORDER BY transaction_count DESC;
     ```
4. **Consulta de Ofertas Faltantes (Postgres Dinâmico)**:
   - **Query**:
     ```sql
     SELECT DISTINCT
         t.field_offer_code as offer_code,
         t.field_offer as offer_name,
         t.field_product_code as product_code,
         t.conversion as conversion,
         COUNT(*) as transaction_count
     FROM public.wtl_transactions t
     LEFT JOIN google_sheets.wtl_offer_products op
         ON t.field_offer_code = op.field_offer_code
     WHERE op.field_offer_code IS NULL
       AND t.field_offer_code IS NOT NULL
       AND t.field_offer_code != ''
     GROUP BY t.field_offer_code, t.field_offer, t.field_product_code, t.conversion
     ORDER BY transaction_count DESC;
     ```
5. **Código de Junção (Code Node)**: Junta os dois resultados em um único objeto JSON:
   ```javascript
   return {
     json: {
       missingProducts: $node["Produtos Faltantes"].all().map(i => i.json),
       missingOffers: $node["Ofertas Faltantes"].all().map(i => i.json)
     }
   };
   ```
6. **Resposta do Webhook**: Retorna o JSON estruturado.

---

## 3. Fluxos de Escrita (Cadastro & Edição)

### 3.1 `wtl_campaign_definition` (Insert/Update)
1. **Webhook (POST)**: Recebe o payload da campanha.
2. **Get Credentials**: Consulta o master.
3. **Tratamento de Dados**: Garante que arrays fiquem no formato de Postgres (`{"Item 1", "Item 2"}`) ou que valores nulos sejam passados corretamente.
4. **Execução do Postgres (Dinâmico)**:
   - **Se `mode` for `"update"`**:
     ```sql
     UPDATE public.wtl_campaign_definition SET
       is_active = {{ $json.is_active }},
       date_start = {{ $json.date_start ? `'` + $json.date_start + `'` : 'NULL' }},
       date_end = {{ $json.date_end ? `'` + $json.date_end + `'` : 'NULL' }},
       run_hotleads = {{ $json.run_hotleads }},
       sta_time = {{ $json.sta_time || 'NULL' }},
       lta_time = {{ $json.lta_time || 'NULL' }},
       meta_inscritos = {{ $json.meta_inscritos || 'NULL' }},
       meta_receita = {{ $json.meta_receita || 'NULL' }},
       meta_lucro = {{ $json.meta_lucro || 'NULL' }},
       meta_exposicao = {{ $json.meta_exposicao || 'NULL' }},
       field_products = {{ 'ARRAY[' + $json.field_products.map(p => `'` + p + `'`).join(',') + ']' || 'ARRAY[]::varchar[]' }},
       gen_products = {{ 'ARRAY[' + $json.gen_products.map(p => `'` + p + `'`).join(',') + ']' || 'ARRAY[]::varchar[]' }},
       sale_products = {{ 'ARRAY[' + $json.sale_products.map(p => `'` + p + `'`).join(',') + ']' || 'ARRAY[]::varchar[]' }},
       bump_products = {{ 'ARRAY[' + $json.bump_products.map(p => `'` + p + `'`).join(',') + ']' || 'ARRAY[]::varchar[]' }},
       presale_products = {{ 'ARRAY[' + $json.presale_products.map(p => `'` + p + `'`).join(',') + ']' || 'ARRAY[]::varchar[]' }},
       upsell_products = {{ 'ARRAY[' + $json.upsell_products.map(p => `'` + p + `'`).join(',') + ']' || 'ARRAY[]::varchar[]' }},
       business_unit = {{ $json.business_unit ? `'` + $json.business_unit + `'` : 'NULL' }}
     WHERE field_conversion = '{{ $json.field_conversion }}';
     ```
   - **Se `mode` for `"insert"`**: executa a query normal de inserção.

---

### 3.2 `wtl_idforms` (Upsert + Reconciliação Option B)
O payload enviado em modo `update` contém a lista desejada de formulários (`registros[]`). O n8n atualizará os existentes (com `cod`), inserirá os novos (sem `cod`) e excluirá os omitidos da lista.

1. **Webhook (POST)**: Recebe o payload com `registros[]`.
2. **Get Credentials**: Consulta o master.
3. **Code Node (Processamento de Itens)**:
   Separa os registros entre os que têm `cod` (update) e os sem `cod` (insert), e monta uma lista contendo os códigos não-nulos recebidos para controle de deleção.
   ```javascript
   const registros = $json.registros || [];
   const updates = registros.filter(r => r.cod !== null && r.cod !== undefined);
   const inserts = registros.filter(r => r.cod === null || r.cod === undefined);
   const codsRecebidos = updates.map(r => r.cod);

   return {
     json: {
       field_conversion: $json.field_conversion,
       inserts,
       updates,
       cods_list: codsRecebidos.join(',') || '0'
     }
   };
   ```
4. **Insert Loops / Update Loops (Split in Batches ou Nó Loop no n8n)**:
   - Para os inserts:
     ```sql
     INSERT INTO public.wtl_idforms (idform, action, url_page_host, url_page_path, field_action, field_conversion, field_conversion_type)
     VALUES ('{{ $json.idform }}', '{{ $json.action }}', '{{ $json.url_page_host }}', '{{ $json.url_page_path }}', '{{ $json.field_action }}', '{{ $json.field_conversion }}', '{{ $json.field_conversion_type }}');
     ```
   - Para os updates:
     ```sql
     UPDATE public.wtl_idforms SET
       idform = '{{ $json.idform }}',
       action = '{{ $json.action }}',
       url_page_host = '{{ $json.url_page_host }}',
       url_page_path = '{{ $json.url_page_path }}',
       field_action = '{{ $json.field_action }}',
       field_conversion_type = '{{ $json.field_conversion_type }}'
     WHERE cod = {{ $json.cod }};
     ```
5. **Delete Node (Reconciliação Final)**:
   Roda após os updates/inserts para remover qualquer formulário associado à campanha que não veio na requisição:
   ```sql
   DELETE FROM public.wtl_idforms 
   WHERE field_conversion = '{{ $json.field_conversion }}' 
     AND cod NOT IN ({{ $json.cods_list }});
   ```

---

### 3.3 Outras Tabelas de Escrita (`wtl_mql_definition`, `wtl_launch_goals`, `wtl_prism_definition`)
Atualmente rodam somente em modo **Insert** (conforme escopo atual definido na seção 8.1). Elas seguem a estrutura padrão:
1. **Webhook (POST)**
2. **Get Credentials** (Dynamic connection info)
3. **Execute SQL query**:
   - `wtl_mql_definition`: `INSERT INTO public.wtl_mql_definition (id, mql_field, mql_value, field_conversion) VALUES ...`
   - `wtl_launch_goals`: `INSERT INTO public.wtl_launch_goals (...) VALUES ...`
   - `wtl_prism_definition`: `INSERT INTO public.wtl_prism_definition (...) VALUES ...`
