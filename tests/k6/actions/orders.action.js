import { check } from 'k6'
import { postOrderRequest } from '../requests/orders.request.js';

/**
 * Places a new order from the authenticated user's cart and returns the created order details.
 *
 * Submits a checkout request, asserts an HTTP `201 Created` response via k6 checks,
 * and extracts the created order payload from the JSON response body.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @returns {Object|null} The created order object (or order ID) on success, or `null` if creation fails or the order is missing.
 *
 * @example
 * import { createOrderAction } from './actions/orders.action.js';
 *
 * export default function () {
 *   const order = createOrder(token);
 *   if (!order) return;
 *   // Validate order details or status
 * }
 */
export function createOrderAction(token) {

    const res = postOrderRequest(token)

    const isSuccess = check(res, {
        'createOrder: status is 201': (r) => r.status === 201,
    });

    if (!isSuccess) {
        console.error(`Failed to create order. Status: ${res.status}`)
        return null
    }

    const orderCreated = res.json()
    if (!orderCreated) {
        console.error('Order not found in response.')
        return null
    }

    return orderCreated
}