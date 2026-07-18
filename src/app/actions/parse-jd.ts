"use server"

const pdfParse = require("pdf-parse")
import mammoth from "mammoth"

export async function parseJobDescriptionFile(formData: FormData) {
  const file = formData.get("file") as File
  if (!file) throw new Error("No file uploaded")

  const buffer = Buffer.from(await file.arrayBuffer())
  let text = ""

  if (file.type === "application/pdf") {
    const data = await pdfParse(buffer)
    text = data.text
  } else if (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    file.name.endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer })
    text = result.value
  } else {
    throw new Error("Unsupported file format. Please upload PDF or DOCX.")
  }

  return text
}
