import JSZip from "jszip";
import { parseStringPromise } from "xml2js";

export interface TemplateMetadata {
  fonts: {
    heading?: string;
    body?: string;
  };
  margins: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
  };
  spacing: {
    line?: string;
    paragraph?: string;
  };
  bulletStyle?: string;
  pageLayout?: string;
}

export async function parseDocxTemplate(buffer: Buffer): Promise<TemplateMetadata> {
  const metadata: TemplateMetadata = {
    fonts: {},
    margins: {},
    spacing: {}
  };

  try {
    const zip = await JSZip.loadAsync(buffer);
    
    // 1. Parse Styles
    const stylesXml = await zip.file("word/styles.xml")?.async("string");
    if (stylesXml) {
      const stylesData = await parseStringPromise(stylesXml);
      
      // Attempt to find default fonts in w:docDefaults
      const docDefaults = stylesData['w:styles']?.['w:docDefaults']?.[0]?.['w:rPrDefault']?.[0]?.['w:rPr']?.[0];
      if (docDefaults && docDefaults['w:rFonts']) {
        const fonts = docDefaults['w:rFonts'][0]['$'];
        if (fonts['w:ascii']) {
          metadata.fonts.body = fonts['w:ascii'];
        }
      }

      // Attempt to find spacing defaults
      const pPrDefault = stylesData['w:styles']?.['w:docDefaults']?.[0]?.['w:pPrDefault']?.[0]?.['w:pPr']?.[0];
      if (pPrDefault && pPrDefault['w:spacing']) {
        const spacing = pPrDefault['w:spacing'][0]['$'];
        if (spacing['w:line']) metadata.spacing.line = spacing['w:line'];
        if (spacing['w:after']) metadata.spacing.paragraph = spacing['w:after'];
      }
    }

    // 2. Parse Document for Margins and Page Layout
    const documentXml = await zip.file("word/document.xml")?.async("string");
    if (documentXml) {
      const docData = await parseStringPromise(documentXml);
      const sectPr = docData['w:document']?.['w:body']?.[0]?.['w:sectPr']?.[0];
      
      if (sectPr) {
        if (sectPr['w:pgSz']) {
          const pgSz = sectPr['w:pgSz'][0]['$'];
          // 12240 twips = 8.5 inches, 15840 twips = 11.0 inches (Letter)
          const w = parseInt(pgSz['w:w'] || '0', 10);
          const h = parseInt(pgSz['w:h'] || '0', 10);
          if (w === 12240 && h === 15840) {
            metadata.pageLayout = "US Letter";
          } else if (w === 11906 && h === 16838) {
            metadata.pageLayout = "A4";
          } else {
            metadata.pageLayout = "Custom";
          }
        }
        
        if (sectPr['w:pgMar']) {
          const pgMar = sectPr['w:pgMar'][0]['$'];
          if (pgMar['w:top']) metadata.margins.top = pgMar['w:top'];
          if (pgMar['w:bottom']) metadata.margins.bottom = pgMar['w:bottom'];
          if (pgMar['w:left']) metadata.margins.left = pgMar['w:left'];
          if (pgMar['w:right']) metadata.margins.right = pgMar['w:right'];
        }
      }
    }
  } catch (err) {
    console.error("Error parsing DOCX template:", err);
  }

  return metadata;
}

export async function parsePdfTemplate(buffer: Buffer): Promise<TemplateMetadata> {
  // Parsing exact margins/fonts from PDF is generally not possible without advanced OCR/layout engines
  // We return a mock template indicating that we've processed it but with standard defaults
  return {
    fonts: { body: "Helvetica" },
    margins: { top: "1440", bottom: "1440", left: "1440", right: "1440" },
    spacing: { line: "240" },
    pageLayout: "PDF Document"
  };
}
