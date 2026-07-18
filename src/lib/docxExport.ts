import { Document, Paragraph, TextRun, HeadingLevel, Packer, AlignmentType, convertInchesToTwip, TabStopType, TabStopPosition, BorderStyle } from "docx"
import { ResumeOutput } from "./ai/schema"

const getText = (val: any) => {
  if (typeof val === 'object' && val !== null && 'text' in val) return val.text;
  return val;
}

export async function generateDocxBlob(resume: ResumeOutput, fullName: string, email: string, phone?: string, linkedinUrl?: string, template?: any): Promise<Blob> {
  const sections: any[] = []
  
  const FONT_FAMILY = template?.fonts?.body || "Helvetica"
  const BASE_SIZE = 21 // 10.5pt in half-points

  const contactParts = [email];
  if (phone) contactParts.push(phone);
  if (linkedinUrl) contactParts.push(linkedinUrl);
  const contactString = contactParts.join("  |  ");

  // Header
  sections.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ 
          text: (fullName || "YOUR NAME").toUpperCase(), 
          bold: true, 
          size: 40, // 20pt
          font: FONT_FAMILY
        })
      ],
      spacing: { after: 40 },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ 
          text: contactString, 
          size: 19, // 9.5pt
          font: FONT_FAMILY 
        })
      ],
      spacing: { after: 200 },
    })
  )

  const sectionHeader = (text: string) => {
    return new Paragraph({
      children: [
        new TextRun({ 
          text: text.toUpperCase(), 
          bold: true, 
          size: 23, // 11.5pt
          font: FONT_FAMILY
        })
      ],
      border: {
        bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 }
      },
      spacing: { before: 160, after: 80 },
    })
  }

  // Summary
  if (resume.summary) {
    sections.push(sectionHeader("Professional Summary"))
    sections.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        children: [new TextRun({ text: resume.summary, size: BASE_SIZE, font: FONT_FAMILY })],
        spacing: { after: 120 }
      })
    )
  }

  // Skills
  if (resume.skills && resume.skills.length > 0) {
    sections.push(sectionHeader("Core Skills"))
    for (const skill of resume.skills) {
      const label = skill.categoryLabel;
      const items = skill.items;
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${label}: `, bold: true, size: BASE_SIZE, font: FONT_FAMILY }),
            new TextRun({ text: (items || []).join(", "), size: BASE_SIZE, font: FONT_FAMILY })
          ],
          spacing: { after: 40 }
        })
      )
    }
    // Add small padding at the end of skills
    sections[sections.length - 1] = new Paragraph({
      ...sections[sections.length - 1],
      spacing: { after: 120 }
    })
  }

  // Experience
  if (resume.experience && resume.experience.length > 0) {
    sections.push(sectionHeader("Professional Experience"))

    for (const exp of resume.experience) {
      sections.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: convertInchesToTwip(7.5), // Right align to standard US Letter margin (8.5 - 1 - 1 = 6.5, wait, let's use 7.5 assuming 0.5 inch margins)
            },
          ],
          children: [
            new TextRun({ text: exp.company || "", bold: true, size: BASE_SIZE, font: FONT_FAMILY }),
            new TextRun({ text: " — ", size: BASE_SIZE, font: FONT_FAMILY }),
            new TextRun({ text: exp.position || "", size: BASE_SIZE, font: FONT_FAMILY }),
            new TextRun({ text: "\t" }),
            new TextRun({ text: `${exp.startDate || ""} – ${exp.isCurrent ? "Present" : (exp.endDate || "")}`, size: BASE_SIZE, font: FONT_FAMILY }),
          ],
          spacing: { before: 80, after: 40 },
        })
      )
      for (const resp of (exp.responsibilities || [])) {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({ text: getText(resp), size: BASE_SIZE, font: FONT_FAMILY })
            ],
            bullet: { level: 0 },
            spacing: { after: 40 }
          })
        )
      }
    }
  }

  // Projects
  if (resume.projects && resume.projects.length > 0) {
    sections.push(sectionHeader("Projects"))

    for (const proj of resume.projects) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: proj.name || "", bold: true, size: BASE_SIZE, font: FONT_FAMILY }),
            ...(proj.role ? [new TextRun({ text: ` — ${proj.role}`, size: BASE_SIZE, font: FONT_FAMILY })] : [])
          ],
          spacing: { before: 80, after: 40 },
        }),
        new Paragraph({
          children: [new TextRun({ text: proj.description || "", size: BASE_SIZE, font: FONT_FAMILY })],
          spacing: { after: 40 },
        })
      )
      for (const resp of (proj.responsibilities || [])) {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({ text: getText(resp), size: BASE_SIZE, font: FONT_FAMILY })
            ],
            bullet: { level: 0 },
            spacing: { after: 40 }
          })
        )
      }
    }
  }

  // Education
  if (resume.education && resume.education.length > 0) {
    sections.push(sectionHeader("Education"))

    for (const edu of resume.education) {
      sections.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: convertInchesToTwip(7.5),
            },
          ],
          children: [
            new TextRun({ text: edu.degree || "", bold: true, size: BASE_SIZE, font: FONT_FAMILY }),
            new TextRun({ text: " — ", size: BASE_SIZE, font: FONT_FAMILY }),
            new TextRun({ text: edu.college || "", size: BASE_SIZE, font: FONT_FAMILY }),
            new TextRun({ text: "\t" }),
            new TextRun({ text: edu.year || "", size: BASE_SIZE, font: FONT_FAMILY }),
          ],
          spacing: { before: 40, after: 40 },
        })
      )
    }
  }

  // Certifications
  if (resume.certifications && resume.certifications.length > 0) {
    sections.push(sectionHeader("Certifications"))
    const certRuns: TextRun[] = [];
    resume.certifications.forEach((cert: any, i: number) => {
      certRuns.push(new TextRun({ text: cert.title || "", bold: true, size: BASE_SIZE, font: FONT_FAMILY }))
      if (cert.issuer) {
        certRuns.push(new TextRun({ text: ` — ${cert.issuer}`, size: BASE_SIZE, font: FONT_FAMILY }))
      }
      if (i < resume.certifications!.length - 1) {
        certRuns.push(new TextRun({ text: "  |  ", size: BASE_SIZE, font: FONT_FAMILY }))
      }
    })
    
    sections.push(
      new Paragraph({
        children: certRuns,
        spacing: { before: 40, after: 40 }
      })
    )
  }

  const topMargin = parseInt(template?.margins?.top, 10) || convertInchesToTwip(0.5)
  const bottomMargin = parseInt(template?.margins?.bottom, 10) || convertInchesToTwip(0.5)
  const leftMargin = parseInt(template?.margins?.left, 10) || convertInchesToTwip(0.5)
  const rightMargin = parseInt(template?.margins?.right, 10) || convertInchesToTwip(0.5)
  
  const isA4 = template?.pageLayout === "A4"

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: topMargin,
            right: rightMargin,
            bottom: bottomMargin,
            left: leftMargin,
          },
          size: {
            width: isA4 ? 11906 : 12240,
            height: isA4 ? 16838 : 15840,
          }
        },
      },
      children: sections,
    }],
  })

  return await Packer.toBlob(doc)
}
