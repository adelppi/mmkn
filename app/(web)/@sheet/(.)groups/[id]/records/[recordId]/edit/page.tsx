import { Suspense } from 'react'

import { RoutedSheet } from '@/app/_ui/sheet'
import { SheetSkeleton } from '@/app/_ui/skeleton'
import { unreachableNotice } from '@/src/adapter/web/presenter/notice'
import { saveRecordAction } from '@/app/(web)/groups/[id]/records/new/actions'
import { RecordFormContainer } from '@/app/(web)/groups/[id]/records/new/_containers/record-form/container'

/** 記録の編集を、記録の詳細の上に重ねる（`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。 */
export default async function EditRecordSheet({
  params,
}: PageProps<'/groups/[id]/records/[recordId]/edit'>) {
  const { id, recordId } = await params

  return (
    <RoutedSheet>
      <Suspense fallback={<SheetSkeleton />}>
        <RecordFormContainer
          groupId={id}
          recordId={recordId}
          action={saveRecordAction}
          unreachable={unreachableNotice()}
        />
      </Suspense>
    </RoutedSheet>
  )
}
