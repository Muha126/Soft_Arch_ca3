const { test, expect } = require('@playwright/test');
const fixture = require('./fixtures/earthquakes.json');

const api = 'https://earthquake.usgs.gov/fdsnws/event/1/query?*';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Earth on Your Day', exact: true })).toBeVisible();
});

async function mockApi(page, body, status = 200) {
    await page.route(api, route => route.fulfill({ status, json: body }));
}

async function search(page) {
    await page.getByLabel('Date', { exact: true }).fill('2004-12-26');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
}

test('search shows the summary, table and chart', async ({ page }) => {
    await mockApi(page, fixture);
    await search(page);
    await expect(page.getByTestId('event-count')).toHaveText('3');
    await expect(page.getByTestId('max-magnitude')).toHaveText('6.2');
    await expect(page.getByTestId('max-depth')).toHaveText('180.0');
    await expect(page.locator('tbody tr')).toHaveCount(3);
    await expect(page.getByTestId('chart-row').first()).not.toBeVisible();
    await page.getByText('Magnitude chart', { exact: true }).click();
    await expect(page.getByTestId('chart-row').first()).toBeVisible();
    await expect(page.getByTestId('chart-row').locator('strong')).toHaveText(['1', '1', '1']);
    await expect(page.locator('tbody tr').first()).toContainText('Near the coast of Japan');
    await expect(page.locator('tbody tr').first()).toContainText('00:00:00');
});

test('request uses the selected UTC day and magnitude threshold', async ({ page }) => {
    let requestUrl;
    await page.route(api, route => {
        requestUrl = route.request().url();
        return route.fulfill({ json: fixture });
    });
    await search(page);
    await expect(page.getByTestId('event-count')).toBeVisible();
    expect(requestUrl).toContain('starttime=2004-12-26T00:00:00');
    expect(requestUrl).toContain('endtime=2004-12-26T23:59:59.999');
    expect(requestUrl).toContain('minmagnitude=4');
});

test('location filter updates the table, cards and chart', async ({ page }) => {
    await mockApi(page, fixture);
    await search(page);
    await page.getByLabel('Location', { exact: true }).fill(' japan ');
    await expect(page.locator('tbody tr')).toHaveCount(2);
    await expect(page.getByTestId('event-count')).toHaveText('2');
    await expect(page.getByTestId('max-depth')).toHaveText('60.0');
    await expect(page.getByTestId('chart-row').locator('strong')).toHaveText(['0', '1', '1']);
    await page.getByLabel('Location', { exact: true }).fill('Atlantis');
    await expect(page.getByText('No locations match your search.', { exact: false })).toBeVisible();
    await page.getByLabel('Location', { exact: true }).fill('');
    await expect(page.locator('tbody tr')).toHaveCount(3);
});

test('sorting changes the order', async ({ page }) => {
    await mockApi(page, fixture);
    await search(page);
    await page.getByLabel('Sort results').selectOption('depth');
    await expect(page.locator('tbody tr').first()).toContainText('Southern Alaska');
    await page.getByLabel('Sort results').selectOption('time');
    await expect(page.locator('tbody tr').first()).toContainText('Near the coast of Japan');
    await page.getByLabel('Sort results').selectOption('magnitude');
    await expect(page.locator('tbody tr').last()).toContainText('Southern Alaska');
});

for (const date of ['', '1989-12-31', '2099-01-01']) {
    test(`invalid date ${date || 'empty'} does not call the API`, async ({ page }) => {
        let requests = 0;
        await page.route(api, route => {
            requests++;
            return route.fulfill({ json: fixture });
        });
        await page.getByLabel('Date', { exact: true }).fill(date);
        await page.getByRole('button', { name: 'Search', exact: true }).click();
        await expect(page.getByRole('alert')).toContainText('Choose a date between');
        expect(requests).toBe(0);
    });
}

test('empty response shows a helpful message', async ({ page }) => {
    await mockApi(page, { features: [] });
    await search(page);
    await expect(page.getByText('No earthquakes of magnitude 4.0 or above were found', { exact: false })).toBeVisible();
    await expect(page.locator('table')).toHaveCount(0);
});

test('a failed request can be retried', async ({ page }) => {
    let requests = 0;
    await page.route(api, route => {
        requests++;
        return route.fulfill({ status: requests === 1 ? 500 : 200, json: requests === 1 ? {} : fixture });
    });
    await search(page);
    await expect(page.getByRole('alert')).toContainText('We could not load data');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByTestId('event-count')).toHaveText('3');
    await expect(page.getByRole('alert')).toHaveCount(0);
});

for (const body of ['this is not json', '{}']) {
    test(`invalid response ${body} shows an error`, async ({ page }) => {
        await page.route(api, route => route.fulfill({ contentType: 'application/json', body }));
        await search(page);
        await expect(page.getByRole('alert')).toContainText('data we could not read');
    });
}

test('missing values are displayed as not available', async ({ page }) => {
    await mockApi(page, { features: [{ id: 'missing', properties: { place: null, mag: null, time: null, url: null }, geometry: null }] });
    await search(page);
    await expect(page.getByTestId('event-count')).toHaveText('1');
    await expect(page.getByTestId('max-magnitude')).toHaveText('N/A');
    await expect(page.getByTestId('max-depth')).toHaveText('N/A');
    await expect(page.locator('tbody tr')).toContainText('Unknown location');
});

test('new search clears old data and prevents duplicate submission', async ({ page }) => {
    await mockApi(page, fixture);
    await search(page);
    await expect(page.getByTestId('event-count')).toHaveText('3');
    await page.unroute(api);
    let finish;
    const waiting = new Promise(resolve => { finish = resolve; });
    await page.route(api, async route => {
        await waiting;
        await route.fulfill({ json: { features: [] } });
    });
    try {
        await page.getByLabel('Date', { exact: true }).fill('2005-01-01');
        await page.getByRole('button', { name: 'Search', exact: true }).click();
        await expect(page.getByRole('button', { name: 'Searching...' })).toBeDisabled();
        await expect(page.getByLabel('Date', { exact: true })).toBeDisabled();
        await expect(page.locator('table')).toHaveCount(0);
    } finally {
        finish();
    }
    await expect(page.getByText('No earthquakes of magnitude 4.0 or above were found', { exact: false })).toBeVisible();
});

test('the result limit is explained', async ({ page }) => {
    await mockApi(page, { features: Array(200).fill(fixture.features[0]) });
    await search(page);
    await expect(page.getByText('The 200-result limit was reached.', { exact: false })).toBeVisible();
    await expect(page.getByTestId('event-count')).toHaveText('200');
});

test('mobile layout fits the viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await mockApi(page, fixture);
    await search(page);
    await expect(page.getByTestId('event-count')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
