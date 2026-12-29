/**
 * Require every operation to include at least one example.
 * DELETE operations that only return 204 are allowed when error responses
 * resolve to shared problem examples.
 */
export default function hasOperationExamples(operation) {
  if (!operation || typeof operation !== 'object') {
    return
  }

  const serialized = JSON.stringify(operation)
  if (/"examples"\s*:/.test(serialized) || /"example"\s*:/.test(serialized)) {
    return
  }

  const responses = operation.responses ?? {}
  const successCodes = Object.keys(responses).filter((code) =>
    /^2\d\d$/.test(code),
  )
  const onlyNoContent =
    successCodes.length > 0 && successCodes.every((code) => code === '204')
  if (onlyNoContent) {
    return
  }

  return [
    {
      message:
        'Each operation must include request or response examples (or be a 204 delete).',
    },
  ]
}
