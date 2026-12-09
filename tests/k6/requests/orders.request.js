import http from 'k6/http'
import { env } from '../configs/config.js'

/**
 * Sends an authenticated HTTP POST request to create a new order from the user's cart.
 *
 * Submits an empty JSON payload with the Bearer token header to
 * `${env.BASE_URL}/orders`.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @returns {import('k6/http').RefinedResponse<'text'>} The raw k6 HTTP response object.
 *
 * @example
 * import { postOrdersRequest } from './requests/orders.request.js';
 *
 * export default function () {
 *   const res = postOrders(token);
 *   console.log(res.status);
 * }
 */
export function postOrderRequest(token) {
    
    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    }

    const payload = JSON.stringify({})

    return http.post(`${env.BASE_URL}/orders`, payload, params)
}

/**
 * Sends an authenticated HTTP GET request to retrieve an order by its identifier.
 *
 * Attaches the Bearer token header and submits a GET request to
 * `${env.BASE_URL}/orders/${orderId}`.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @param {number} orderId - Unique identifier of the target order.
 * @returns {import('k6/http').RefinedResponse<'text'>} The raw k6 HTTP response object.
 *
 * @example
 * import { getOrdersRequest } from './requests/orders.request.js';
 *
 * export default function () {
 *   const res = getOrders(token, 501);
 *   console.log(res.json());
 * }
 */
export function getOrdersRequest(token, queryParams = '') {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    }

    return http.get(`${env.BASE_URL}/orders${queryParams}`, params)
}

export function getOrderByIdRequest(token, orderId) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    return http.get(`${env.BASE_URL}/orders/${orderId}`, params)
}

export function patchOrderStatusRequest(token, orderId, statusData) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    const payload = JSON.stringify(statusData)

    return http.patch(`${env.BASE_URL}/orders/${orderId}/status`, payload, params)
}