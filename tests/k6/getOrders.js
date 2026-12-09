import { check } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import { getHealthStatusAction } from './actions/health.action.js'
import { authUserSetupAction } from './actions/auth.action.js'
import { getOrdersRequest } from './requests/orders.request.js'
import { catalogSetup } from './flows/catalogSetup.flow.js'
import { checkout } from './flows/checkout.flow.js'
import { generateSummary } from './utils/report.util.js'

const getOrdersDuration = new Trend('get_orders_duration', true)
const gestOrdersFailed =   new Rate('get_orders_failed', true)

export const options = {
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
    scenarios: {
        getOrdersTest: {
            executor: 'ramping-arrival-rate',
            exec: 'getOrdersTest',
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
        'get_orders_duration': [{ threshold: 'avg <= 400', abortOnFail: false }],
        'get_orders_failed': [{ threshold: 'rate <= 0.01', abortOnFail: false }],
    }
}

export function setup() {

    getHealthStatusAction()
    const token = authUserSetupAction()

    // cria categoria e produto para os testes
    const productId = catalogSetup(token, "PGATS")

    return { token, productId }
}

export function getOrdersTest(data) {

    checkout(data.token, data.productId, 1)
    const res = getOrdersRequest(data.token)
    
    check(res, { 'getOrders: status is 200': (r) => r.status == 200 })
    getOrdersDuration.add(res.timings.duration, { scenario: 'get_orders_duration' })
    gestOrdersFailed.add(res.status !== 200, { scenario: 'get_orders_failed' })
}

export function handleSummary(data) {
    return generateSummary(data, 'getOrders', 'Get Orders Test')
}