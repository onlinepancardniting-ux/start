import type { ExtractedData, RelationType } from './types'

const norm = (v: string) => v.replace(/\s+/g, ' ').trim()

const detectDocumentType = (t: string): ExtractedData['documentType'] => {
  const u = t.toUpperCase()
  if (u.includes('UNIQUE IDENTIFICATION AUTHORITY OF INDIA') || /\b\d{4}\s?\d{4}\s?\d{4}\b/.test(u)) return 'Aadhar'
  if (u.includes('INCOME TAX DEPARTMENT') || /\b[A-Z]{5}\d{4}[A-Z]\b/.test(u)) return 'PAN'
  if (u.includes('ELECTION COMMISSION') || u.includes('ELECTOR PHOTO IDENTITY CARD')) return 'Voter ID'
  return 'Unknown'
}

const extractName = (text: string): string => {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
  const blocked = /(government|india|year|dob|male|female|address|income tax department|aadhaar|unique identification|election|father|husband|guardian|enrolment)/i
  const found = lines.find((line) => /^[A-Za-z .]{3,}$/.test(line) && !blocked.test(line))
  return found ? norm(found) : ''
}

const extractAadhar = (text: string): string => {
  const m = text.match(/\b\d{4}\s?\d{4}\s?\d{4}\b/)
  return m ? m[0].replace(/\s/g, '') : ''
}

const extractPan = (text: string): string => {
  const m = text.toUpperCase().match(/\b[A-Z]{5}\d{4}[A-Z]\b/)
  return m ? m[0] : ''
}

const extractGender = (text: string): ExtractedData['gender'] => {
  const u = text.toUpperCase()
  if (u.includes('TRANSGENDER')) return 'Transgender'
  if (u.includes('FEMALE')) return 'Female'
  if (u.includes('MALE')) return 'Male'
  return ''
}

const extractRelation = (text: string): { relationType: RelationType; relativeName: string } => {
  const m = text.match(/\b(S\/?O|W\/?O|D\/?O|C\/?O)\s*[:\-]?\s*([A-Za-z .]{3,})/i)
  if (!m) return { relationType: '', relativeName: '' }
  const type = m[1].toUpperCase().replace(/\//g, '')
  const relationType = `${type[0]}/O` as RelationType
  return { relationType, relativeName: norm(m[2]) }
}

const extractFatherNamePan = (text: string): string => {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
  const panIndex = lines.findIndex((l) => /[A-Z]{5}\d{4}[A-Z]/.test(l.toUpperCase()))
  if (panIndex > 1) return norm(lines[panIndex - 1])
  const fatherLine = lines.find((l) => /father/i.test(l))
  if (!fatherLine) return ''
  return norm(fatherLine.replace(/father'?s?\s*name\s*[:\-]?/i, ''))
}

const extractMobile = (text: string): string => {
  const m = text.replace(/\D/g, ' ').match(/(?:^|\s)([6-9]\d{9})(?:\s|$)/)
  return m?.[1] ?? ''
}

const extractAddress = (text: string): string => {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
  const idx = lines.findIndex((l) => /address|addr/i.test(l))
  const pool = idx >= 0 ? lines.slice(idx + 1, idx + 7) : lines.slice(-6)
  const cleaned = pool
    .filter((line) => !/^\d{4}\s?\d{4}\s?\d{4}$/.test(line))
    .filter((line) => !/^(S\/?O|W\/?O|D\/?O|C\/?O)\s*[:\-]/i.test(line))
  return norm(cleaned.join(', '))
}

export const parseIndianIdText = (rawText: string): ExtractedData => {
  const text = rawText.replace(/\r/g, '')
  const type = detectDocumentType(text)
  const relation = extractRelation(text)

  return {
    documentType: type,
    name: extractName(text),
    aadharNumber: extractAadhar(text),
    panNumber: extractPan(text),
    gender: extractGender(text),
    relationType: relation.relationType,
    relativeName: relation.relativeName,
    fatherNameFromPan: type === 'PAN' ? extractFatherNamePan(text) : '',
    address: extractAddress(text),
    mobileNumber: extractMobile(text),
    rawText,
  }
}
