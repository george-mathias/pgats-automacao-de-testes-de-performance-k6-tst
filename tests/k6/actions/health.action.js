import { check } from 'k6'
import exec from 'k6/execution'
import { getHealthStatusRequest } from '../requests/health.request.js'

export function getHealthStatusAction() {

    const res = getHealthStatusRequest()

    const isSuccess = check(res, {
        'healthStatus: status is 200': (r) => r.status === 200,
    })

    if (!isSuccess) {
        exec.test.abort('Setup failed: API is not available.')
    }
}