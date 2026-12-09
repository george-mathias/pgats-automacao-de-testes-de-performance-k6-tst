import http from 'k6/http'
import { env } from '../configs/config.js'

export function getHealthStatusRequest() {

    const params = {
        headers: {
            'Content-Type': 'application/json'
        }
    }

    return http.get(`${env.BASE_URL}/status`)
}