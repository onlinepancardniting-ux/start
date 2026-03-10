import { useMemo, useState } from 'react'
import { ClipboardCopy, Cpu, Eraser, FileUp, Printer, ScanSearch } from 'lucide-react'
import { parseIndianIdText } from './parser'
import { extractTextFromFile } from './ocr'
import { enrichWithLLM } from './llm'
import type { ExtractedData } from './types'

const empty: ExtractedData = {
  documentType: 'Unknown',
  name: '',
  aadharNumber: '',
  panNumber: '',
  gender: '',
  relationType: '',
  relativeName: '',
  fatherNameFromPan: '',
  address: '',
  mobileNumber: '',
  rawText: '',
}

function App() {
  const [rawText, setRawText] = useState('')
  const [processing, setProcessing] = useState(false)
  const [fileName, setFileName] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [result, setResult] = useState<ExtractedData>(empty)

  const rows = useMemo(() => [
    ['Document Type', result.documentType],
    ['Name', result.name],
    ['Aadhar Number', result.aadharNumber],
    ['PAN Number', result.panNumber],
    ['Gender', result.gender],
    ['Relation Type', result.relationType],
    ['Relative Name', result.relativeName],
    ["Father's Name (PAN)", result.fatherNameFromPan],
    ['Address', result.address],
    ['Mobile Number', result.mobileNumber],
  ], [result])

  const processText = async (text: string) => {
    setProcessing(true)
    const fallback = parseIndianIdText(text)
    const enriched = await enrichWithLLM(text, apiKey, fallback)
    setResult(enriched)
    setProcessing(false)
  }

  const onFile = async (f: File) => {
    setFileName(f.name)
    setProcessing(true)
    try {
      const text = await extractTextFromFile(f)
      setRawText(text)
      const fallback = parseIndianIdText(text)
      const enriched = await enrichWithLLM(text, apiKey, fallback)
      setResult(enriched)
    } finally {
      setProcessing(false)
    }
  }

  const copyAsTsv = async () => {
    const keys = rows.map((r) => r[0]).join('\t')
    const vals = rows.map((r) => String(r[1] || '')).join('\t')
    await navigator.clipboard.writeText(`${keys}\n${vals}`)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl p-4 md:p-8">
        <header className="mb-6 rounded-xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg">
          <h1 className="text-2xl font-semibold text-indigo-300">Nitin AI TOOL</h1>
          <p className="mt-1 text-sm text-slate-400">Indian ID Document Parser & Data Extractor</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-medium text-indigo-200"><FileUp size={18} /> Input</h2>
            <label className="mb-3 block cursor-pointer rounded-lg border border-dashed border-slate-700 p-4 text-sm hover:border-indigo-400">
              Upload Image/PDF
              <input
                className="hidden"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void onFile(file)
                }}
              />
            </label>
            {fileName && <p className="mb-3 text-xs text-slate-400">Loaded: {fileName}</p>}

            <textarea
              className="h-48 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm outline-none ring-indigo-500 focus:ring"
              placeholder="Paste raw OCR text here..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            />
            <input
              type="password"
              className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm"
              placeholder="Optional OpenAI API Key for LLM refinement"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <button
              onClick={() => void processText(rawText)}
              disabled={!rawText.trim() || processing}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ScanSearch size={16} /> Extract Data
            </button>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-medium text-indigo-200">Structured Output</h2>
              {processing && (
                <span className="inline-flex items-center gap-2 text-sm text-amber-300">
                  <Cpu className="animate-spin" size={16} /> Processing...
                </span>
              )}
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="min-w-[640px] w-full text-sm">
                <tbody>
                  {rows.map(([k, v]) => (
                    <tr key={k} className="border-b border-slate-800">
                      <td className="w-56 bg-slate-950/70 px-3 py-2 font-medium text-slate-300">{k}</td>
                      <td className="px-3 py-2 text-slate-100">{String(v || '-')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => void copyAsTsv()} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 hover:bg-slate-800"><ClipboardCopy size={16} /> Copy to Clipboard</button>
              <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 hover:bg-slate-800"><Printer size={16} /> Print Report</button>
              <button onClick={() => { setRawText(''); setResult(empty); setFileName('') }} className="inline-flex items-center gap-2 rounded-lg border border-rose-700 px-3 py-2 text-rose-300 hover:bg-rose-950"><Eraser size={16} /> Clear All</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default App
