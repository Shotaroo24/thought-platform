import type { Lang } from '@/lib/i18n'
import { SOCIAL_LINKS } from '@/lib/site'

const COPY = {
  prompt: {
    en: 'Let’s stay in touch',
    ar: 'خلنا نبقى على تواصل',
  },
  action: {
    en: 'Connect with me on LinkedIn',
    ar: 'تواصل معي على لينكدإن',
  },
} satisfies Record<string, Record<Lang, string>>

function LinkedInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

// Placed inside an article body (MDX: <LinkedInCTA />) right after the text
// that invites readers to connect, so the link sits where the invitation is.
// `not-prose` keeps the article's link styling off the card.
export function LinkedInCTA({ lang }: { lang: Lang }) {
  return (
    <a
      href={SOCIAL_LINKS.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      className="profile-cta not-prose"
    >
      <span className="profile-cta-icon">
        <LinkedInIcon />
      </span>
      <span className="profile-cta-text">
        <span className="profile-cta-prompt">{COPY.prompt[lang]}</span>
        <span className="profile-cta-action">
          {COPY.action[lang]}
          {/* No-break space keeps the arrow glued to the last word on narrow screens. */}
          {' '}
          <span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
        </span>
      </span>
    </a>
  )
}
