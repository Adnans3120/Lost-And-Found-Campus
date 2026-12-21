/*
//FIRST TEST CASES USING SELENIUM

import { Builder } from 'selenium-webdriver';
import assert from 'node:assert/strict';

const driver = await new Builder()
    .forBrowser('chrome')
    .build();

try {
    // Open FindIt@Campus
    await driver.get('http://localhost:5000/index.html');

    // Get the page title
    const title = await driver.getTitle();

    console.log('Website title:', title);

    // Verify homepage
    assert.ok(
        title.includes('FindIt@Campus'),
        'Homepage title is incorrect'
    );

    console.log('TEST PASSED: Homepage loaded successfully');

} catch (error) {
    console.error('TEST FAILED:', error.message);
    throw error;

} finally {
    await driver.quit();
}


import { Builder, By } from 'selenium-webdriver';
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';

let driver;

before(async () => {
    driver = await new Builder()
        .forBrowser('chrome')
        .build();
});

after(async () => {
    if (driver) await driver.quit();
});

// TC01 - Homepage
test('TC01 - Homepage loads successfully', async () => {
    await driver.get('http://localhost:5000/index.html');

    const title = await driver.getTitle();

    assert.ok(title.includes('FindIt@Campus'));

    console.log('TC01 PASSED');
});

// TC02 - Registration form
test('TC02 - Registration form UI', async () => {
    await driver.get('http://localhost:5000/register.html');

    const fields = [
        'fullname', 'usn', 'email', 'phone',
        'branch', 'semester', 'password',
        'confirm-password'
    ];

    for (const id of fields) {
        const element = await driver.findElement(By.id(id));
        assert.ok(await element.isDisplayed());
    }

    console.log('TC02 PASSED');
});

// TC03 - Student login
test('TC03 - Student login UI', async () => {
    await driver.get('http://localhost:5000/login.html');

    const email = await driver.findElement(By.id('email'));
    const password = await driver.findElement(By.id('password'));

    assert.ok(await email.isDisplayed());
    assert.ok(await password.isDisplayed());

    console.log('TC03 PASSED');
});

// TC04 - Lost item form
test('TC04 - Lost item form UI', async () => {
    await driver.get('http://localhost:5000/report-lost.html');

    const fields = [
        'item-name', 'category', 'description',
        'lost-date', 'location', 'student-name',
        'email', 'phone'
    ];

    for (const id of fields) {
        const element = await driver.findElement(By.id(id));
        assert.ok(await element.isDisplayed());
    }

    console.log('TC04 PASSED');
});

// TC05 - Found item form
test('TC05 - Found item form UI', async () => {
    await driver.get('http://localhost:5000/report-found.html');

    const fields = [
        'item-name', 'category', 'description',
        'found-date', 'location', 'student-name',
        'email', 'phone'
    ];

    for (const id of fields) {
        const element = await driver.findElement(By.id(id));
        assert.ok(await element.isDisplayed());
    }

    console.log('TC05 PASSED');
});

// TC06 - Browse items page
test('TC06 - Browse items page', async () => {
    await driver.get('http://localhost:5000/browse.html');

    const title = await driver.getTitle();

    assert.ok(title.includes('Browse Items'));

    console.log('TC06 PASSED');
});

*/


/*
//6 UI TEST CASES USING SELENIUM
import { Builder, By } from 'selenium-webdriver';
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';

let driver;

before(async () => {
    driver = await new Builder()
        .forBrowser('chrome')
        .build();
});

after(async () => {
    if (driver) await driver.quit();
});

// TC01 - Homepage
test('TC01 - Homepage loads successfully', async () => {
    await driver.get('http://localhost:5000/index.html');

    const title = await driver.getTitle();

    assert.ok(title.includes('FindIt@Campus'));

    console.log('TC01 PASSED');
});

// TC02 - Registration form
test('TC02 - Registration form UI', async () => {
    await driver.get('http://localhost:5000/register.html');

    const fields = [
        'fullname', 'usn', 'email', 'phone',
        'branch', 'semester', 'password',
        'confirm-password'
    ];

    for (const id of fields) {
        const element = await driver.findElement(By.id(id));
        assert.ok(await element.isDisplayed());
    }

    console.log('TC02 PASSED');
});

// TC03 - Student login
test('TC03 - Student login UI', async () => {
    await driver.get('http://localhost:5000/login.html');

    const email = await driver.findElement(By.id('email'));
    const password = await driver.findElement(By.id('password'));

    assert.ok(await email.isDisplayed());
    assert.ok(await password.isDisplayed());

    console.log('TC03 PASSED');
});


import { until } from 'selenium-webdriver';

// TC04 - Unauthorized lost item access
test('TC04 - Lost item access restriction', async () => {
    await driver.get('http://localhost:5000/report-lost.html');

    const alert = await driver.wait(
        until.alertIsPresent(),
        5000
    );

    const message = await alert.getText();

    assert.equal(
        message,
        'Please log in first to report a lost item.'
    );

    await alert.accept();

    console.log('TC04 PASSED - Unauthorized access restricted');
});

// TC05 - Unauthorized found item access
test('TC05 - Found item access restriction', async () => {
    await driver.get('http://localhost:5000/report-found.html');

    const alert = await driver.wait(
        until.alertIsPresent(),
        5000
    );

    const message = await alert.getText();

    assert.equal(
        message,
        'Please log in first to report a found item.'
    );

    await alert.accept();

    console.log('TC05 PASSED - Unauthorized access restricted');
});

// TC06 - Browse items page
test('TC06 - Browse items page', async () => {
    await driver.get('http://localhost:5000/browse.html');

    const title = await driver.getTitle();

    assert.ok(title.includes('Browse Items'));

    console.log('TC06 PASSED');
});
*/
/*
//TC 07 - valid login credentials for testing
import { Builder, By, until } from 'selenium-webdriver';
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
const driver = await new Builder()
    .forBrowser('chrome')
    .build();*/
