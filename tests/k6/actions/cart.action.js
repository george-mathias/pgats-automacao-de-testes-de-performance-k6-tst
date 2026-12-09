import { check } from 'k6'
import { postCartItemRequest } from '../requests/cart.request.js'; 

/**
 * Adds a product to the authenticated user's shopping cart and returns the updated cart items.
 *
 * Submits a cart item payload, asserts an HTTP `201 Created` response via k6 checks,
 * and extracts the `items` array from the JSON response body.
 *
 * @param {string} token - Bearer/JWT access token obtained from authentication.
 * @param {number} productId - Unique identifier of the product to add.
 * @param {number} quantity - Number of units to add to the cart.
 * @returns {Array<Object>|null} The list of cart items on success, or `null` if the request fails or `items` is missing.
 *
 * @example
 * import { addItemToCartAction } from './actions/cart.action.js';
 *
 * export default function () {
 *   const items = addItemToCart(token, 101, 2);
 *   if (!items) return;
 *   // Proceed to checkout
 * }
 */
export function addItemToCartAction(token, productId, quantity) {

    const res = postCartItemRequest(token, productId, quantity)

    const isSuccess = check(res, {
        'addItemToCart: status is 201': (r) => r.status === 201,
    })

    if (!isSuccess) {
        console.error(`Failed to add product(s) to cart. Status: ${res.status}`)
        return null
    }

    const cartItems = res.json('items')
    if (!cartItems) {
        console.error('Product(s) not found in response.')
        return null
    }

    return cartItems
}