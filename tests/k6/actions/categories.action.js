import { check } from 'k6'
import { postCategoryRequest } from '../requests/categories.request.js'

/**
 * Creates a new product category and returns its generated identifier.
 *
 * Submits an authenticated category creation request, asserts an HTTP `201 Created`
 * response via k6 checks, and extracts the `id` field from the JSON payload.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @param {string} categoryName - Display name for the new category.
 * @returns {number|null} The created category ID on success, or `null` if creation fails or the ID is missing.
 *
 * @example
 * import { createCategory } from './actions/category.action.js';
 *
 * export default function () {
 *   const categoryId = createCategory(token, 'Electronics');
 *   if (!categoryId) return;
 *   // Use categoryId when creating products
 * }
 */
export function createCategoryAction(token, categoryName) {
    const res = postCategoryRequest(token, categoryName)

    const isSuccess = check(res, {
        'createCategory: status is 201': (r) => r.status === 201,
    });

    if (!isSuccess) {
        console.error(`Failed to create category. Status: ${res.status}`)
        return null
    }

    const categoryId = res.json('id');
    if (!categoryId) {
        console.error('Category ID not found in response.')
        return null
    }
    
    return categoryId
}