import type { ReactNode } from 'react'
import { searchPattern } from './text'

export function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return text
  // Splitting on a capture group puts the matches at the odd indexes.
  return text
    .split(searchPattern(query, 'gi'))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))
}

// WhatsApp markup, left as typed in exports: links, ```mono```, *bold*, _italic_, ~strike~.
const TOKEN =
  /(https?:\/\/[^\s]+)|```([\s\S]+?)```|(?<!\w)\*(\S|\S[^\n]*?\S)\*(?!\w)|(?<!\w)_(\S|\S[^\n]*?\S)_(?!\w)|(?<!\w)~(\S|\S[^\n]*?\S)~(?!\w)/g

export default function RichText({ text, query }: { text: string; query: string }) {
  const nodes: ReactNode[] = []
  let end = 0
  for (const match of text.matchAll(TOKEN)) {
    const [whole, link, mono, bold, italic, strike] = match
    const key = match.index
    if (key > end) nodes.push(<Highlight key={`t${end}`} text={text.slice(end, key)} query={query} />)
    if (link) {
      nodes.push(
        <a key={key} href={link} target="_blank" rel="noreferrer">
          <Highlight text={link} query={query} />
        </a>,
      )
    } else if (mono) {
      nodes.push(<code key={key}><Highlight text={mono} query={query} /></code>)
    } else if (bold) {
      nodes.push(<strong key={key}><RichText text={bold} query={query} /></strong>)
    } else if (italic) {
      nodes.push(<em key={key}><RichText text={italic} query={query} /></em>)
    } else {
      nodes.push(<s key={key}><RichText text={strike} query={query} /></s>)
    }
    end = key + whole.length
  }
  if (end < text.length) nodes.push(<Highlight key={`t${end}`} text={text.slice(end)} query={query} />)
  return nodes
}
