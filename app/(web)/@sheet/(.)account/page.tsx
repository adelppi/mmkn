import { Suspense } from 'react'

import { RoutedSheet } from '@/app/_ui/sheet'
import { SheetSkeleton } from '@/app/_ui/skeleton'
import { logOutAction } from '@/app/(web)/account/actions'
import { AccountContainer } from '@/app/(web)/account/_containers/account/container'

/** アカウントを、グループ一覧の上に重ねる（`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。 */
export default function AccountSheet() {
  return (
    <RoutedSheet>
      <Suspense fallback={<SheetSkeleton />}>
        <AccountContainer logOutAction={logOutAction} />
      </Suspense>
    </RoutedSheet>
  )
}
