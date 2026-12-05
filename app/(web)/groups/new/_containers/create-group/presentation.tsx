'use client'

import { useActionState } from 'react'

import { Button } from '@/app/_ui/button'
import { Field } from '@/app/_ui/field'
import { Input } from '@/app/_ui/input'
import { Notice } from '@/app/_ui/notice'
import { Select } from '@/app/_ui/select'
import { Panel, PanelBody, PanelFooter, PanelHeader } from '@/app/_ui/sheet'
import type { FormProps } from '@/src/adapter/web/presenter/form'
import type { CreateGroupView } from '@/src/adapter/web/presenter/group'

/** グループ作成（設計 09）。一覧から開いたときはシートとして重なる（`app/_ui/sheet.tsx`）。 */
export function CreateGroupPresentation(
  props: FormProps<CreateGroupView> & { readonly groupsHref: string },
) {
  const [view, action, pending] = useActionState(props.action, props)

  return (
    <Panel>
      <PanelHeader title="グループを作成" closeHref={props.groupsHref} />

      <form action={action} className="contents">
        <PanelBody>
        <Field label="グループ名" htmlFor="name">
          <Input
            id="name"
            name="name"
            defaultValue={view.form.name}
            required={view.form.nameLimits.required}
            maxLength={view.form.nameLimits.maxLength}
            aria-invalid={view.kind === 'invalid'}
          />
        </Field>

        <Field label="既定通貨" htmlFor="defaultCurrency" hint="金額を入力するときの初期値です。">
          <Select id="defaultCurrency" name="defaultCurrency" defaultValue={view.form.defaultCurrency}>
            {view.form.currencies.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        {view.kind === 'invalid' ? <Notice tone="error">{view.message}</Notice> : null}
        </PanelBody>

        <PanelFooter>
          <Button type="submit" disabled={pending} className="h-11 font-normal">
            作成する
          </Button>
        </PanelFooter>
      </form>
    </Panel>
  )
}
