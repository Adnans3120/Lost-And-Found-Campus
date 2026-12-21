
import { Builder, By, until } from 'selenium-webdriver';
import { Select } from 'selenium-webdriver/lib/select.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const BASE_URL = 'http://localhost:5000';

const EMAIL = '01fe25bcs222@kletech.ac.in';
const PASSWORD = '02022007';

// Common login function
async function login(driver) {
    await driver.get(`${BASE_URL}/login.html`);

    await driver.findElement(By.id('email'))
        .sendKeys(EMAIL);

    await driver.findElement(By.id('password'))
        .sendKeys(PASSWORD);

    await driver.findElement(
        By.css('button[type="submit"]')
    ).click();

    await driver.wait(
        until.urlContains('dashboard.html'),
        15000
    );
}

// Get today's date
function getTodayDate() {
    const today = new Date();

    return today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');
}

// Wait for category and location dropdowns
async function waitForDropdowns(driver) {
    await driver.wait(async () => {
        const categories = await driver.findElements(
            By.css('#category option')
        );

        const locations = await driver.findElements(
            By.css('#location option')
        );

        return categories.length > 1 &&
            locations.length > 1;
    }, 15000);
}


// ==========================================
// PT01 - HOME PAGE LOAD PERFORMANCE
// ==========================================

test('PT01 - Home page load performance', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.get(BASE_URL);

        const loadTime = await driver.executeScript(`
            return performance.getEntriesByType('navigation')[0]
                .loadEventEnd;
        `);

        console.log(
            'PT01 Home Page Load Time:',
            loadTime,
            'ms'
        );

        assert.ok(
            loadTime > 0,
            'Page load time should be recorded'
        );

        console.log('PT01 PASSED');

    } finally {
        await driver.quit();
    }
});


// ==========================================
// PT03 - REPORT SUBMISSION PERFORMANCE
// ==========================================

test('PT03 - Report submission performance', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        // STEP 1: Login
        await login(driver);

        // STEP 2: Open lost report form
        await driver.get(`${BASE_URL}/report-lost.html`);

        await driver.wait(
            until.elementLocated(By.id('item-name')),
            10000
        );

        // STEP 3: Wait for dropdowns
        await waitForDropdowns(driver);

        // STEP 4: Fill the form
        const uniqueItem = 'PT03 Test Item ' + Date.now();

        await driver.findElement(By.id('item-name'))
            .sendKeys(uniqueItem);

        await new Select(
            await driver.findElement(By.id('category'))
        ).selectByIndex(1);

        await driver.findElement(By.id('description'))
            .sendKeys('Performance testing report submission.');

        await driver.findElement(By.id('lost-date'))
            .sendKeys(getTodayDate());

        await new Select(
            await driver.findElement(By.id('location'))
        ).selectByIndex(1);

        await driver.findElement(By.id('phone'))
            .sendKeys('9876543210');

        // STEP 5: Measure submission response time
        const startTime = Date.now();

        await driver.executeScript(`
            document.querySelector('#lostForm').requestSubmit();
        `);

        // STEP 6: Wait for submission result
        await driver.wait(
            until.alertIsPresent(),
            20000
        );

        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        const responseTime = Date.now() - startTime;

        console.log('PT03 Submission Message:', message);

        console.log(
            'PT03 Report Submission Time:',
            responseTime,
            'ms'
        );

        assert.ok(
            message.includes('reported successfully'),
            'Report submission was not successful'
        );

        await alert.accept();

        console.log('PT03 PASSED');

    } finally {
        await driver.quit();
    }
});


// ==========================================
// PT04 - CONCURRENT ACCESS PERFORMANCE
// ==========================================

test('PT04 - Concurrent access performance', async () => {
    const driver1 = await new Builder()
        .forBrowser('chrome')
        .build();

    const driver2 = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        // STEP 1: Measure concurrent page access
        const startTime = Date.now();

        await Promise.all([
            driver1.get(BASE_URL),
            driver2.get(BASE_URL)
        ]);

        const loadTime = Date.now() - startTime;

        // STEP 2: Verify both browsers loaded
        const title1 = await driver1.getTitle();
        const title2 = await driver2.getTitle();

        console.log('Browser 1 Title:', title1);
        console.log('Browser 2 Title:', title2);

        console.log(
            'PT04 Concurrent Access Time:',
            loadTime,
            'ms'
        );

        // STEP 3: Verify results
        assert.ok(
            title1.length > 0,
            'Browser 1 failed to load the application'
        );

        assert.ok(
            title2.length > 0,
            'Browser 2 failed to load the application'
        );

        assert.ok(
            loadTime > 0,
            'Concurrent access time was not recorded'
        );

        console.log('PT04 PASSED');

    } finally {
        await Promise.all([
            driver1.quit(),
            driver2.quit()
        ]);
    }
});


// ==========================================
// PT05 - LOGIN RESPONSE TIME
// ==========================================

test('PT05 - Login response time', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        // STEP 1: Open login page
        await driver.get(`${BASE_URL}/login.html`);

        await driver.wait(
            until.elementLocated(By.id('email')),
            10000
        );

        // STEP 2: Enter valid credentials
        await driver.findElement(By.id('email'))
            .sendKeys(EMAIL);

        await driver.findElement(By.id('password'))
            .sendKeys(PASSWORD);

        // STEP 3: Measure login response time
        const startTime = Date.now();

        await driver.findElement(
            By.css('button[type="submit"]')
        ).click();

        // STEP 4: Wait for successful login
        await driver.wait(
            until.urlContains('dashboard.html'),
            15000
        );

        const responseTime = Date.now() - startTime;

        console.log(
            'PT05 Login Response Time:',
            responseTime,
            'ms'
        );

        assert.ok(
            responseTime > 0,
            'Login response time was not recorded'
        );

        console.log('PT05 PASSED');

    } finally {
        await driver.quit();
    }
});


// ==========================================
// PT06 - SEARCH RESPONSE TIME
// ==========================================

test('PT06 - Search response time', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        // STEP 1: Open browse page
        await driver.get(`${BASE_URL}/browse.html`);

        // STEP 2: Wait for initial loading to finish
        await driver.wait(async () => {
            const text = await driver
                .findElement(By.css('.item-grid'))
                .getText();

            return !text.includes('Loading campus items...');
        }, 15000);

        // STEP 3: Enter a search keyword
        const searchBox = await driver.findElement(
            By.css('input[name="search"]')
        );

        await searchBox.sendKeys('PT06 Search Test');

        // STEP 4: Measure search response time
        const startTime = Date.now();

        await driver.findElement(
            By.css('.search-section button[type="submit"]')
        ).click();

        // STEP 5: Verify search response
        await driver.wait(async () => {
            const text = await driver
                .findElement(By.css('.item-grid'))
                .getText();

            return text.includes('No matching items found.');
        }, 10000);

        const responseTime = Date.now() - startTime;

        console.log(
            'PT06 Search Response:',
            'No matching items found.'
        );

        console.log(
            'PT06 Search Response Time:',
            responseTime,
            'ms'
        );

        assert.ok(
            responseTime > 0,
            'Search response time was not recorded'
        );

        console.log('PT06 PASSED');

    } finally {
        await driver.quit();
    }
});
