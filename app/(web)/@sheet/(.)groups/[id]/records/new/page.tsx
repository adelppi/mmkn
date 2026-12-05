import { Suspense } from 'react'

import { RoutedSheet } from '@/app/_ui/sheet'
import { SheetSkeleton } from '@/app/_ui/skeleton'
import { unreachableNotice } from '@/src/adapter/web/presenter/notice'
import { saveRecordAction } from '@/app/(web)/groups/[id]/records/new/actions'
import { RecordFormContainer } from '@/app/(web)/groups/[id]/records/new/_containers/record-form/container'

/** 記録の登録を、いまの画面の上に重ねる（`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。 */
export default async function NewRecordSheet({ params }: PageProps<'/groups/[id]/records/new'>) {
  const { id } = await params

  return (
    <RoutedSheet>
      <Suspense fallback={<SheetSkeleton />}>
        <RecordFormContainer
          groupId={id}
          action={saveRecordAction}
          unreachable={unreachableNotice()}
        />
      </Suspense>
    </RoutedSheet>
  )
}
