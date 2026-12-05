import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Sheet, SheetContent } from '@/app/_ui/sheet'
import { toAccountView } from '@/src/adapter/web/presenter/account'
import { err, ok } from '@/src/domain/result'
import { taro } from '@/src/usecase/fixture'
import { AccountPresentation } from './presentation'

/** アカウント（設計 12）。 */
const meta = {
  component: AccountPresentation,
  args: { logOutAction: () => {} },
} satisfies Meta<typeof AccountPresentation>

export default meta
type Story = StoryObj<typeof meta>

export const ログイン済み: Story = { args: toAccountView(ok(taro)) }

export const 未ログイン: Story = { args: toAccountView(err({ kind: 'notAuthenticated' })) }

/**
 * 画面の中から開いたときの出方（`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。
 * 中身は同じで、外枠だけがシートになる。
 */
const inSheet: Story['decorators'] = [
  (Story) => (
    <Sheet open>
      <SheetContent aria-describedby={undefined}>
        <Story />
      </SheetContent>
    </Sheet>
  ),
]

export const シートでログイン済み: Story = { args: ログイン済み.args, decorators: inSheet }
