import { check } from 'k6'
import { postProductsRequest, getProductsRequest, getProductsSearchProductsRequest } from '../requests/products.request.js'

/**
 * Creates a new product in the catalog and returns its generated identifier.
 *
 * Submits an authenticated product payload, asserts an HTTP `201 Created`
 * response via k6 checks, and extracts the `id` field from the JSON body.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @param {Object} product - Product data payload (e.g., name, price, categoryId).
 * @returns {number|null} The created product ID on success, or `null` if creation fails or the ID is missing.
 *
 * @example
 * import { createProductAction } from './actions/product.action.js';
 *
 * export default function () {
 *   const productId = createProduct(token, { name: 'Laptop', price: 1200, categoryId });
 *   if (!productId) return;
 *   // Use productId in subsequent test steps
 * }
 */
export function createProductAction(token, product) {

    const res = postProductsRequest(token, product)

    const isSuccess = check(res, {
        'createProduct: status is 201': (r) => r.status === 201,
    });

    if (!isSuccess) {
        console.error(`Failed to create product. Status: ${res.status}`)
        return null
    }

    const productId = res.json('id')
    if (!productId) {
        console.error('Product ID not found in response.')
        return null
    }

    return productId
}

/**
 * Retrieves the catalog list of available products.
 *
 * Submits a GET request for all products, asserts an HTTP `200 OK`
 * response via k6 checks, and returns the parsed JSON list of products.
 *
 * @returns {Array<Object>|null} The list of products on success, or `null` if the request fails or returns an invalid payload.
 *
 * @example
 * import { getProductsAction } from './actions/product.action.js';
 *
 * export default function () {
 *   const products = getProductsAction();
 *   if (!products) return;
 *   // Pick a product ID from the catalog
 * }
 */
export function getProductsAction() {

    const res = getProductsRequest()

    const isSuccess = check(res, {
        'createProduct: status is 200': (r) => r.status === 200,
    });

    if (!isSuccess) {
        console.error(`Failed to get product. Status: ${res.status}`)
        return null
    }

    const productId = res.json('items')
    if (!productId) {
        console.error('Product ID not found in response.')
        return null
    }

    return productId
}

export function getSearchProductsAction() {

    const res = getProductsSearchProductsRequest()

    const isSuccess = check(res, {
        'getProduct: status is 200': (r) => r.status === 200,
    });

    if (!isSuccess) {
        console.error(`Failed to get product. Status: ${res.status}`)
        return null
    }

    const productId = res.json('items')
    if (!productId) {
        console.error('Product ID not found in response.')
        return null
    }

    return productId
}