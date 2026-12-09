import http from 'k6/http';
import { group } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js"
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js"
import { env } from './configs/config.js';
import { authUserAction } from './actions/auth.action.js';
import { postAuthRegisterRequest, postAuthLoginRequest, } from './requests/auth.request.js';
import { getUsersMeRequest, patchUsersMeRequest } from './requests/users.request.js';
import { getCategoriesRequest, postCategoryRequest, getCategoryByIdRequest, } from './requests/categories.request.js';
import { getProductsRequest, postProductsRequest, getProductsByIdRequest, patchProductsRequest, getProductsStockRequest, getProductsSearchProductsRequest, deleteProductsRequest } from './requests/products.request.js';
import { getCartRequest, postCartItemRequest, patchCartItemRequest, deleteCartItemRequest, deleteCartRequest } from './requests/cart.request.js';
import { postOrderRequest, getOrdersRequest, getOrderByIdRequest, patchOrderStatusRequest } from './requests/orders.request.js';

// Lista de todas as tags de endpoints para gerar os thresholds automaticamente
const ENDPOINTS = [
  'get_status',
  'post_auth_register',
  'post_auth_login',
  'get_auth_me',
  'get_users_me',
  'patch_users_me',
  'get_categories',
  'post_categories',
  'get_category_by_id',
  'get_products',
  'post_products',
  'get_product_by_id',
  'patch_product_by_id',
  'get_product_stock',
  'delete_product_by_id',
  'get_search_products',
  'get_cart',
  'post_cart_items',
  'patch_cart_item',
  'delete_cart_item',
  'delete_cart',
  'post_orders',
  'get_orders',
  'get_order_by_id',
  'patch_order_status',
];

// Monta dinamicamente os thresholds de latência (< 400ms) e falha (0%) para cada endpoint usando group
const dynamicThresholds = {};
ENDPOINTS.forEach((ep) => {
  dynamicThresholds[`http_req_duration{group:::${ep}}`] = ['p(99)<=400'];
  dynamicThresholds[`http_req_failed{group:::${ep}}`] = ['rate==0'];
});

export const options = {
  summaryTrendStats: ['avg', 'med', 'p(95)', 'p(99)', 'max'],
  vus: 40,
  duration: '60s',
  thresholds: dynamicThresholds,
};

export function setup() {
  const userData = {
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  };
  const token = authUserAction(userData);
  return { token };
}

export default function (data) {
  const baseUrl = env.BASE_URL;
  const unique = `${__VU}_${__ITER}_${Date.now()}`;

  // =========================================================================
  // 1. HEALTH & AUTH
  // =========================================================================
  group('get_status', () => {
    http.get(`${baseUrl}/status`);
  });

  const newUserEmail = `user_${unique}@ecommerce.local`;
  group('post_auth_register', () => {
    postAuthRegisterRequest({
      name: `User ${unique}`,
      email: newUserEmail,
      password: 'Password123!',
    });
  });

  let loginRes;
  group('post_auth_login', () => {
    loginRes = postAuthLoginRequest({
      email: newUserEmail,
      password: 'Password123!',
    });
  });

  // Usa o token do usuário recém-criado para não alterar nem conflitar o perfil do Admin
  const userToken = loginRes.json('token') || data.token;
  const userAuthHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${userToken}`,
  };

  group('get_auth_me', () => {
    http.get(`${baseUrl}/auth/me`, {
      headers: userAuthHeaders,
    });
  });

  // =========================================================================
  // 2. USERS
  // =========================================================================
  group('get_users_me', () => {
    getUsersMeRequest(userToken);
  });

  group('patch_users_me', () => {
    patchUsersMeRequest(userToken, `Updated ${unique}`);
  });

  // =========================================================================
  // 3. CATEGORIES
  // =========================================================================
  group('get_categories', () => {
    getCategoriesRequest();
  });

  let createCatRes;
  group('post_categories', () => {
    createCatRes = postCategoryRequest(data.token, `Cat ${unique}`);
  });

  const catId = createCatRes.json('id') || 1;
  group('get_category_by_id', () => {
    getCategoryByIdRequest(catId);
  });

  // =========================================================================
  // 4. PRODUCTS & SEARCH
  // =========================================================================
  group('get_products', () => {
    getProductsRequest();
  });

  let createProdRes;
  group('post_products', () => {
    createProdRes = postProductsRequest(data.token, catId);
  });

  const prodId = createProdRes.json('id') || 1;

  group('get_product_by_id', () => {
    getProductsByIdRequest(prodId);
  });

  group('patch_product_by_id', () => {
    patchProductsRequest(data.token, prodId, { price: 249.9 });
  });

  group('get_product_stock', () => {
    getProductsStockRequest(prodId);
  });

  group('get_search_products', () => {
    getProductsSearchProductsRequest();
  });

  // =========================================================================
  // 5. CART (Usando o usuário exclusivo desta iteração para evitar conflito)
  // =========================================================================
  group('get_cart', () => {
    getCartRequest(userToken);
  });

  group('post_cart_items', () => {
    postCartItemRequest(userToken, prodId, 2);
  });

  group('patch_cart_item', () => {
    patchCartItemRequest(userToken, prodId, { quantity: 3 });
  });

  // =========================================================================
  // 6. ORDERS (Cria pedido a partir do carrinho antes de limpar o carrinho)
  // =========================================================================
  let createOrderRes;
  group('post_orders', () => {
    createOrderRes = postOrderRequest(userToken);
  });

  const orderId = createOrderRes.json('id') || 1;

  group('get_orders', () => {
    getOrdersRequest(userToken);
  });

  group('get_order_by_id', () => {
    getOrderByIdRequest(userToken, orderId);
  });

  group('patch_order_status', () => {
    patchOrderStatusRequest(data.token, orderId, { status: 'PAID' });
  });

  // =========================================================================
  // 7. LIMPEZA / ROTAS DESTRUTIVAS (Delete)
  // =========================================================================
  // Adiciona novamente um item para poder testar o DELETE /cart/items/{id} e DELETE /cart
  group('post_cart_items', () => {
    postCartItemRequest(userToken, prodId, 1);
  });

  group('delete_cart_item', () => {
    deleteCartItemRequest(userToken, prodId);
  });

  group('delete_cart', () => {
    deleteCartRequest(userToken);
  });

  group('delete_product_by_id', () => {
    deleteProductsRequest(data.token, prodId);
  });
}

export function handleSummary(data) {
  return {
    "public-report/discovery.html": htmlReport(data, { title: "Discovery Test (discovery)" }),
    stdout: textSummary(data, { indent: " ", enableColors: true }),
  };
}