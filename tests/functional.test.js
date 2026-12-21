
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

    await driver.findElement(By.css('button[type="submit"]'))
        .click();

    await driver.wait(
        until.urlContains('dashboard.html'),
        15000
    );
}

// Submit form without mouse-click interception.
// Native HTML validation and submit event are preserved.
async function submitForm(driver, selector = 'form') {
    await driver.executeScript(`
        document.querySelector(arguments[0]).requestSubmit();
    `, selector);
}

// Wait for category and location options
async function waitForDropdowns(driver) {
    await driver.wait(async () => {
        const categories = await driver.findElements(
            By.css('#category option')
        );

        const locations = await driver.findElements(
            By.css('#location option')
        );

        return categories.length > 1 && locations.length > 1;
    }, 15000);
}

// Get today's date
function getTodayDate() {
    const today = new Date();

    return today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');
}


// FT01 - Valid student registration
test('FT01 - Valid student registration', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.manage().window().maximize();

        await driver.get(`${BASE_URL}/register.html`);

        const uniqueNumber = String(Date.now()).slice(-3);

        const newEmail =
            `01fe26bcs${uniqueNumber}@kletech.ac.in`;

        await driver.findElement(By.id('fullname'))
            .sendKeys('Functional Test Student');

        await driver.findElement(By.id('usn'))
            .sendKeys(`01FE26BCS${uniqueNumber}`);

        await driver.findElement(By.id('email'))
            .sendKeys(newEmail);

        await driver.findElement(By.id('phone'))
            .sendKeys('9876543210');

        await new Select(
            await driver.findElement(By.id('branch'))
        ).selectByVisibleText('Computer Science');

        await new Select(
            await driver.findElement(By.id('semester'))
        ).selectByVisibleText('6th Semester');

        await driver.findElement(By.id('password'))
            .sendKeys('Test@123');

        await driver.findElement(By.id('confirm-password'))
            .sendKeys('Test@123');

        // Submit registration form
        await submitForm(driver, '#registerForm');

        await driver.wait(
            until.alertIsPresent(),
            20000
        );

        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        console.log('FT01 Registration Message:', message);

        assert.ok(
            message.includes('Account created'),
            'Registration failed'
        );

        await alert.accept();

        await driver.wait(
            until.urlContains('login.html'),
            10000
        );

        console.log('FT01 PASSED');

    } finally {
        await driver.quit();
    }
});


// FT02 - Valid student login
test('FT02 - Valid student login', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.manage().window().maximize();

        await login(driver);

        assert.ok(
            (await driver.getCurrentUrl()).includes('dashboard.html'),
            'Valid login did not open dashboard'
        );

        console.log('FT02 PASSED');

    } finally {
        await driver.quit();
    }
});


// FT03 - Invalid student login
test('FT03 - Invalid student login', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.manage().window().maximize();

        await driver.get(`${BASE_URL}/login.html`);

        await driver.findElement(By.id('email'))
            .sendKeys(EMAIL);

        await driver.findElement(By.id('password'))
            .sendKeys('WrongPassword@123');

        await driver.findElement(By.css('button[type="submit"]'))
            .click();

        // Wait for the application's error alert
        await driver.wait(
            until.alertIsPresent(),
            10000
        );

        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        console.log('FT03 Error Message:', message);

        assert.ok(
            message.includes('Login failed') ||
            message.includes('Invalid login credentials'),
            'Expected login error was not displayed'
        );

        // Accept alert before accessing browser again
        await alert.accept();

        const currentUrl = await driver.getCurrentUrl();

        assert.ok(
            !currentUrl.includes('dashboard.html'),
            'Invalid login should not open dashboard'
        );

        console.log('FT03 PASSED');

    } finally {
        await driver.quit();
    }
});


// FT04 - Lost item report submission
test('FT04 - Lost item report submission', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.manage().window().maximize();

        await login(driver);

        await driver.get(`${BASE_URL}/report-lost.html`);

        await driver.wait(
            until.elementLocated(By.id('item-name')),
            10000
        );

        await waitForDropdowns(driver);

        const itemName = 'FT04 Lost Test Item ' + Date.now();

        await driver.findElement(By.id('item-name'))
            .sendKeys(itemName);

        await new Select(
            await driver.findElement(By.id('category'))
        ).selectByIndex(1);

        await driver.findElement(By.id('description'))
            .sendKeys('Functional testing of lost item report.');

        await driver.findElement(By.id('lost-date'))
            .sendKeys(getTodayDate());

        await new Select(
            await driver.findElement(By.id('location'))
        ).selectByIndex(1);

        await driver.findElement(By.id('phone'))
            .sendKeys('9876543210');

        // Submit using native form submission
        await submitForm(driver, '#lostForm');

        await driver.wait(
            until.alertIsPresent(),
            20000
        );

        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        console.log('FT04 Report Message:', message);

        assert.ok(
            message.includes('reported successfully'),
            'Lost item report submission failed'
        );

        await alert.accept();

        console.log('FT04 PASSED');

    } finally {
        await driver.quit();
    }
});


// FT05 - Found item report submission
test('FT05 - Found item report submission', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.manage().window().maximize();

        await login(driver);

        await driver.get(`${BASE_URL}/report-found.html`);

        await driver.wait(
            until.elementLocated(By.id('item-name')),
            10000
        );

        await waitForDropdowns(driver);

        const itemName = 'FT05 Found Test Item ' + Date.now();

        await driver.findElement(By.id('item-name'))
            .sendKeys(itemName);

        await new Select(
            await driver.findElement(By.id('category'))
        ).selectByIndex(1);

        await driver.findElement(By.id('description'))
            .sendKeys('Functional testing of found item report.');

        await driver.findElement(By.id('found-date'))
            .sendKeys(getTodayDate());

        await new Select(
            await driver.findElement(By.id('location'))
        ).selectByIndex(1);

        // Wait for profile information to load
        await driver.wait(async () => {
            const name = await driver.findElement(
                By.id('student-name')
            ).getAttribute('value');

            const email = await driver.findElement(
                By.id('email')
            ).getAttribute('value');

            return name.length > 0 && email.length > 0;
        }, 10000);

        await driver.findElement(By.id('phone'))
            .sendKeys('9876543210');

        // Submit using native form submission
        await submitForm(driver);

        await driver.wait(
            until.alertIsPresent(),
            20000
        );

        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        console.log('FT05 Report Message:', message);

        assert.ok(
            message.includes('Found item reported successfully'),
            'Found item report submission failed'
        );

        await alert.accept();

        console.log('FT05 PASSED');

    } finally {
        await driver.quit();
    }
});


// FT06 - Student logout
test('FT06 - Student logout', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.manage().window().maximize();

        await login(driver);

        const logoutLink = await driver.findElement(
            By.css('a[href="login.html"]')
        );

        await logoutLink.click();

        await driver.wait(
            until.urlContains('login.html'),
            15000
        );

        // Try accessing dashboard after logout
        await driver.get(`${BASE_URL}/dashboard.html`);

        await driver.wait(
            until.urlContains('login.html'),
            15000
        );

        assert.ok(
            (await driver.getCurrentUrl()).includes('login.html'),
            'Dashboard accessible after logout'
        );

        console.log('FT06 PASSED');

    } finally {
        await driver.quit();
    }
});
