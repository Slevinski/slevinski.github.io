import { expect, test, type Locator, type Page } from '@playwright/test';
import links from './legacy-links.json' with { type: 'json' };

test.use({ javaScriptEnabled: false, hasTouch: true });

const patreon = 'https://www.patreon.com/signwriting';

test('the last main navigation link opens Support from Publications', async ({ page }) => {
  await page.goto('/publications/');
  const last = page.getByRole('navigation', { name: 'Main' }).getByRole('link').last();
  await expect(last).toHaveText('Support');
  await last.click();
  await expect(page).toHaveURL('/support/');
});

async function openHome(page: Page, width: number) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto('/');
}

for (const width of [360, 768, 1280]) {
  test(`the signed opening adapts to ${width}px without scripts`, async ({ page }) => {
    await openHome(page, width);
    await page.evaluate(() => document.fonts.ready);
    const portrait = page.getByRole('banner').getByRole('link', { name: 'Steve Slevinski' }).locator('img');
    await expect(portrait).toBeVisible();
    expect(await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveText('Sutton SignWriting');
    const figures = page.getByRole('figure');
    await expect(figures.locator('figcaption')).toHaveText([/^SIGN/, /^WRITING/]);
    for (const figure of await figures.all()) {
      const link = figure.getByRole('link');
      await expect(link).toHaveAttribute('href', /^\/analyzer\/#fsw\//);
      const sign = link.locator('svg');
      await expect(sign).toBeVisible();
      expect(await sign.evaluate((svg: SVGSVGElement) => {
        const { width, height } = svg.getBBox();
        return width > 0 && height > 0;
      })).toBe(true);
    }
    const [left, right] = await figures.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()));
    expect(left.top).toBeCloseTo(right.top);
    expect(left.right).toBeLessThan(right.left);
    const mission = (await page.getByRole('main').getByRole('paragraph').first().boundingBox())!;
    if (width === 360) {
      expect(left.top).toBeGreaterThan(mission.y + mission.height);
    } else {
      expect(left.right).toBeLessThan(mission.x);
      expect(right.left).toBeGreaterThan(mission.x + mission.width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

const stewardship = '/support/institutional-stewardship/';
const evidenceSources = [
  '/publications/evidence-and-adoption/brazil-as-the-empirical-center-of-signwriting/',
  '/publications/evidence-and-adoption/south-korea-as-a-current-institutional-case-study/',
  '/publications/evidence-and-adoption/evidence-boundaries-and-adoption-limits/'
];

async function expectStewardshipLinks(region: Locator) {
  await expect(region.getByRole('link', { name: 'Executive Brief' }))
    .toHaveAttribute('href', '/publications/infrastructure-and-program/executive-brief/');
  await expect(region.getByRole('link', { name: /Stewardship \/ Funder/ }))
    .toHaveAttribute('href', '/publications/reader-paths/stewardship-funder/');
  await expect(region.getByRole('link', { name: /Email/ }))
    .toHaveAttribute('href', 'mailto:slevinski@signwriting.org?subject=Institutional%20Stewardship');
}

for (const width of [360, 1280]) {
  test(`home links to evidence, stewardship and contact without scripts at ${width}px`, async ({ page }) => {
    await openHome(page, width);
    const main = page.getByRole('main');
    const evidence = main.getByRole('region', { name: 'International Use and Research' });
    const sources = await evidence.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')));
    expect(sources).toEqual(evidenceSources);

    await main.getByRole('link', { name: 'Institutional Stewardship' }).first().click();
    await expect(page).toHaveURL('/#institutional-stewardship');
    const support = main.getByRole('region', { name: 'Stewardship and Support' });
    const details = support.getByRole('link', { name: 'Institutional Stewardship' });
    await expect(details).toBeInViewport();
    await expectStewardshipLinks(support);
    await expect(support.getByRole('link', { name: /Patreon/ })).toHaveAttribute('href', patreon);
    await details.click();
    await expect(page).toHaveURL(stewardship);
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Institutional Stewardship');
    await expect(page).toHaveTitle('Institutional Stewardship · Steve Slevinski');
    await expectStewardshipLinks(main);
    for (const href of evidenceSources) await expect(main.locator(`a[href="${href}"]`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click();
    const contact = page.getByRole('contentinfo');
    await expect(contact.getByRole('heading', { name: 'Contact' })).toBeInViewport();
    await contact.getByRole('link', { name: 'Back to top' }).click();
    await expect(page.getByRole('banner')).toBeInViewport();
  });

  test(`Support offers institutional and individual routes without scripts at ${width}px`, async ({ page }) => {
    await openHome(page, width);
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Support' }).click();
    await expect(page).toHaveURL('/support/');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Support');
    await expect(page).toHaveTitle('Support · Steve Slevinski');
    await expect(main.getByRole('link', { name: /Patreon/ })).toHaveAttribute('href', patreon);
    await expectStewardshipLinks(main);
    await main.getByRole('link', { name: 'Institutional Stewardship' }).click();
    await expect(page).toHaveURL(stewardship);
    await main.getByRole('link', { name: 'Support', exact: true }).click();
    await expect(page).toHaveURL('/support/');
  });

  test(`About opens directly and from home without scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/my-story/');
    await page.reload();
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('About Steve Slevinski');
    await expect(main).toContainText('Valerie Sutton');
    await expect(main).toContainText('SignPuddle');
    await expect(main.getByRole('heading', { name: 'My history with SignWriting' })).toBeVisible();
    await expect(main).toContainText(/1998.*2004.*2012.*2017/s);
    const preview = await page.locator('meta[name=description]').getAttribute('content');
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', preview!);
    await expect(main.getByRole('paragraph').first()).toHaveText(preview!);

    const banner = page.getByRole('banner');
    await banner.getByRole('link', { name: 'Steve Slevinski' }).click();
    await expect(page).toHaveURL('/');
    await expect(main).not.toContainText(/my son|Baby Signs/);
    await banner.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL('/my-story/');
    await banner.getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL('/#contact');
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'slevinski@signwriting.org' })).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL('/my-story/');
    await banner.getByRole('link', { name: 'Search' }).click();
    await expect(page).toHaveURL('/search/');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Search');
  });

  test(`About links open readable pages with a way back at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/my-story/');
    const main = page.getByRole('main');
    const links = main.getByRole('link');
    await expect(links).not.toHaveCount(0);
    for (const link of await links.all()) {
      const destination = await link.evaluate((anchor: HTMLAnchorElement) => anchor.href);
      await link.click();
      await expect(page).toHaveURL(destination);
      await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), destination).toBeLessThanOrEqual(width);
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click();
      await expect(page).toHaveURL('/my-story/');
    }
  });

  test(`Tools opens every destination without scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/my-story/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    const tools = nav.getByRole('button', { name: 'Tools' });
    const destinations = [
      ['Alphabet Viewer', '/alphabet/', 'Alphabet Viewer'],
      ['Browse All Base Symbols', '/alphabet/reference/', 'Browse All Base Symbols'],
      ['Formal SignWriting Analyzer', '/analyzer/', 'Formal SignWriting Analyzer']
    ];
    await tools.click();
    await expect(nav.getByRole('link')).toHaveText([
      'About', 'Publications', 'Infrastructure', ...destinations.map(([name]) => name),
      'Technology and Software ↗', 'Support'
    ]);
    const technology = nav.getByRole('link', { name: 'Technology and Software', exact: true });
    await expect(technology).toBeInViewport({ ratio: 1 });
    await expect(technology).toHaveAttribute('href', 'https://www.sutton-signwriting.io/');
    await tools.click({ timeout: 1500 });
    await expect(technology).toBeHidden();
    await expect(nav.getByRole('link', { name: 'Alphabet Viewer' })).toBeHidden();
    for (const [index, [name, route, heading]] of destinations.entries()) {
      const link = nav.getByRole('link', { name, exact: true });
      if (width === 360) {
        await tools.tap();
        await expect(link).toBeInViewport({ ratio: 1 });
        await link.tap();
      } else {
        await nav.getByRole('link', { name: 'Infrastructure' }).press('Tab');
        await expect(tools).toBeFocused();
        await page.keyboard.press('Enter');
        for (let step = 0; step <= index; step++) await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await page.keyboard.press('Enter');
      }
      await expect(page).toHaveURL(route);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.getByRole('banner').getByRole('link', { name: 'Steve Slevinski' }).click();
    await expect(page).toHaveURL('/');
  });

  test(`tabbing beyond Tools keeps the next page links unobstructed at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/alphabet/');
    await page.getByRole('button', { name: 'Tools' }).press('Enter');
    await page.getByRole('banner').getByRole('link', { name: 'Contact' }).press('Tab');
    const alphabet = page.getByRole('navigation', { name: 'Alphabet' });
    const viewer = alphabet.getByRole('link', { name: 'Alphabet Viewer' });
    await expect(viewer).toBeFocused();
    await page.keyboard.press('Tab');
    const browse = alphabet.getByRole('link', { name: 'Browse All Base Symbols' });
    await expect(browse).toBeFocused();
    expect(await browse.evaluate(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    })).toBe(true);
  });

  test(`reading and navigation without scripts at ${width}px`, async ({ page }) => {
    await openHome(page, width);
    const previews = new Set();
    const titles = new Set();

    const destinations = ['About', 'Publications', 'Infrastructure', 'Support'];
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link')).toHaveText(destinations);
    for (const heading of [links.home.heading, ...destinations]) {
      if (heading !== links.home.heading) await nav.getByRole('link', { name: heading }).click();
      await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
      const title = await page.title();
      expect(title).toContain(heading);
      titles.add(title);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      const preview = await page.locator('meta[property="og:description"]').getAttribute('content');
      expect(preview).toBeTruthy();
      previews.add(preview);
      await expect(page.locator('main')).toContainText(preview!);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

      const footer = page.getByRole('contentinfo');
      for (const [name, href] of Object.entries({
        'slevinski@signwriting.org': 'mailto:slevinski@signwriting.org',
        GitHub: 'https://github.com/sutton-signwriting',
        'signwriting.org': 'https://signwriting.org/',
        SignPuddle: 'https://signbank.org/sp20/',
        'Sutton SignWriting Office': 'https://office.signwriting.org/',
        'sutton-signwriting.io': 'https://www.sutton-signwriting.io/',
        Patreon: patreon
      })) {
        const link = footer.getByRole('link', { name, exact: true });
        await expect(link).toHaveAttribute('href', href);
        await expect(link).toBeVisible();
      }

      const office = footer.getByRole('link', { name: 'Sutton SignWriting Office' });
      await expect(office).toHaveAccessibleDescription('Coordination, correspondence and partnerships');
      expect(await office.evaluate(el => el.scrollHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1)).toBe(true);

      if (heading === 'Publications') await expect(page.getByText(links.publications.record.doi)).toBeVisible();
    }

    expect(titles.size).toBe(destinations.length + 1);
    expect(previews.size).toBe(destinations.length + 1);
    await page.getByRole('link', { name: 'Steve Slevinski' }).click();
    await expect(page).toHaveURL('/');
  });
}
