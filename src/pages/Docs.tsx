import { marked } from 'marked'
import { useMemo } from 'react'
import prd from '../../docs/PRD.md?raw'
import roadmap from '../../docs/ROADMAP.md?raw'
import versioning from '../../docs/VERSIONING.md?raw'
import webhooks from '../../docs/WEBHOOKS.md?raw'
import lifecycle from '../../docs/API_LIFECYCLE.md?raw'
import changelog from '../../CHANGELOG.md?raw'

const DOCS = [
  { slug: 'prd', title: 'PRD', body: prd, github: 'docs/PRD.md' },
  { slug: 'roadmap', title: 'Roadmap', body: roadmap, github: 'docs/ROADMAP.md' },
  { slug: 'versioning', title: 'Versioning', body: versioning, github: 'docs/VERSIONING.md' },
  { slug: 'webhooks', title: 'Webhooks', body: webhooks, github: 'docs/WEBHOOKS.md' },
  { slug: 'lifecycle', title: 'API lifecycle', body: lifecycle, github: 'docs/API_LIFECYCLE.md' },
  { slug: 'changelog', title: 'Changelog', body: changelog, github: 'CHANGELOG.md' },
] as const

const GITHUB = 'https://github.com/priyeshrk003/apac-payments-api/blob/main'

export function Docs({ slug }: { slug: string }) {
  const current = DOCS.find((item) => item.slug === slug) ?? DOCS[0]
  const html = useMemo(() => marked.parse(current.body, { async: false }), [current.body])

  return (
    <div className="page docs-layout">
      <nav className="docs-nav" aria-label="Product docs">
        {DOCS.map((item) => (
          <a
            key={item.slug}
            href={`#/docs/${item.slug}`}
            className={item.slug === current.slug ? 'active' : undefined}
          >
            {item.title}
          </a>
        ))}
      </nav>
      <article className="docs-body">
        <p className="muted">
          Also on GitHub:{' '}
          <a href={`${GITHUB}/${current.github}`} target="_blank" rel="noreferrer">
            {current.github}
          </a>
        </p>
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </div>
  )
}
