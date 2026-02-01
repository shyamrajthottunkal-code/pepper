const WEBHOOK_URL = 'https://shyamraj.app.n8n.cloud/webhook-test/fda608f2-6c68-4b66-9885-a43c445263f7';

console.log('Testing connectivity to n8n...');
console.log(`URL: ${WEBHOOK_URL}`);

async function testConnection() {
    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: "System Connectivity Check",
                timestamp: new Date().toISOString()
            })
        });

        console.log(`Status Code: ${response.status}`);

        if (response.ok) {
            const text = await response.text();
            console.log('Response Body:', text);
            console.log('✅ SUCCESS: Connection established.');
        } else {
            console.log('❌ FAILED: Server returned an error.');
        }

    } catch (error) {
        console.error('❌ ERROR: Could not reach n8n.');
        console.error(error);
    }
}

testConnection();
