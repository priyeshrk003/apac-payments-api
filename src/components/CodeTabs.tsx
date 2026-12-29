import { useState } from 'react'
import type { SampleLang, SampleSet } from '../lib/samples'

const LABELS: { id: SampleLang; label: string }[] = [
  { id: 'curl', label: 'curl' },
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
]

export function CodeTabs({ samples }: { samples: SampleSet }) {
  const [lang, setLang] = useState<SampleLang>('curl')

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Sample language">
        {LABELS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`tab${lang === item.id ? ' active' : ''}`}
            onClick={() => setLang(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <pre className="code">{samples[lang]}</pre>
    </div>
  )
}
