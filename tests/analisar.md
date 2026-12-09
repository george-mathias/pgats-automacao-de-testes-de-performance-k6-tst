Descrição do Trabalho de Conclusão

Testes de Performance utilizando K6

Implemente um projeto de teste de performance utilizando K6.  
Você deve utilizar no seu teste os conceitos abaixo:

Rampup e Rampdown (stages)  
Think Time (sleep)  
Checks  
Thresholds;  
Geração dinâmica de dados para cadastros com informações que não podem ser repetidas (exemplo: geração de dados únicos para cadastrar um usuário ou pet);  
Reaproveitamento de dados de outra request (exemplo: utilização de um token de autenticação gerado em outra request);  
Variáveis de ambiente;  
Leitura de massa de dados de teste de arquivo externo através de Shared Array (Data Driven Test);  
Uso da função setup;  
Criação de métricas customizadas;  
Aplicação de carga com modelo fechado (carga baseada em quantidade de usuários virtuais);  
Aplicação de carga com modelo aberto (carga baseada em um throughput);  
Modularização de testes.  

• SLO (valores esperados para todos os endpoints da API):  
• Latência/Duração média das requests de até 400ms  
• 1% de erros (erros da aplicação mesmo, não erros causados pelo teste ao enviar uma requisição inválida)  

---

## Resultado da Análise (`tests/k6`)

| Requisito | Status | Evidências / Observações |
| :--- | :---: | :--- |
| Rampup e Rampdown (`stages`) | ✅ Atendido | `stages` com ramp-up e ramp-down (`{ target: 0, duration: '5s' }`) em `getProducts.js`, `userRegister.js`, `userAuth.js`, `postOrders.js`, `getOrders.js` e `getOrderById.js`. |
| Think Time (`sleep`) | ✅ Atendido | `sleep(1)` em `getProducts.js`. |
| Checks | ✅ Atendido | `check(...)` nos testes individuais e nas camadas `actions/`. |
| Thresholds | ✅ Atendido | Configurados em `options.thresholds` em todos os 7 scripts de teste. |
| Geração dinâmica de dados únicos | ✅ Atendido | `utils/user.util.js` (`randomString(3)`, `Date.now()`, `index`) e `exploratory.js` (`__VU`, `__ITER`, `Date.now()`). |
| Reaproveitamento de dados de outra request | ✅ Atendido | Reutilização de `token`, `categoryId`, `productId` e `orderId` entre `setup()`, `flows/` e requests. |
| Variáveis de ambiente | ✅ Atendido | `configs/config.js` mesclando `config.json` com `__ENV`. |
| Leitura de massa via `SharedArray` | ✅ Atendido | `utils/user.util.js` carregando `fixtures/users.fixture.json` com `SharedArray`. |
| Uso da função `setup` | ✅ Atendido | Presente em todos os 7 scripts de teste (`health`, autenticação admin e `catalogSetup`). |
| Criação de métricas customizadas | ✅ Atendido | Métricas `Trend` e `Rate` (`k6/metrics`) nos 6 testes individuais. |
| Carga com modelo fechado (VUs) | ✅ Atendido | `ramping-vus` em `getProducts.js`, `shared-iterations` (`vus: 20`) em `userAuth.js` e `vus: 100` em `exploratory.js`. |
| Carga com modelo aberto (throughput) | ✅ Atendido | `ramping-arrival-rate` em `userRegister.js`, `userAuth.js`, `postOrders.js`, `getOrders.js` e `getOrderById.js`. |
| Modularização de testes | ✅ Atendido | Organização em `configs/`, `fixtures/`, `requests/`, `actions/`, `flows/` e `utils/`. |
| SLO: Latência média até 400ms | ⚠️ Parcial | **Atendido** nos 6 testes individuais (`avg <= 400`). **Pendente** apenas em `exploratory.js` (linha 45), que ainda usa `med <= 400`. |
| SLO: Até 1% de erros | ✅ Atendido | `rate <= 0.01` nos 6 testes individuais e `rate == 0` em `exploratory.js`. |

### Pontos de Atenção
- **`exploratory.js` (linha 45):** o threshold dinâmico ainda utiliza `med <= 400` em vez de `avg <= 400`.
- **Cobertura modular dos endpoints:** `exploratory.js` cobre 25 endpoints, enquanto os testes individuais com métricas customizadas cobrem diretamente 6 endpoints (`GET /products`, `POST /auth/register`, `POST /auth/login`, `POST /orders`, `GET /orders`, `GET /orders/{id}`).


