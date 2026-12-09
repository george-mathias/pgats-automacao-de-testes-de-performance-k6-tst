import { addItemToCartAction } from '../actions/cart.action.js'
import { postOrderRequest } from '../requests/orders.request.js'

export function checkout(token, productId, quantity) {

    addItemToCartAction(token, productId, quantity)
    
    return postOrderRequest(token)
}