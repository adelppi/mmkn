import { expect, test, type Browser, type Page } from '@playwright/test'

/**
 * Web の一巡（`docs/adr/0010-testing.md`「E2E の範囲」）。
 *
 * ```
 * グループ作成 → 参加 → 支払いの記録 → 清算案の表示 → 清算案からの送金記録
 * ```
 *
 * **確かめるのは、画面と画面のつながりが実際に成立することである。** 計算そのものは単体テストが持つ。
 * **ここで細かい文言や金額の書式を固定しない。**
 *
 * **外部サービスの認可画面はまたがない**（同上）。ログインの往復は偽の認証が受け持つ
 * （`src/infra/auth/stub.ts`）。
 */

/** その人としてログインできる状態で、ブラウザを開く。**まだログインしていない。** */
const open = async (browser: Browser, origin: string, identifier: string) => {
  const context = await browser.newContext()

  // **誰としてログインするかを先に置く。** 本物では認可画面で選ぶところにあたる。
  await context.addCookies([{ name: 'mmkn-e2e-login-as', value: identifier, url: origin }])

  return { context, page: await context.newPage() }
}

/** ログイン画面から、認可画面をまたいで戻ってくる。 */
const passAuthorization = async (page: Page) => {
  await page.getByRole('button', { name: 'Discord で続ける' }).click()

  // **ここだけ、偽の認証と本物とで往復の形が違う。** 本物は外部の認可画面へブラウザごと出て、
  // そこから戻ってくる。偽の認証は同じ origin の中に留まるため、**戻りの 1 回分をここで開く。**
  // アプリが決めた戻り先をそのまま使う（行き先を E2E 側で組み立てない）。
  await expect(page).toHaveURL(/\/auth\/callback\?code=/)
  await page.goto(page.url())
}

/** 名前を決めて、アカウントを作る。 */
const createAccount = async (page: Page, name: string) => {
  // User がまだいないため、名前を決める画面に着く（`docs/domain/group.md`「ログインする」）。
  await expect(page).toHaveURL(/\/signup(\?|$)/)
  await page.getByLabel('名前', { exact: true }).fill(name)
  await page.getByRole('button', { name: 'はじめる' }).click()
}

/** その人としてログインし、アカウントを作る。**アプリは空の DB から始まる。** */
const signUp = async (browser: Browser, origin: string, identifier: string, name: string) => {
  const { context, page } = await open(browser, origin, identifier)

  await page.goto('/login')
  await passAuthorization(page)
  await createAccount(page, name)

  // ログイン済みの画面（グループ一覧）に着く。
  await expect(page.getByRole('link', { name: 'グループを作成' })).toBeVisible()

  return { context, page }
}

/** グループの中の画面へ移る。 */
const goTo = async (page: Page, groupUrl: string, path = '') => {
  await page.goto(`${groupUrl}${path}`)
}

/**
 * サーバーへの往復を数える（`docs/adr/0009-web-ui.md`「直前に見たものを取り直さない」）。
 *
 * **中身を運ぶ往復には、先読みの印が付かない。** 形だけを取りにいく往復には付く。そのため
 * **先読みかどうかは印では分からず、いつ起きたかで見る**（`docs/adr/0008-layer-internals.md`
 * 「画面の先読みは素通ししない。見分けられないためである」）。
 *
 * - まだそこへ移っていないうちに起きた中身の往復 … **先読み**
 * - 押したあとに起きた往復 … **押してから待つ往復。これが起きてはいけない**
 */
const roundTrips = (page: Page) => {
  const seen: { readonly path: string; readonly shell: boolean }[] = []

  page.on('request', (request) => {
    const url = new URL(request.url())
    if (!url.searchParams.has('_rsc')) return

    seen.push({
      path: url.pathname,
      shell: request.headers()['next-router-prefetch'] !== undefined,
    })
  })

  return {
    content: (path: string) => seen.filter((r) => !r.shell && r.path === path).length,
    forget: () => seen.splice(0),
  }
}

