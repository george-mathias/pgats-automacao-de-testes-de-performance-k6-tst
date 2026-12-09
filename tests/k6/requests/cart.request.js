import http from 'k6/http'
import { env } from '../configs/config.js'

export function getCartRequest(token) {
    
    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    return http.get(`${env.BASE_URL}/cart`, params)
}

export function deleteCartRequest(token) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    return http.del(`${env.BASE_URL}/cart`, null, params)
}

/**
 * Sends an authenticated HTTP POST request to add an item to the user's shopping cart.
 *
 * Builds a JSON payload with the target product ID and desired quantity,
 * attaches the Bearer token header, and submits it to `${env.BASE_URL}/cart/items`.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @param {number} productId - Unique identifier of the product to add.
 * @param {number} quantity - Number of units of the product to add to the cart.
 * @returns {import('k6/http').RefinedResponse<'text'>} The raw k6 HTTP response object.
 *
 * @example
 * import { postCartItems } from './requests/cart.request.js';
 *
 * export default function () {
 *   const res = postCartItemsRequest(token, 101, 2);
 *   console.log(res.status);
 * }
 */
export function postCartItemRequest(token, productId, quantity) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    }

    const payload = JSON.stringify({ productId, quantity })

    return http.post(`${env.BASE_URL}/cart/items`, payload, params)
}

export function patchCartItemRequest(token, productId, quantityData) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    };

    const payload = JSON.stringify(quantityData)

    return http.patch(`${env.BASE_URL}/cart/items/${productId}`, payload, params)
}

export function deleteCartItemRequest(token, productId) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    return http.del(`${env.BASE_URL}/cart/items/${productId}`, null, params)
}