/* test('TC07 - Student login with valid credentials', async () => {
    await driver.get('http://localhost:5000/login.html');

    await driver.findElement(By.id('email'))
        .sendKeys(process.env.TEST_EMAIL);

    await driver.findElement(By.id('password'))
        .sendKeys(process.env.TEST_PASSWORD);

    await driver.findElement(By.id('loginBtn')).click();

    await driver.wait(async () => {
        return (await driver.getCurrentUrl())
            .includes('dashboard.html');
    }, 10000);

    console.log('TC07 PASSED - Student login successful');
});
*/
/*
//TC 08 - Invalid login credentials for testing

import { Builder, By, until } from 'selenium-webdriver';
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';

let driver;

before(async () => {
    driver = await new Builder().forBrowser('chrome').build();
});

after(async () => {
    if (driver) await driver.quit();
});
test('TC08 - Student login with invalid credentials', async () => {

    await driver.get('http://localhost:5000/login.html');

    await driver.findElement(By.id('email'))
        .sendKeys('01fe25bcs999@kletech.ac.in');

    await driver.findElement(By.id('password'))
        .sendKeys('wrongpassword123');

    await driver.findElement(By.id('loginBtn')).click();

    await driver.wait(until.alertIsPresent(), 10000);

    const alert = await driver.switchTo().alert();
    const message = await alert.getText();

    assert.match(message, /Login failed/i);

    await alert.accept();

    const currentUrl = await driver.getCurrentUrl();

    assert.ok(currentUrl.includes('login.html'));

    console.log('TC08 PASSED - Invalid login correctly rejected');
});

*/
/*
import { Builder, By, until } from 'selenium-webdriver';
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('TC09 - View lost item details', async () => {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        await driver.get('http://localhost:5000/browse.html');

        let detailsLink = await driver.wait(
            until.elementLocated(
                By.css('a[href^="items-detail.html?id="]')
            ),
            15000
        );

        let card = await detailsLink.findElement(
            By.xpath('./ancestor::div[contains(@class,"item-card")]')
        );

        let itemName = await card.findElement(By.css('h3')).getText();

        await detailsLink.click();

        await driver.wait(
            until.urlContains('items-detail.html?id='),
            10000
        );

        let displayedName = await driver.wait(
            until.elementLocated(By.css('.form-container h1')),
            15000
        );

        await driver.wait(
            until.elementTextIs(displayedName, itemName),
            10000
        );

        let detailsText = await driver.findElement(
            By.css('.form-container')
        ).getText();

        assert.ok(detailsText.includes('Category:'));
        assert.ok(detailsText.includes('Description:'));
        assert.ok(detailsText.includes(itemName));

        console.log('TC09 PASSED - Lost item details displayed successfully');

    } finally {
        await driver.quit();
    }
});
*/

//selenium test cases

import { Builder, By, until } from 'selenium-webdriver';
import assert from 'node:assert/strict';
import { test } from 'node:test';

/*test('ST01 - Open application', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.get('http://localhost:5000/index.html');

        await driver.wait(
            until.elementLocated(By.css('body')),
            10000
        );

        const title = await driver.getTitle();

        console.log('Application Title:', title);

        assert.ok(
            title.length > 0,
            'Application title is missing'
        );

        console.log('ST01 PASSED');

    } finally {
        await driver.quit();
    }
});
*/

test('ST02 - Student login invalid input', async () => {
    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        // STEP 1: Open login page
        await driver.get('http://localhost:5000/login.html');

        // STEP 2: Enter invalid credentials
        await driver.findElement(By.id('email'))
            .sendKeys('invalidstudent@example.com');

        await driver.findElement(By.id('password'))
            .sendKeys('WrongPassword123');

        // STEP 3: Submit login form
        await driver.findElement(
            By.css('button[type="submit"]')
        ).click();

        // STEP 4: Wait for alert or page response
        let result = '';

        try {
            await driver.wait(
                until.alertIsPresent(),
                5000
            );

            const alert = await driver.switchTo().alert();
            result = await alert.getText();

            console.log('Login Alert:', result);

            await alert.accept();

        } catch (error) {
            const pageText = await driver
                .findElement(By.css('body'))
                .getText();

            result = pageText;

            console.log('Login Page Response:', result);
        }

        // STEP 5: Verify login was rejected
        const currentUrl = await driver.getCurrentUrl();

        assert.ok(
            !currentUrl.includes('dashboard.html'),
            'Invalid login should not reach dashboard'
        );

        assert.ok(
            /invalid|incorrect|error|failed|not found|password/i.test(result),
            'Login rejection message was not found'
        );

        console.log('ST02 PASSED');

    } finally {
        await driver.quit();
    }
});