test('Web の一巡（グループ作成 → 参加 → 支払い → 清算案 → 送金の記録）', async ({
  browser,
  baseURL,
}) => {
  const origin = baseURL ?? ''

  const taro = await signUp(browser, origin, 'e2e-taro', 'たろう')
  const jiro = await signUp(browser, origin, 'e2e-jiro', 'じろう')

  // **数え始めるのは、画面に着く前である。** 先読みは着いた直後に始まるため、着いてから
  // 数え始めると数え漏らす。
  const traffic = roundTrips(taro.page)

  // ── グループを作成する（`docs/features.md` #1）──────────────────────────────
  await taro.page.goto('/groups/new')
  await taro.page.getByLabel('グループ名').fill('E2E 旅行')
  await taro.page.getByRole('button', { name: '作成する' }).click()

  // `/groups/new` と区別する（作成の前後で形が似ているため）。
  await expect(taro.page).toHaveURL(/\/groups\/(?!new$)[^/]+$/)
  const groupUrl = taro.page.url()

  // ── 参加コードを渡す（`docs/domain/group.md`「Group の属性」：共有リンクとしてだけ出る）──
  await goTo(taro.page, groupUrl, '/settings')
  const inviteUrl = await taro.page.getByText(/\/j\//).innerText()
  const invitePath = new URL(inviteUrl.trim()).pathname

  // ── グループに参加する（`docs/features.md` #2）───────────────────────────────
  await jiro.page.goto(invitePath)
  await expect(jiro.page.getByText('E2E 旅行')).toBeVisible()
  await jiro.page.getByRole('button', { name: '参加する' }).click()

  await expect(jiro.page).toHaveURL(/\/groups\/[^/]+$/)

  // ── 支払いを記録する（`docs/features.md` #5）─────────────────────────────────
  await goTo(taro.page, groupUrl)
  await taro.page.getByRole('link', { name: '支払いを記録する' }).click()

  // **画面の中から開くと、記録一覧の上にシートとして重なる**（`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。
  await expect(taro.page.getByRole('dialog', { name: '支払いを記録' })).toBeVisible()

  await taro.page.getByLabel('金額').fill('1000')
  await taro.page.locator('#payer').getByText('たろう').click()
  await taro.page.locator('#bearers').getByText('たろう').click()
  await taro.page.locator('#bearers').getByText('じろう').click()
  await taro.page.getByLabel('内容（任意）').fill('宿代')
  await taro.page.getByRole('button', { name: '記録する' }).click()

  // **済んだことが伝わる**（設計「トースト」）。押しっぱなしにも、何も起きないようにも見えない。
  await expect(taro.page.getByRole('status').filter({ hasText: '支払いを記録しました' })).toBeVisible()
  await expect(taro.page.getByRole('dialog')).toHaveCount(0)
  await expect(taro.page.getByText('宿代')).toBeVisible()

  // ── タブを切り替える（設計 03〜05）────────────────────────────────────────────
  // **上端と下端（タブ）は 3 つで共有される**（`docs/adr/0009-web-ui.md`「上端を共有する」）。
  // 切り替えても同じグループ名がそこに在り続け、選択だけが移る。
  const tab = (name: string) => taro.page.getByRole('link', { name, exact: true })
  const records = new URL(groupUrl).pathname

  // **見ている間に、他の 2 つが中身まで先に取られる**（同「直前に見たものを取り直さない」）。
  // まだそこへ移っていないため、ここで起きる中身の往復はすべて先読みである。
  await expect.poll(() => traffic.content(`${records}/balances`)).toBeGreaterThan(0)
  await expect.poll(() => traffic.content(`${records}/settlement`)).toBeGreaterThan(0)

  await tab('収支').click()
  await expect(taro.page).toHaveURL(/\/balances$/)
  await expect(tab('収支')).toHaveAttribute('aria-current', 'page')
  await expect(taro.page.getByRole('link', { name: 'E2E 旅行' })).toBeVisible()
  await expect(taro.page.getByText('じろう')).toBeVisible()

  await tab('精算').click()
  await expect(taro.page).toHaveURL(/\/settlement$/)
  await expect(tab('精算')).toHaveAttribute('aria-current', 'page')

  // **一度見たタブへ戻っても待たない。** 直前に見たものが手元に残っている。
  traffic.forget()

  await tab('収支').click()
  await expect(taro.page).toHaveURL(/\/balances$/)
  await expect(tab('収支')).toHaveAttribute('aria-current', 'page')
  await expect(taro.page.getByText('じろう')).toBeVisible()

  expect(traffic.content(`${records}/balances`)).toBe(0)

  await tab('記録').click()
  await expect(taro.page).toHaveURL(/\/groups\/[^/]+$/)
  await expect(tab('記録')).toHaveAttribute('aria-current', 'page')
  await expect(taro.page.getByRole('link', { name: 'E2E 旅行' })).toBeVisible()
  await expect(taro.page.getByText('宿代')).toBeVisible()

  // ── 清算案を見る（`docs/features.md` #9）────────────────────────────────────
  // たろうが 1000 を払い、2 人で負担した。**じろう → たろう の 1 件になる。**
  await goTo(jiro.page, groupUrl, '/settlement')
  const row = jiro.page.getByRole('listitem').filter({ hasText: 'じろう → たろう' })
  await expect(row).toBeVisible()

  // ── 清算案から送金を記録する（`docs/features.md` #10）────────────────────────
  // **金額は入力しない。** 登録の時点で導出し直される（`docs/domain/settlement.md`）。
  await row.getByRole('button', { name: '送金した' }).click()

  // **記録できたことは知らせで伝わる**（設計「トースト」）。額は登録の時点で導出し直したもの。
  await expect(
    jiro.page.getByRole('status').filter({ hasText: 'の送金を記録しました' }),
  ).toBeVisible()

  // 記録された結果、送るお金が無くなる。
  await expect(jiro.page.getByText('送る必要のあるお金はありません')).toBeVisible()

  // **記録として残る。** 清算案は保存されず、残るのは登録された送金だけである
  // （`docs/domain/settlement.md`）。
  await goTo(jiro.page, groupUrl)
  await expect(jiro.page.getByText('じろう → たろう')).toBeVisible()

  // ── 記録を削除する（`docs/features.md` #7）──────────────────────────────────
  // **取り消しの導線を持たない**（`docs/domain/record.md`「削除」：削除履歴を残さない）。
  await taro.page.getByText('宿代').click()
  await taro.page.getByRole('button', { name: '削除する' }).first().click()
  await taro.page.getByRole('dialog').getByRole('button', { name: '削除する' }).click()

  const removed = taro.page.getByRole('status').filter({ hasText: '記録を削除しました' })
  await expect(removed).toBeVisible()
  await expect(removed.getByRole('button')).toHaveCount(0)
  await expect(removed.getByRole('link')).toHaveCount(0)

  await expect(taro.page.getByText('宿代')).toHaveCount(0)

  await taro.context.close()
  await jiro.context.close()
})

test('招待リンクからログインすると、その招待に戻る', async ({ browser, baseURL }) => {
  const origin = baseURL ?? ''

  const taro = await signUp(browser, origin, 'e2e-invite-taro', 'たろう')
  await taro.page.goto('/groups/new')
  await taro.page.getByLabel('グループ名').fill('E2E 招待')
  await taro.page.getByRole('button', { name: '作成する' }).click()
  await expect(taro.page).toHaveURL(/\/groups\/(?!new$)[^/]+$/)

  await goTo(taro.page, taro.page.url(), '/settings')
  const inviteUrl = await taro.page.getByText(/\/j\//).innerText()
  const invitePath = new URL(inviteUrl.trim()).pathname

  // ── アカウントを作る人 ─────────────────────────────────────────────────────
  const jiro = await open(browser, origin, 'e2e-invite-jiro')
  await jiro.page.goto(invitePath)
  await jiro.page.getByRole('link', { name: 'ログインする' }).click()
  await passAuthorization(jiro.page)
  await createAccount(jiro.page, 'じろう')

  await expect(jiro.page).toHaveURL(new RegExp(`${invitePath}$`))
  await expect(jiro.page.getByText('E2E 招待')).toBeVisible()

  // ── 既にアカウントを持つ人 ─────────────────────────────────────────────────
  const again = await open(browser, origin, 'e2e-invite-jiro')
  await again.page.goto(invitePath)
  await again.page.getByRole('link', { name: 'ログインする' }).click()

  // 認可画面で失敗しても、理由が出て、招待は失われない。
  await again.page.getByRole('button', { name: 'Discord で続ける' }).click()
  await expect(again.page).toHaveURL(/\/auth\/callback\?code=/)
  await again.page.goto('/auth/callback?error=access_denied')
  await expect(again.page.getByText('許可が得られなかった')).toBeVisible()

  await passAuthorization(again.page)
  await expect(again.page).toHaveURL(new RegExp(`${invitePath}$`))
  await expect(again.page.getByText('E2E 招待')).toBeVisible()

  // ── 招待からでないログインは、前の招待に引きずられない ─────────────────────
  await again.page.goto('/login')
  await passAuthorization(again.page)
  await expect(again.page.getByRole('link', { name: 'グループを作成' })).toBeVisible()

  await taro.context.close()
  await jiro.context.close()
  await again.context.close()
})
