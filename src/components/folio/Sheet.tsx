'use client'

import { useLayoutEffect, useRef, type ReactNode, type KeyboardEventHandler } from 'react'

export function Sheet({title,close,children,variant='',onKeyDown}: {
  title:string; close:()=>void; children:ReactNode; variant?:string; onKeyDown?: KeyboardEventHandler<HTMLDialogElement>
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const sheet = ref.current!
    sheet.showModal()
    return () => sheet.close()
  }, [])
  return (
    <dialog ref={ref} onKeyDown={onKeyDown} aria-label={title} className={'folioSheet '+variant}
      onCancel={event => {event.preventDefault(); close()}}
      onClick={event => {if (event.target === event.currentTarget) close()}}>
      <div className="sheetInside">
        <div className="sheetBar">
          <h2>{title}</h2>
          <button type="button" onClick={close} className="sheetClose" aria-label="Закрыть окно">Закрыть</button>
        </div>
        <div className="sheetBody" tabIndex={0} role="region" aria-label="Текст документа">{children}</div>
      </div>
    </dialog>
  )
}
