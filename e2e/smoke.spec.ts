import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type TestInfo } from '@playwright/test'
import { A11Y_EXCEPTIONS } from './a11y-exceptions'
import { loadRoutes, UNKNOWN_PATH } from './routes'

// Same key as the ThemeProvider of src/main.tsx and the script of index.html.
const THEME_KEY = 'vite-ui-theme'
const ROUTES = loadRoutes()
// The only page that is *supposed* to show the 404 content.
const EXPECTED_404 = ['/error/404', UNKNOWN_PATH]

const isDark = (testInfo: TestInfo) =>
  testInfo.project.use.colorScheme === 'dark'

/** Collects console errors and uncaught exceptions of the page. */
function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  return errors
}

async function open(page: Page, path: string) {
  const response = await page.goto(path)
  expect(response?.status(), `HTTP status of ${path}`).toBeLessThan(400)
  await expect(page.locator('#root')).not.toBeEmpty()
  await expect(page.getByText('Loading...')).toHaveCount(0)
}

/**
 * Waits until entrance animations are over: axe reads computed colours, and a
 * text caught mid-fade has a transient, meaningless contrast.
 */
async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  // Infinite animations never finish: only wait for the finite ones.
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished)
    )
  )
  await page.waitForTimeout(1500)
}

test('derives a plausible list of routes from the code', () => {
  expect(ROUTES.length).toBeGreaterThan(20)
  for (const expected of [
    '/',
    '/kit/dashboard',
    '/kit/ecommerce/product/1',
    '/auth/login',
  ]) {
    expect(ROUTES).toContain(expected)
  }
})

for (const route of [...ROUTES, UNKNOWN_PATH]) {
  test.describe(route, () => {
    test('renders without console error and with the right theme', async ({
      page,
    }, testInfo) => {
      const errors = watchErrors(page)
      await open(page, route)
      // A redirect (e.g. unknown layout id) would hide a broken link.
      expect(new URL(page.url()).pathname).toBe(route)

      const notFound = page.getByRole('heading', { name: 'Page not found' })
      await expect(notFound).toHaveCount(EXPECTED_404.includes(route) ? 1 : 0)

      const html = page.locator('html')
      await (isDark(testInfo)
        ? expect(html).toHaveClass(/\bdark\b/)
        : expect(html).toHaveClass(/\blight\b/))
      expect(errors).toEqual([])
    })

    test('has no serious or critical accessibility violation', async ({
      page,
    }, testInfo) => {
      const scheme = isDark(testInfo) ? 'dark' : 'light'
      await open(page, route)
      // Let entrance animations settle: axe reads computed colours.
      await settle(page)

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()

      const unexplained: string[] = []
      for (const v of violations) {
        if (v.impact !== 'serious' && v.impact !== 'critical') continue
        for (const node of v.nodes) {
          const selector = node.target.join(' ')
          const exception = A11Y_EXCEPTIONS.find(
            (e) =>
              e.rule === v.id &&
              e.route === route &&
              e.schemes.includes(scheme) &&
              selector.includes(e.selector)
          )
          if (!exception)
            unexplained.push(
              `${v.id} (${v.impact}) ${selector}\n    ${node.failureSummary?.replaceAll('\n', ' ')}`
            )
        }
      }
      expect(unexplained).toEqual([])
    })
  })
}

// An exception that matches nothing any more must be deleted.
test('every accessibility exception still applies', async ({
  page,
}, testInfo) => {
  // One page visit and one settle per exception.
  test.setTimeout(120_000)
  const scheme = isDark(testInfo) ? 'dark' : 'light'
  const stale: string[] = []
  for (const e of A11Y_EXCEPTIONS.filter((x) => x.schemes.includes(scheme))) {
    await open(page, e.route)
    await settle(page)
    const { violations } = await new AxeBuilder({ page }).analyze()
    const hit = violations.some(
      (v) =>
        v.id === e.rule &&
        v.nodes.some((n) => n.target.join(' ').includes(e.selector))
    )
    if (!hit) stale.push(`${e.rule} @ ${e.route} ${e.selector} (${scheme})`)
  }
  expect(stale).toEqual([])
})

