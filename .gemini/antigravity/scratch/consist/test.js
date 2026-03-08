import puppeteer from 'puppeteer';

(async () => {
    try {
        console.log("Launching browser...");
        const browser = await puppeteer.launch();
        const page = await browser.newPage();

        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log('PAGE ERROR:', msg.text());
            }
        });

        page.on('pageerror', error => {
            console.log('UNCAUGHT EXCEPTION:', error.message);
        });

        console.log("Navigating to http://localhost:3000...");
        await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

        console.log("Done. Closing...");
        await browser.close();
    } catch (e) {
        console.error("Script failed:", e);
    }
})();
