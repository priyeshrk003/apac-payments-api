import { ApiReferenceReact } from '@scalar/api-reference-react'
import '@scalar/api-reference-react/style.css'

export function Reference() {
  const specUrl = `${import.meta.env.BASE_URL}openapi.yaml`

  return (
    <div className="reference-frame">
      <ApiReferenceReact
        configuration={{
          url: specUrl,
          hideClientButton: false,
        }}
      />
    </div>
  )
}
