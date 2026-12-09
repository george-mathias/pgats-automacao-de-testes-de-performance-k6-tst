import { check } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import { getHealthStatusAction } from './actions/health.action.js'
import { authUserSetupAction } from './actions/auth.action.js'
import { catalogSetup } from './flows/catalogSetup.flow.js'
import { checkout } from './flows/checkout.flow.js'
import { generateSummary } from './utils/report.util.js'

const postOrdersDuration = new Trend('post_orders_duration', true)
const postOrdersFailed = new Rate('post_orders_failed', true)

export const options = {
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
    scenarios: {
        postOrdersTest: {
            executor: 'ramping-arrival-rate',
            exec: 'postOrdersTest',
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
        'post_orders_duration': [{ threshold: 'avg <= 400', abortOnFail: false }],
        'post_orders_failed': [{ threshold: 'rate <= 0.01', abortOnFail: false }],
    }
}

export function setup() {

    getHealthStatusAction()
    const token = authUserSetupAction()

    // cria categoria e produto para os testes
    const productId = catalogSetup(token, "PGATS")

    return { token, productId }
}

export function postOrdersTest(data) {

    const res = checkout(data.token, data.productId, 1)

    check(res, { 'postOrders: status is 201': (r) => r.status === 201 })
    postOrdersDuration.add(res.timings.duration, { scenario: 'post_orders_duration' })
    postOrdersFailed.add(res.status !== 201, { scenario: 'post_orders_failed' })
}

export function handleSummary(data) {
    return generateSummary(data, 'postOrders', 'Post Orders Test')
}