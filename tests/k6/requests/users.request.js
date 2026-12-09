import http from 'k6/http'
import { env } from '../configs/config.js'

export function getUsersMeRequest(token) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    }

    return http.get(`${env.BASE_URL}/users/me`, params)
}

export function patchUsersMeRequest(token, name, email, password) {
    
    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    }

    const payload = JSON.stringify({ name, email, password })

    return http.patch(`${env.BASE_URL}/users/me`, payload, params)
}