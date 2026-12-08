// Generates an Axios client directly from the OpenAPI contract. No endpoint bodies are hand-written.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const spec = JSON.parse(readFileSync(new URL('../openapi/launch-vehicles.json', import.meta.url), 'utf8'))
const q = JSON.stringify
function ts(s = {}) {
  let t
  if (s.$ref) t = s.$ref.split('/').at(-1)
  else if (s.allOf) t = s.allOf.map(ts).join(' & ')
  else if (s.enum) t = s.enum.map(q).join(' | ')
  else if (s.type === 'array') t = `Array<${ts(s.items)}>`
  else if (s.type === 'object' || s.properties) t = `{ ${Object.entries(s.properties ?? {}).map(([k,v]) => `${q(k)}${s.required?.includes(k) ? '' : '?'}: ${ts(v)}`).join('; ')} }`
  else t = s.format === 'binary' ? 'Blob' : ({integer:'number',number:'number',boolean:'boolean',string:'string'}[s.type] ?? 'unknown')
  return s.nullable ? `(${t}) | null` : t
}
let output = '// AUTO-GENERATED from openapi/launch-vehicles.json by scripts/generate-api.mjs. Do not edit.\nimport axios from "axios"\n\n'
for (const [name,schema] of Object.entries(spec.components.schemas)) output += `export type ${name} = ${ts(schema)}\n`
output += '\nexport class LaunchVehiclesApi {\n'
for (const [path,methods] of Object.entries(spec.paths)) for (const [method,op] of Object.entries(methods)) {
  const params = op.parameters ?? []
  const body = op.requestBody?.content
  const multipart = body?.['multipart/form-data']?.schema
  const json = body?.['application/json']?.schema
  const fields = [...params.map(p => `${p.name}${p.required?'':'?'}: ${ts(p.schema)}`), ...(multipart ? Object.entries(multipart.properties).map(([k,v])=>`${k}${multipart.required?.includes(k)?'':'?'}: ${ts(v)}`) : []), ...(json ? [`body: ${ts(json)}`] : [])]
  const type = `{ ${fields.join('; ')} }`
  const response = Object.entries(op.responses).find(([k])=>k.startsWith('2'))?.[1]?.content?.['application/json']?.schema
  const url = '`'+path.replace(/\{([^}]+)\}/g, '${encodeURIComponent(String(input.$1))}')+'`'
  output += `  async ${op.operationId}(input: ${type}, token: string | null = null): Promise<${response?ts(response):'void'}> {\n`
  if (multipart) {
    output += '    const formData = new FormData()\n'
    for (const k of Object.keys(multipart.properties)) output += `    formData.append(${q(k)}, input.${k})\n`
  }
  const query = params.filter(p=>p.in==='query').map(p=>`${p.name}: input.${p.name}`).join(', ')
  output += `    const response = await axios.request<${response?ts(response):'void'}>({\n      method: ${q(method.toUpperCase())},\n      url: ${url},\n      timeout: ${multipart?120000:8000},\n      headers: token ? { Authorization: \`Bearer \${token}\` } : {},\n`
  if(query) output += `      params: { ${query} },\n`
  if(multipart||json) output += `      data: ${multipart?'formData':'input.body'},\n`
  output += '    })\n    return response.data\n  }\n\n'
}
output += '}\n\nexport const launchVehiclesApi = new LaunchVehiclesApi()\n'
mkdirSync(new URL('../src/generated/',import.meta.url),{recursive:true})
writeFileSync(new URL('../src/generated/launchVehiclesApi.ts',import.meta.url),output)
