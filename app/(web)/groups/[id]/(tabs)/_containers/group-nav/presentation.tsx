import { ArrowLeftRightIcon, ListIcon, PlusIcon, ScaleIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { TabBar, TabBarAction } from '@/app/_ui/tab-bar'
import type { GroupHeaderView, GroupTab } from '@/src/adapter/web/presenter/group'

/**
 * 記録・収支・精算のタブごとの印と、選んでいるときに出ている区間（`app/_ui/tab-bar.tsx`）。
 *
 * 区間は `src/adapter/web/presenter/route.ts` の組み立てに対応する。記録はグループのトップそのもの。
 */
const TABS: Record<GroupTab, { readonly icon: ReactNode; readonly segment: string | null }> = {
  records: { icon: <ListIcon />, segment: null },
  balances: { icon: <ScaleIcon />, segment: 'balances' },
  settlement: { icon: <ArrowLeftRightIcon />, segment: 'settlement' },
}

/**
 * グループの下部ナビ（設計「下部ナビ」）。**「支払いを記録する」は 3 つのタブすべてで右端にある。**
 *
 * 前提条件を満たさなかったときは何も出さない。伝えるのは上端である。
 */
export function GroupNavPresentation(props: GroupHeaderView) {
  if (props.kind !== 'ok') return null

  return (
    <TabBar
      tabs={props.tabs.map((tab) => ({ ...tab, ...TABS[tab.tab] }))}
      action={
        <TabBarAction href={props.newRecordHref} aria-label="支払いを記録する">
          <PlusIcon />
        </TabBarAction>
      }
    />
  )
}
