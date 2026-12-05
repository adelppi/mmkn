import { RoutedSheet } from '@/app/_ui/sheet'
import { createGroupAction } from '@/app/(web)/groups/new/actions'
import { CreateGroupContainer } from '@/app/(web)/groups/new/_containers/create-group/container'

/** グループ作成を、グループ一覧の上に重ねる（`docs/adr/0009-web-ui.md`「ボトムシートと URL」）。 */
export default function NewGroupSheet() {
  return (
    <RoutedSheet>
      <CreateGroupContainer action={createGroupAction} />
    </RoutedSheet>
  )
}
