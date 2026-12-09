import http from 'k6/http'
import { env } from '../configs/config.js'

/**
 * Sends an HTTP GET request to retrieve all product categories.
 *
 * Submits a public GET request to `${env.BASE_URL}/categories/`.
 *
 * @returns {import('k6/http').RefinedResponse<'text'>} The raw k6 HTTP response object.
 *
 * @example
 * import { getCategories } from './requests/categories.request.js';
 *
 * export default function () {
 *   const res = getCategories();
 *   console.log(res.json());
 * }
 */
export function getCategoriesRequest() {

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    }

    return http.get(`${env.BASE_URL}/categories`, params)
}

/**
 * Sends an authenticated HTTP POST request to create a new product category.
 *
 * Builds a JSON payload containing the category name, attaches the Bearer token
 * header, and submits it to `${env.BASE_URL}/categories`.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @param {string} categoryName - Display name for the new category.
 * @returns {import('k6/http').RefinedResponse<'text'>} The raw k6 HTTP response object.
 *
 * @example
 * import { postCategory } from './requests/categories.request.js';
 *
 * export default function () {
 *   const res = postCategory(token, 'Electronics');
 *   console.log(res.status);
 * }
 */
export function postCategoryRequest(token, categoryName) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    const payload = JSON.stringify({
        name: categoryName
    })

    return http.post(`${env.BASE_URL}/categories`, payload, params)
}

/**
 * Sends an HTTP GET request to retrieve all product categories.
 *
 * Submits a public GET request to `${env.BASE_URL}/categories/`.
 *
 * @returns {import('k6/http').RefinedResponse<'text'>} The raw k6 HTTP response object.
 *
 * @example
 * import { getCategories } from './requests/categories.request.js';
 *
 * export default function () {
 *   const res = getCategories();
 *   console.log(res.json());
 * }
 */
export function getCategoryByIdRequest(categoryId) {
    
    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    }

    return http.get(`${env.BASE_URL}/categories/${categoryId}`, params)
}