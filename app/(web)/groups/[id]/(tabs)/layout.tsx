import { Suspense } from 'react'

import { Screen } from '@/app/_ui/notice'
import { Skeleton } from '@/app/_ui/skeleton'
import { OnlyAt } from '@/app/_ui/tab-bar'
import { GroupHeaderContainer } from './_containers/group-header/container'
import { GroupNavContainer } from './_containers/group-nav/container'
import { ViewerBalanceContainer } from './_containers/viewer-balance/container'

/**
 * 記録・収支・精算に共通の上端と下端（設計 03〜05。`docs/adr/0009-web-ui.md`「上端を共有する」）。
 *
 * **スクロールするのは中身だけ**で、あふれる場所を `children` の中に閉じ込めている。
 */
export default async function GroupTabsLayout({ children, params }: LayoutProps<'/groups/[id]'>) {
  const { id } = await params

  return (
    <Screen className="h-dvh overflow-hidden">
      <Suspense fallback={<HeaderSkeleton />}>
        <GroupHeaderContainer groupId={id}>
          {/* 「あなたの収支」は上端の下にあり、記録のタブだけに出る（設計 03・04・05）。 */}
          <OnlyAt segment={null}>
            <Suspense fallback={<ViewerBalanceSkeleton />}>
              <ViewerBalanceContainer groupId={id} />
            </Suspense>
          </OnlyAt>
        </GroupHeaderContainer>
      </Suspense>

      <div className="flex min-h-0 flex-1 flex-col">{children}</div>

      <Suspense fallback={<NavSkeleton />}>
        <GroupNavContainer groupId={id} />
      </Suspense>
    </Screen>
  )
}

/** 上端の読み込み中（設計「読み込み中」）。 */
function HeaderSkeleton() {
  return (
    <>
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-5">
        <Skeleton className="w-22" />
        <Skeleton className="size-4" />
      </div>
      <ViewerBalanceSkeleton />
    </>
  )
}

function ViewerBalanceSkeleton() {
  return (
    <div className="mx-4 mt-4 flex shrink-0 flex-col gap-3 rounded-lg bg-muted p-4">
      <Skeleton className="w-16 bg-border" />
      <Skeleton className="h-5 w-36 bg-border" />
    </div>
  )
}

/** 下端の読み込み中。**形だけを先に出し、中身が出ても高さが変わらない。** */
function NavSkeleton() {
  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-border pt-1.5 pr-3 pb-6 pl-1">
      <div className="flex h-13 flex-1 items-center justify-around">
        <Skeleton className="w-10" />
        <Skeleton className="w-10" />
        <Skeleton className="w-10" />
      </div>
      <div className="size-13 shrink-0 animate-pulse rounded-xl bg-muted" />
    </div>
  )
}
