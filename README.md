# Testes de Performance com k6 — PGATS TCD

Projeto de testes de performance utilizando **Grafana k6** para validar os endpoints e os **SLOs** da API de e-commerce presente em `api/`.

---

## Estrutura do Projeto (`tests/k6`)

```text
tests/k6/
├── actions/                  # Ações reutilizáveis com validações (checks) e tratamento de erro
│   ├── auth.action.js
│   ├── cart.action.js
│   ├── categories.action.js
│   ├── health.action.js
│   ├── orders.action.js
│   ├── products.action.js
│   └── users.action.js
│
├── configs/                  # Carregamento de configurações locais e variáveis de ambiente (__ENV)
│   ├── config.example.json
│   └── config.js
│
├── fixtures/                 # Massas de dados externas (JSON)
│   └── users.fixture.json
│
├── flows/                    # Fluxos compostos (orquestração de múltiplas actions/requests)
│   ├── catalogSetup.flow.js
│   └── checkout.flow.js
│
├── requests/                 # Encapsulamento das chamadas HTTP por domínio da API
│   ├── auth.request.js
│   ├── cart.request.js
│   ├── categories.request.js
│   ├── health.request.js
│   ├── orders.request.js
│   ├── products.request.js
│   └── users.request.js
│
├── utils/                    # Utilitários (SharedArray com dados dinâmicos e geração de relatórios)
│   ├── report.util.js
│   └── user.util.js
│
├── exploratory.js            # Teste exploratório cobrindo os 25 endpoints da API
├── getOrderById.js           # Teste de carga — GET /orders/{id}
├── getOrders.js              # Teste de carga — GET /orders
├── getProducts.js            # Teste de carga — GET /products
├── getSearchProducts.js      # Teste de carga — GET /search/products
├── postOrders.js             # Teste de carga — POST /orders
├── userAuth.js               # Teste de carga — POST /auth/login (com pré-cadastro)
└── userRegister.js           # Teste de carga — POST /auth/register
```

---

## Configuração e Execução

### 1. Subir a API alvo
```bash
cd api
npm ci
npm start
```

### 2. Configurar variáveis de ambiente
Crie o arquivo `tests/k6/configs/config.json` a partir de `tests/k6/configs/config.example.json`:

```json
{
  "BASE_URL": "http://localhost:3000",
  "ADMIN_EMAIL": "admin@exemplo.com",
  "ADMIN_PASSWORD": "sua_senha"
}
```

Ou passe as variáveis diretamente na linha de comando via `-e` (que sobrescrevem o `config.json`):

```bash
k6 run -e BASE_URL=http://localhost:3000 -e ADMIN_EMAIL=admin@exemplo.com -e ADMIN_PASSWORD=sua_senha tests/k6/getProducts.js
```

### 3. Executar os testes
```bash
k6 run tests/k6/getProducts.js
k6 run tests/k6/getSearchProducts.js
k6 run tests/k6/userRegister.js
k6 run tests/k6/userAuth.js
k6 run tests/k6/postOrders.js
k6 run tests/k6/getOrders.js
k6 run tests/k6/getOrderById.js
```

Ao final de cada execução, o utilitário `tests/k6/utils/report.util.js` (`handleSummary`) gera automaticamente o relatório HTML em `public-report/<nome-do-teste>.html` além do resumo no terminal (`stdout`). No GitHub Actions (`.github/workflows/k6-tests.yml` e `.github/workflows/exploratory.yml`), os testes são executados automaticamente e os relatórios são publicados no GitHub Pages.

---

## Onde Cada Conceito Foi Aplicado no Código

A tabela abaixo mapeia todos os requisitos de [tests/analisar.md](tests/analisar.md) para os respectivos arquivos e trechos do projeto:

