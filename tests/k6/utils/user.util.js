import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js'
import { SharedArray } from 'k6/data'

export const generatedUsers = new SharedArray('users', function () {

    const rawUsers = JSON.parse(open('../fixtures/users.fixture.json'))
    
    return rawUsers.map((user, index) => {

        const randomId = `${randomString(3)}_${Date.now()}_${index}`
        return {
            name: `${user.name}`,
            email: `${user.email}_${randomId}@exemplo.com`,
            password: `S${randomId}@123`,
        }
    })
})