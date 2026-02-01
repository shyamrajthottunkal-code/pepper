const WEBHOOK_URL = 'https://shyamraj.app.n8n.cloud/webhook-test/13f6e4aa-308f-4309-81b3-da8eda11d01a';

console.log('--- PEPPER n8n Debugger ---');
console.log(`Target: ${WEBHOOK_URL}`);

async function debug() {
    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: "Hello from PEPPER Debugger! Are you working?",
                timestamp: new Date().toISOString()
            })
        });

        console.log(`HTTP Status: ${response.status}`);

        const text = await response.text();
        console.log('Raw Response Body:');
        console.log(text);

        try {
            const json = JSON.parse(text);
            console.log('\nParsed JSON:', json);
            if (json.output || json.text) {
                console.log('✅ SUCCESS: Your workflow is returning text!');
            } else {
                console.log('⚠️ WARNING: valid JSON, but missing "output" or "text" field.');
            }
        } catch (e) {
            console.log('\n❌ ERROR: Response is not valid JSON. Did you add the "Respond to Webhook" node?');
        }

    } catch (error) {
        console.error('❌ NETWORK ERROR:', error.message);
    }
}

debug();