| Conceito | Onde foi aplicado | Como foi implementado |
| :--- | :--- | :--- |
| **Ramp-up e Ramp-down (`stages`)** | `tests/k6/getProducts.js`<br>`tests/k6/getSearchProducts.js`<br>`tests/k6/userRegister.js`<br>`tests/k6/userAuth.js`<br>`tests/k6/postOrders.js`<br>`tests/k6/getOrders.js`<br>`tests/k6/getOrderById.js` | Todos os 7 testes de cenário utilizam `stages` crescentes para **ramp-up** da carga e finalizam com `{ target: 0, duration: '5s' }` para o **ramp-down** gradual (além de `gracefulRampDown: '5s'` nos testes baseados em VUs). |
| **Think Time (`sleep`)** | `tests/k6/getProducts.js` (linha 45)<br>`tests/k6/getSearchProducts.js` (linha 45) | Pausa de `sleep(1)` ao final de cada iteração do usuário virtual simulando o tempo de leitura/pensamento entre requisições. |
| **Checks** | `tests/k6/getProducts.js`, `getSearchProducts.js`, `userRegister.js`, `userAuth.js`, `postOrders.js`, `getOrders.js`, `getOrderById.js` e `tests/k6/actions/*.js` | Uso de `check(res, { ... })` para validar os status codes esperados (`200` / `201`) tanto nos scripts principais quanto nas ações reutilizáveis (ex.: `health.action.js`, `auth.action.js`). |
| **Thresholds** | Todos os scripts em `tests/k6/*.js` | Definidos em `options.thresholds` para validar automaticamente os limites de latência e taxa de falha durante a execução. |
| **SLO: Duração média até 400ms** | `tests/k6/getProducts.js`, `getSearchProducts.js`, `userRegister.js`, `userAuth.js`, `postOrders.js`, `getOrders.js`, `getOrderById.js` | Configurado nos thresholds das métricas de duração como `avg <= 400` (ex.: `'get_products_duration': [{ threshold: 'avg <= 400', abortOnFail: false }]`). *(Obs.: `exploratory.js` utiliza `med <= 400` por endpoint).* |
| **SLO: Até 1% de erros** | `tests/k6/getProducts.js`, `getSearchProducts.js`, `userRegister.js`, `userAuth.js`, `postOrders.js`, `getOrders.js`, `getOrderById.js` e `exploratory.js` | Configurado nas métricas customizadas de falha como `rate <= 0.01` (1%) nos 7 scripts principais, e `rate == 0` em `exploratory.js`. |
| **Geração dinâmica de dados únicos** | `tests/k6/utils/user.util.js` (linhas 8–15)<br>`tests/k6/exploratory.js` (linhas 67–82, 126) | Em `user.util.js`, cada usuário recebe um `randomId` composto por `randomString(3)`, `Date.now()` e `index` para gerar e-mails (`${user.email}_${randomId}@exemplo.com`) e senhas únicas. Em `exploratory.js`, usa-se `${__VU}_${__ITER}_${Date.now()}` para e-mails e categorias. |
| **Reaproveitamento de dados de outra request** | `tests/k6/postOrders.js`, `getOrders.js`, `getOrderById.js`<br>`tests/k6/flows/catalogSetup.flow.js`<br>`tests/k6/flows/checkout.flow.js`<br>`tests/k6/exploratory.js` | No `setup()`, `authUserSetupAction()` obtém o `token` JWT, que é passado para `catalogSetup(token, "PGATS")` criar a categoria e obter `categoryId` para criar o produto (`productId`). Na execução, `checkout()` usa `token` e `productId` para adicionar ao carrinho e criar o pedido (`orderId`), que em `getOrderById.js` é reutilizado em `getOrderByIdRequest(data.token, orderId.json('id'))`. |
| **Variáveis de ambiente** | `tests/k6/configs/config.js` (linhas 1–12)<br>`tests/k6/actions/auth.action.js` (linhas 78–81)<br>`tests/k6/exploratory.js` (linhas 57–66) | `config.js` lê `config.json` (quando presente localmente) e mescla com `__ENV` (`Object.assign({}, localConfig, __ENV)`), dando prioridade às variáveis de ambiente (`BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`). |
| **Leitura de massa externa via `SharedArray` (Data-Driven)** | `tests/k6/utils/user.util.js` (linhas 2–17)<br>`tests/k6/userRegister.js` (linha 5)<br>`tests/k6/userAuth.js` (linha 5) | `generatedUsers` usa `new SharedArray('users', ...)` para carregar `tests/k6/fixtures/users.fixture.json` uma única vez em memória e compartilhá-lo entre os VUs nos testes de registro e login. |
| **Uso da função `setup`** | Todos os scripts em `tests/k6/*.js` | `export function setup()` executa o health check da API (`getHealthStatusAction()`), realiza login administrativo (`authUserSetupAction()`) e prepara categoria/produto (`catalogSetup()`), retornando os dados compartilhados (`{ token, productId }`) para as VUs. |
| **Criação de métricas customizadas** | `tests/k6/getProducts.js`, `getSearchProducts.js`, `userRegister.js`, `userAuth.js`, `postOrders.js`, `getOrders.js`, `getOrderById.js` | Uso de `Trend` e `Rate` do módulo `k6/metrics` em cada script (ex.: `get_products_duration` e `get_products_failed`), alimentadas com `res.timings.duration` e `res.status !== <esperado>`. |
| **Carga com modelo fechado (baseado em VUs)** | `tests/k6/getProducts.js` (`ramping-vus`)<br>`tests/k6/getSearchProducts.js` (`ramping-vus`)<br>`tests/k6/userAuth.js` (`shared-iterations`, `vus: 20`)<br>`tests/k6/exploratory.js` (`vus: 100`) | Controle de concorrência pela quantidade de usuários virtuais simultâneos (`ramping-vus` de 0 a 150 VUs, `shared-iterations` com 20 VUs e execução fixa de 100 VUs). |
| **Carga com modelo aberto (baseado em throughput)** | `tests/k6/userRegister.js`<br>`tests/k6/userAuth.js` (`postAuthLoginTest`)<br>`tests/k6/postOrders.js`<br>`tests/k6/getOrders.js`<br>`tests/k6/getOrderById.js` | Uso do executor `ramping-arrival-rate` com `timeUnit: '1s'`, `preAllocatedVUs` e `maxVUs`, controlando a taxa de chegada de iterações por segundo (de 10/60 req/s até 120/180 req/s). |
| **Modularização de testes** | `tests/k6/` (`configs/`, `fixtures/`, `requests/`, `actions/`, `flows/`, `utils/`) | Separação em camadas: requisições HTTP puras em `requests/`, validações reutilizáveis em `actions/`, fluxos de negócio em `flows/`, massa e relatórios em `utils/`/`fixtures/`, e cenários isolados na raiz de `tests/k6/`. |
