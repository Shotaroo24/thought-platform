import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { LANGS } from './i18n.ts'

function slugsFor(lang: string): string[] {
  return fs
    .readdirSync(path.join(process.cwd(), 'content', lang))
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => file.replace(/\.mdx$/, ''))
    .sort()
}

// The header's language switch and the hreflang alternates link every article
// to the same slug in the other language, so an article published in only one
// language would send readers and crawlers to a 404.
test('every article exists in every language', () => {
  const [first, ...rest] = LANGS
  const expected = slugsFor(first)
  for (const lang of rest) {
    assert.deepEqual(slugsFor(lang), expected, `content/${lang} and content/${first} differ`)
  }
})
