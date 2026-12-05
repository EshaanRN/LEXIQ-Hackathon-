/** Browser-only extraction: originals are never stored or uploaded. */
export async function extractDocumentText(file: File): Promise<string> {
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose a document smaller than 10 MB.");
  const extension = file.name.split(".").pop()?.toLowerCase();
  let text = "";
  if (["txt", "md", "csv"].includes(extension ?? "")) {
    text = await file.text();
  } else if (extension === "docx") {
    const mammoth = await import("mammoth/mammoth.browser");
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    text = result.value;
  } else if (extension === "pdf") {
    const pdfjs = await import("pdfjs-dist");
    const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
    try {
      if (pdf.numPages > 50) throw new Error("Choose a PDF with 50 pages or fewer.");
      const pages: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "").join(""));
      }
      text = pages.join("\n\n");
    } finally { await pdf.destroy(); }
  } else {
    throw new Error("Choose a PDF, Word (.docx), TXT, Markdown, or CSV document.");
  }
  if (text.trim().length < 2) throw new Error("No readable text found. For scanned PDFs, paste the terms or use a text-based document.");
  if (text.length > 60000) throw new Error("This document is too long. Import a chapter or section at a time (up to 60,000 characters).");
  return text.trim();
}