import type { ExtractedData } from './types'

const schemaPrompt = `You extract Indian ID document fields. Return ONLY compact JSON with keys:
name,aadharNumber,panNumber,gender,relationType,relativeName,fatherNameFromPan,address,mobileNumber,documentType.
Rules:
- aadharNumber must be 12 digits no spaces.
- panNumber must be 10-char alphanumeric PAN format.
- gender one of Male/Female/Transgender.
- relationType one of S/O,W/O,D/O,C/O or empty.
- address must not start with relationship line (C/O etc).`

export const enrichWithLLM = async (
  rawText: string,
  apiKey: string,
  fallback: ExtractedData,
): Promise<ExtractedData> => {
  if (!apiKey.trim()) return fallback

  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0,
      messages: [
        { role: 'system', content: schemaPrompt },
        { role: 'user', content: rawText },
      ],
    }),
  })

  if (!resp.ok) return fallback
  const data = await resp.json()
  const content = data?.choices?.[0]?.message?.content
  if (!content) return fallback

  try {
    const parsed = JSON.parse(content) as Partial<ExtractedData>
    return { ...fallback, ...parsed, rawText }
  } catch {
    return fallback
  }
}
