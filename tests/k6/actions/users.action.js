import { check } from 'k6'
import { getUsersMeRequest } from '../requests/users.request.js';


export function getUserDetailsAction(token) {

    const res = getUsersMeRequest(token)

    const isSuccess = check(res, {
        'createProduct: status is 200': (r) => r.status === 200,
    });

    if (!isSuccess) {
        console.error(`Failed to get user details. Status: ${res.status}`)
        return null
    }

    const user = res.json()
    if (!user) {
        console.error('Product ID not found in response.')
        return null
    }

    return user
}

export function updateUserAction(token) {

    const res = getUsersMeRequest(token)

    const isSuccess = check(res, {
        'createProduct: status is 200': (r) => r.status === 200,
    });

    if (!isSuccess) {
        console.error(`Failed to get user details. Status: ${res.status}`)
        return null
    }

    const user = res.json()
    if (!user) {
        console.error('Product ID not found in response.')
        return null
    }

    return user
}