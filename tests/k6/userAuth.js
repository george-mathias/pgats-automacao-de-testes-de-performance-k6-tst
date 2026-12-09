import { check } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import exec from 'k6/execution'
import { getHealthStatusAction } from './actions/health.action.js'
import { generatedUsers } from './utils/user.util.js'
import { postAuthLoginRequest, postAuthRegisterRequest } from './requests/auth.request.js'
import { generateSummary } from './utils/report.util.js'

const postAuthLoginDuration = new Trend('post_auth_login_duration', true)
const postAuthLoginFailed = new Rate('post_auth_login_failed', true)

export const options = {
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
    scenarios: {
        userRegisterSetup: {
            executor: 'shared-iterations',
            exec: 'userRegisterSetup',
            vus: 20,
            iterations: generatedUsers.length,
            maxDuration: '60s'
        },
        postAuthLoginTest: {
            executor: 'ramping-arrival-rate',
            exec: 'postAuthLoginTest',
            startRate: 10,
            timeUnit: '1s',
            preAllocatedVUs: 400,
            maxVUs: 1000,
            stages: [
                { target: 60, duration: '5s' },
                { target: 90, duration: '5s' },
                { target: 120, duration: '5s' },
                { target: 150, duration: '5s' },
                { target: 180, duration: '5s' },
                { target: 0, duration: '5s' }
            ],
            startTime: '50s'  // delay before starting test
        }
    },
    thresholds: {
        'post_auth_login_duration': [{ threshold: 'avg <= 400', abortOnFail: false }],
        'post_auth_login_failed': [{ threshold: 'rate <= 0.01', abortOnFail: false }],
    }
}

export function setup() {

    getHealthStatusAction()
}

export function userRegisterSetup() {

    const user = generatedUsers[exec.scenario.iterationInTest]
    const res = postAuthRegisterRequest(user)
    check(res, { "userRegister: status is 201": (res) => res.status === 201 })
}

export function postAuthLoginTest() {

    const user = generatedUsers[exec.scenario.iterationInTest % generatedUsers.length]
    const res = postAuthLoginRequest({ email: user.email, password: user.password })

    check(res, { 'authLogin: status is 200': (r) => r.status === 200 })
    postAuthLoginDuration.add(res.timings.duration, { scenario: 'postAuthLoginTest' })
    postAuthLoginFailed.add(res.status !== 200, { scenario: 'postAuthLoginTest' })
}

export function handleSummary(data) {
    return generateSummary(data, 'userAuth', 'User Auth Test')
}