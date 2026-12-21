/**
 * Call before a change that moves messages, and call the result after it, to keep what is
 * being read where it is. Browsers do this themselves, except Safari. At the end of the chat
 * (`data-latest`) it stays at the end.
 */
export function holdPlace(box: HTMLElement) {
  const fromBottom = box.scrollHeight - box.scrollTop - box.clientHeight
  if (box.dataset.latest && fromBottom < 80) return () => void (box.scrollTop = box.scrollHeight)

  const middle = box.getBoundingClientRect().top + box.clientHeight / 2
  const anchor = [...box.querySelectorAll('[id^="m-"]')].find(
    (row) => row.getBoundingClientRect().bottom > middle,
  )
  const before = anchor?.getBoundingClientRect().top
  return () => {
    if (anchor && before !== undefined) box.scrollTop += anchor.getBoundingClientRect().top - before
  }
}
