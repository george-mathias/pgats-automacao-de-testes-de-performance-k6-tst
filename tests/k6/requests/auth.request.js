import http from 'k6/http'
import { env } from '../configs/config.js'

export function postAuthRegisterRequest(userData) {

    const params = {
        headers: {
            'Content-Type': 'application/json'
        }
    }

    const payload = JSON.stringify(userData)

    return http.post(`${env.BASE_URL}/auth/register`, payload, params)
}

/**
 * Sends an HTTP POST request to authenticate a user against the login endpoint.
 *
 * Builds a JSON payload containing user credentials and submits it to
 * `${env.BASE_URL}/auth/login`.
 *
 * @param {string} email - User account email address.
 * @param {string} password - User account password.
 * @returns {import('k6/http').RefinedResponse<'text'>} The raw k6 HTTP response object.
 *
 * @example
 * import { postAuthLogin } from './requests/auth.request.js';
 *
 * export default function () {
 *   const res = postAuthLogin('qa.user@example.com', 'Secret123!');
 *   console.log(res.status);
 * }
 */
export function postAuthLoginRequest(userData) {

    const params = {
        headers: { 'Content-Type': 'application/json' }
    }

    const payload = JSON.stringify(userData)

    return http.post(`${env.BASE_URL}/auth/login`, payload, params)
}

export function getAuthAuthenticatedUserRequest(token) {

    const params = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    }

    return http.get(`${env.BASE_URL}/users/me`, params)
}