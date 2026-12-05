import { readGroup } from '@/app/_lib/read'
import { toGroupHeaderView } from '@/src/adapter/web/presenter/group'
import { GroupNavPresentation } from './presentation'

/**
 * グループの下部ナビ（設計「下部ナビ」）。**上端と同じ取得から引く**（`app/_lib/read.ts` が束ねる）。
 *
 * 上端と分けて置くのは、間に記録・収支・清算案の中身が挟まるためである。中身を上端に渡すと、
 * 上端の取得が済むまで中身の取得が始まらない。
 */
export async function GroupNavContainer({ groupId }: { readonly groupId: string }) {
  return <GroupNavPresentation {...toGroupHeaderView(await readGroup(groupId))} />
}