test.describe('dashboard chart', () => {
  for (const route of ['/kit/dashboard', '/kit/dashboard/analytics']) {
    test(`${route}: bars have a computed, non-black fill`, async ({ page }) => {
      await open(page, route)
      const bars = page.locator(
        '.recharts-bar-rectangle path, .recharts-bar-rectangle rect'
      )
      await expect(bars.first()).toBeVisible()
      // Recharts re-renders the bars while it animates: a first read can hit
      // detached nodes whose computed fill is "". Poll until every bar still
      // attached to a .recharts-bar has a positive, non-black colour; the last
      // reason is shown if it never does.
      await expect
        .poll(
          () =>
            bars.evaluateAll((els) => {
              const fills = els
                .filter((el) => el.isConnected && el.closest('.recharts-bar'))
                .map((el) => getComputedStyle(el).fill)
              // Computed colours come back as rgb()/oklch()/color()/lab(): an
              // invalid (dropped) value resolves to black, or to "" if detached.
              const isColour = (f: string) =>
                /^(rgba?|oklch|oklab|lab|lch|hsla?|color)\(/.test(f)
              const isBlack = (f: string) =>
                /^rgba?\(0,\s*0,\s*0(,\s*1)?\)$/.test(f) ||
                /^color\(srgb 0 0 0\)$/.test(f)
              const bad = fills.filter((f) => !isColour(f) || isBlack(f))
              return fills.length > 0 && bad.length === 0
                ? 'ok'
                : `${fills.length} bars, bad fills: ${JSON.stringify([...new Set(bad)])}`
            }),
          { message: 'computed fill of the bars', timeout: 10_000 }
        )
        .toBe('ok')
    })
  }
})

test.describe('account menu', () => {
  const layouts = [
    { name: 'sidebar layout', route: '/kit/dashboard' },
    { name: 'topbar layout', route: '/kit/ecommerce' },
  ]
  for (const { name, route } of layouts) {
    test(`${name}: reachable with Tab and opened with Enter`, async ({
      page,
    }) => {
      await open(page, route)
      const trigger = page.getByRole('button', {
        name: 'Open account menu for JD',
      })
      await expect(trigger).toBeVisible()

      let reached = false
      for (let i = 0; i < 60 && !reached; i++) {
        await page.keyboard.press('Tab')
        reached = await trigger.evaluate((el) => el === document.activeElement)
      }
      expect(reached, 'the trigger receives focus by Tab').toBe(true)

      await page.keyboard.press('Enter')
      await expect(page.getByRole('menu')).toBeVisible()
      await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible()
    })
  }
})

// Anti-flash: with the application scripts blocked, the stored theme must
// already be on <html> thanks to the inline script of index.html.
for (const stored of ['dark', 'light', 'system'] as const) {
  test(`anti-flash: stored theme "${stored}" is applied before the app JavaScript`, async ({
    page,
  }, testInfo) => {
    await page.addInitScript(
      ([key, value]) => localStorage.setItem(key, value),
      [THEME_KEY, stored]
    )
    await page.route('**/*.js', (route) => route.abort())
    await page.goto('/')

    const expectDark =
      stored === 'dark' || (stored === 'system' && isDark(testInfo))
    const html = page.locator('html')
    await (expectDark
      ? expect(html).toHaveClass(/\bdark\b/)
      : expect(html).not.toHaveClass(/\bdark\b/))
    await expect(html).toHaveCSS('color-scheme', expectDark ? 'dark' : 'light')
  })
}

// With JavaScript on, the stored theme must survive hydration: if the key of
// index.html and the storageKey of the ThemeProvider diverge, the provider
// falls back to "system". Only discriminant in a light system scheme.
test('anti-flash: the key of index.html is the one of the ThemeProvider', async ({
  page,
}, testInfo) => {
  test.skip(isDark(testInfo), 'only discriminant with a light system scheme')
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_KEY, 'dark']
  )
  await open(page, '/')
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
})
