import { check, sleep } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import { getHealthStatusAction } from './actions/health.action.js'
import { getProductsSearchProductsRequest } from './requests/products.request.js'
import { generateSummary } from './utils/report.util.js'

const getProductsSearchProductsDuration = new Trend('get_products_search_products_duration', true)
const getProductsSearchProductsFailed = new Rate('get_products_search_products_failed', true)

export const options = {
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
    scenarios: {
        getProductsSearchProductsTest: {
            executor: 'ramping-vus',
            exec: 'getProductsSearchProductsTest',
            startVUs: 0,
            stages: [
                { target: 60, duration: '5s' },
                { target: 90, duration: '5s' },
                { target: 120, duration: '5s' },
                { target: 150, duration: '5s' },
                { target: 0, duration: '5s' }
            ],
            gracefulRampDown: '5s',
        },
    },
    thresholds: {
        'get_products_search_products_duration': [{ threshold: 'avg <= 400', abortOnFail: false }],
        'get_products_search_products_failed': [{ threshold: 'rate <= 0.01', abortOnFail: false }],
    },
}

export function setup() {
    getHealthStatusAction()
}

export function getProductsSearchProductsTest() {

    const res = getProductsSearchProductsRequest()

    check(res, { 'getProducts: status is 200': (r) => r.status === 200 })
    getProductsSearchProductsDuration.add(res.timings.duration, { scenario: 'get_products_search_products_duration' })
    getProductsSearchProductsFailed.add(res.status !== 200, { scenario: 'get_products_search_products_failed' })

    sleep(1)
}

export function handleSummary(data) {
    return generateSummary(data, 'getSearchProducts', 'Get Search Products Test')
}