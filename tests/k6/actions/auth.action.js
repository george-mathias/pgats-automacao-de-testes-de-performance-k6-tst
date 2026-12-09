import { check } from 'k6'
import { env } from '../configs/config.js'
import exec from 'k6/execution'
import { postAuthLoginRequest, postAuthRegisterRequest } from '../requests/auth.request.js'

export function authUserRegisterAction(userData) {

    const res = postAuthRegisterRequest(userData)

    const isSuccess = check(res, {
        'authUser: status is 201': (r) => r.status === 201,
    })

    if (!isSuccess) {
        console.log(userData)
        console.error(`Failed to register new user. Status: ${res.status}`)
        return null
    }

    const user = res.json('user');
    if (!user) {
        console.error('User not found in response.')
        return null
    }

    return user
}

/**
 * Authenticates a virtual user (VU) and retrieves a session token.
 *
 * Sends a login payload, asserts an HTTP `200 OK` status via k6 checks,
 * and extracts the `token` field from the JSON response body.
 *
 * @param {string} email - User account email address.
 * @param {string} password - User account password.
 * @returns {string|null} The access token if login succeeds, or `null` if the request fails or the token is missing.
 *
 * @example
 * import { authUser } from './actions/auth.action.js';
 *
 * export default function () {
 *   const token = authUser('qa.user@example.com', 'Secret123!');
 *   if (!token) return;
 *   // Pass token to subsequent authenticated requests
 * }
 */
export function authUserAction(userData) {
    // console.log('userData: ', userData)

    // if(!userData.email || !userData.password) {
    //     exec.test.abort('Setup failed: email or password not configured.')
    // }


    const res = postAuthLoginRequest(userData)

    const isSuccess = check(res, {
        'authUser: status is 200': (r) => r.status === 200,
    })

    if (!isSuccess) {
        console.error(`Failed to retrieve token. Status: ${res.status}`)
        return null
    }

    const token = res.json('token');
    if (!token) {
        console.error('Token not found in response.')
        return null
    }

    return token
}

export function authUserSetupAction() {

    const adminData = {
        email: env.ADMIN_EMAIL,
        password: env.ADMIN_PASSWORD,
    }

    const res = postAuthLoginRequest(adminData)
    const token = res.json('token')

    if (!token) {
        exec.test.abort('Token not found in response.')
    }

    return token
}