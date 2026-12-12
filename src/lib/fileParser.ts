export interface ParsedFileMeta {
  fileType: 'pdf' | 'docx' | 'txt' | 'paste';
  fileName?: string;
  hasTables: boolean;
  hasMultiColumn: boolean;
  hasHeadersFooters: boolean;
  hasTextBoxes: boolean;
  nonAsciiSymbols: string[];
}

export interface ParsedResumeResult {
  rawText: string;
  plainTextPreview: string;
  fileMeta: ParsedFileMeta;
}

const NON_ASCII_RE = /[^\x00-\x7F]/g;

function extractNonAscii(text: string): string[] {
  const matches = text.match(NON_ASCII_RE) || [];
  return Array.from(new Set(matches)).slice(0, 12);
}

export async function parseResumeFile(file: File): Promise<ParsedResumeResult> {
  if (typeof window === 'undefined') {
    throw new Error('File parsing is only available in the browser.');
  }

  const name = file.name.toLowerCase();

  if (name.endsWith('.docx')) {
    const JSZip = (await import('jszip')).default;
    const buf = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buf);

    const docXml = (await zip.file('word/document.xml')?.async('string')) || '';
    const headerFiles = Object.keys(zip.files).filter((k) => /^word\/(header|footer)\d*\.xml$/.test(k));
    const hasHeadersFooters = headerFiles.length > 0;
    const hasTables = /<w:tbl[\s>]/.test(docXml);
    const hasTextBoxes = /<w:txbxContent[\s>]/.test(docXml);
    const hasMultiColumn = /<w:cols\s+[^>]*w:num="(?:[2-9]|\d{2,})"/.test(docXml);

    const paragraphs = docXml
      .split(/<\/w:p>/)
      .map((p) => p.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    const rawText = paragraphs.join('\n');
    return {
      rawText,
      plainTextPreview: rawText,
      fileMeta: {
        fileType: 'docx',
        fileName: file.name,
        hasTables,
        hasMultiColumn,
        hasHeadersFooters,
        hasTextBoxes,
        nonAsciiSymbols: extractNonAscii(rawText),
      },
    };
  }

  if (name.endsWith('.pdf')) {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const lines: string[] = [];
    let hasMultiColumn = false;
    let hasHeadersFooters = false;

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const xCoords: number[] = [];

      const pageText = content.items
        .map((item) => {
          if ('str' in item && 'transform' in item) {
            const x = item.transform[4];
            const y = item.transform[5];
            if (item.str.trim().length > 3) {
              xCoords.push(x);
              if (y > viewport.height * 0.93 || y < viewport.height * 0.06) {
                hasHeadersFooters = true;
              }
            }
            return item.str;
          }
          return '';
        })
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      const rightColumnItems = xCoords.filter((x) => x > viewport.width * 0.52);
      if (rightColumnItems.length > 8 && xCoords.some((x) => x < viewport.width * 0.35)) {
        hasMultiColumn = true;
      }

      if (pageText) lines.push(pageText);
    }

    const rawText = lines.join('\n\n');
    return {
      rawText,
      plainTextPreview: rawText,
      fileMeta: {
        fileType: 'pdf',
        fileName: file.name,
        hasTables: false,
        hasMultiColumn,
        hasHeadersFooters,
        hasTextBoxes: false,
        nonAsciiSymbols: extractNonAscii(rawText),
      },
    };
  }

  const rawText = await file.text();
  return {
    rawText,
    plainTextPreview: rawText,
    fileMeta: {
      fileType: 'txt',
      fileName: file.name,
      hasTables: false,
      hasMultiColumn: false,
      hasHeadersFooters: false,
      hasTextBoxes: false,
      nonAsciiSymbols: extractNonAscii(rawText),
    },
  };
}
