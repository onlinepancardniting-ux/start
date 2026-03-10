import { createWorker } from 'tesseract.js'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

export const extractTextFromFile = async (file: File): Promise<string> => {
  if (file.type === 'application/pdf') {
    const arr = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arr }).promise
    let text = ''
    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      text += content.items.map((it) => ('str' in it ? it.str : '')).join(' ') + '\n'
    }
    return text
  }

  const worker = await createWorker('eng')
  const {
    data: { text },
  } = await worker.recognize(file)
  await worker.terminate()
  return text
}
