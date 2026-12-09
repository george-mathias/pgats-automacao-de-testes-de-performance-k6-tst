import { check } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import exec from 'k6/execution'
import { getHealthStatusAction } from './actions/health.action.js'
import { generatedUsers } from './utils/user.util.js'
import { postAuthRegisterRequest } from './requests/auth.request.js'
import { generateSummary } from './utils/report.util.js'

const postUserRegisterTestDuration = new Trend('post_user_register_duration', true)
const postUserRegisterTestFailed = new Rate('post_user_register_failed', true)

export const options = {
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
    scenarios: {
        postUserRegisterTest: {
            executor: 'ramping-arrival-rate',
            exec: 'postUserRegisterTest',
            startRate: 60,
            timeUnit: '1s',
            preAllocatedVUs: 400,
            maxVUs: 1000,
            stages: [
                { target: 90, duration: '5s' },
                { target: 120, duration: '5s' },
                { target: 150, duration: '5s' },
                { target: 0, duration: '5s' }
            ]
        }
    },
    thresholds: {
        'post_user_register_duration': [{ threshold: 'avg <= 400', abortOnFail: false }],
        'post_user_register_failed': [{ threshold: 'rate <= 0.01', abortOnFail: false }],
    }
}

export function setup() {

    getHealthStatusAction()
}

export function postUserRegisterTest() {

    const user = generatedUsers[exec.scenario.iterationInTest]
    const res = postAuthRegisterRequest(user)
    check(res, { "userRegister: status is 201": (res) => res.status === 201 })
    
    postUserRegisterTestDuration.add(res.timings.duration, { scenario: 'post_user_register_duration' })
    postUserRegisterTestFailed.add(res.status !== 201, { scenario: 'post_user_register_failed' })
}

export function handleSummary(data) {
    return generateSummary(data, 'userRegister', 'User Register Test')
}