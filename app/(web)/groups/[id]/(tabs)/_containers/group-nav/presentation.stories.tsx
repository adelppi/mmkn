import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { toGroupHeaderView } from '@/src/adapter/web/presenter/group'
import { err, ok } from '@/src/domain/result'
import { groupOf, jiro, taro } from '@/src/usecase/fixture'
import { GroupNavPresentation } from './presentation'

/**
 * グループの下部ナビ（設計「下部ナビ」）。
 *
 * **どのタブを選んでいるかはここに出ない。** 選択はいまの場所から決まるため
 * （`app/_ui/tab-bar.tsx`）、props だけでは再現できない。
 */
const meta = {
  component: GroupNavPresentation,
} satisfies Meta<typeof GroupNavPresentation>

export default meta
type Story = StoryObj<typeof meta>

const group = groupOf(
  [
    { user: taro, memberId: 'm1' },
    { user: jiro, memberId: 'm2' },
  ],
  { name: '台湾旅行' },
)

const viewer = group.members[0]
if (viewer === undefined) throw new Error('前提の Member が無い')

export const 下部ナビ: Story = {
  args: toGroupHeaderView(ok({ group, viewer })),
}

/** 前提条件を満たさなかったときは出さない（伝えるのは上端）。 */
export const メンバーでない: Story = {
  args: toGroupHeaderView(err({ kind: 'notMember' })),
}
