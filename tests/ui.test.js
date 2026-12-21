
import { Builder, By, until } from 'selenium-webdriver';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const BASE_URL = 'http://localhost:5000';

// Create a separate browser for each test
async function runTest(callback) {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await callback(driver);
    } finally {
        await driver.quit();
    }
}

// TC01 - Homepage
test('TC01 - Homepage loads successfully', async () => {
    await runTest(async (driver) => {
        await driver.get(`${BASE_URL}/index.html`);

        await driver.wait(
            until.elementLocated(By.css('body')),
            10000
        );

        const title = await driver.getTitle();

        assert.ok(
            title.includes('FindIt@Campus'),
            'Homepage title is incorrect'
        );

        console.log('TC01 PASSED');
    });
});

// TC02 - Registration form UI
test('TC02 - Registration form UI', async () => {
    await runTest(async (driver) => {
        await driver.get(`${BASE_URL}/register.html`);

        const fields = [
            'fullname',
            'usn',
            'email',
            'phone',
            'branch',
            'semester',
            'password',
            'confirm-password'
        ];

        for (const id of fields) {
            const element = await driver.wait(
                until.elementLocated(By.id(id)),
                10000
            );

            assert.ok(
                await element.isDisplayed(),
                `${id} field is not displayed`
            );
        }

        console.log('TC02 PASSED');
    });
});

// TC03 - Student login UI
test('TC03 - Student login UI', async () => {
    await runTest(async (driver) => {
        await driver.get(`${BASE_URL}/login.html`);

        const email = await driver.findElement(By.id('email'));
        const password = await driver.findElement(By.id('password'));

        assert.ok(await email.isDisplayed());
        assert.ok(await password.isDisplayed());

        console.log('TC03 PASSED');
    });
});

// TC04 - Unauthorized lost item access
test('TC04 - Lost item access restriction', async () => {
    await runTest(async (driver) => {
        await driver.get(`${BASE_URL}/report-lost.html`);

        await driver.wait(
            until.alertIsPresent(),
            10000
        );

        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        assert.match(
            message,
            /Please log in first/i
        );

        await alert.accept();

        console.log('TC04 PASSED - Unauthorized access restricted');
    });
});

// TC05 - Unauthorized found item access
test('TC05 - Found item access restriction', async () => {
    await runTest(async (driver) => {
        await driver.get(`${BASE_URL}/report-found.html`);

        await driver.wait(
            until.alertIsPresent(),
            10000
        );

        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        assert.match(
            message,
            /Please log in first/i
        );

        await alert.accept();

        console.log('TC05 PASSED - Unauthorized access restricted');
    });
});

// TC06 - Browse items page
test('TC06 - Browse items page', async () => {
    await runTest(async (driver) => {
        await driver.get(`${BASE_URL}/browse.html`);

        const title = await driver.getTitle();

        assert.ok(
            title.includes('Browse Items'),
            'Browse page title is incorrect'
        );

        console.log('TC06 PASSED');
    });
});
