import http from 'k6/http'
import { env } from '../configs/config.js'

export function getProductsRequest() {

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    }

    return http.get(`${env.BASE_URL}/products`, params)
}

export function postProductsRequest(token, categoryId) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    const payload = JSON.stringify({
        name: "Notebook Pro 15",
        description: "Notebook para uso profissional",
        categoryId: categoryId,
        price: 4599.9,
        stock: 10000
    })

    return http.post(`${env.BASE_URL}/products`, payload, params)
}

export function getProductsByIdRequest(productId) {

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    }

    return http.get(`${env.BASE_URL}/products/${productId}`, params)
}

export function patchProductsRequest(token, productId, productData) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    const payload = JSON.stringify(productData)

    return http.patch(`${env.BASE_URL}/products/${productId}`, payload, params)
}

export function deleteProductsRequest(token, productId) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    return http.del(`${env.BASE_URL}/products/${productId}`, null, params)
}

export function getProductsStockRequest(productId) {

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    }

    return http.get(`${env.BASE_URL}/products/${productId}/stock`, params)
}

export function getProductsSearchProductsRequest() {

    return http.get(`${env.BASE_URL}/search/products`)
}