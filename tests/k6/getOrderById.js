import { check } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import { getHealthStatusAction } from './actions/health.action.js'
import { authUserSetupAction } from './actions/auth.action.js'
import { getOrderByIdRequest } from './requests/orders.request.js'
import { catalogSetup } from './flows/catalogSetup.flow.js'
import { checkout } from './flows/checkout.flow.js'
import { generateSummary } from './utils/report.util.js'

const getOrderByIdDuration = new Trend('get_order_by_id_duration', true)
const gestOrderByIdFailed =   new Rate('get_order_by_id_failed', true)

export const options = {
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
    scenarios: {
        getOrderByIdTest: {
            executor: 'ramping-arrival-rate',
            exec: 'getOrderByIdTest',
            startRate: 10,
            timeUnit: '1s',
            preAllocatedVUs: 300,
            maxVUs: 500,
            stages: [
                { target: 30, duration: '5s' },
                { target: 60, duration: '5s' },
                { target: 90, duration: '5s' },
                { target: 120, duration: '5s' },
                { target: 0, duration: '5s' }
            ]
        }
    },
    thresholds: {
        'get_order_by_id_duration': [{ threshold: 'avg <= 400', abortOnFail: false }],
        'get_order_by_id_failed': [{ threshold: 'rate <= 0.01', abortOnFail: false }],
    }
}

export function setup() {

    getHealthStatusAction()
    const token = authUserSetupAction()

    // cria categoria e produto para os testes
    const productId = catalogSetup(token, "PGATS")

    return { token, productId }
}

export function getOrderByIdTest(data) {

    const orderId = checkout(data.token, data.productId, 1)
    const res = getOrderByIdRequest(data.token, orderId.json('id'))
    
    check(res, { 'getOrderById: status is 200': (r) => r.status == 200 })
    getOrderByIdDuration.add(res.timings.duration, { scenario: 'get_order_by_id_duration' })
    gestOrderByIdFailed.add(res.status !== 200, { scenario: 'get_order_by_id_failed' })
}

export function handleSummary(data) {
    return generateSummary(data, 'getOrderById', 'Get Order By Id Test')
}