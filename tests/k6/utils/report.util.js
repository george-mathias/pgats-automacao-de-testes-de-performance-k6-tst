import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js"
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js"

export function generateSummary(data, fileName, title) {
    
    const dataHora = new Date().toLocaleString('pt-PT', {
        timeZone: 'Europe/Lisbon',
        dateStyle: 'short',
        timeStyle: 'medium',
    })

    return {
        [`public-report/${fileName}.html`]: htmlReport(data, { 
            title: `${title} - ${dataHora}` 
        }),
        stdout: textSummary(data, { indent: " ", enableColors: true }),
    }
}
