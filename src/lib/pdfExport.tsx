import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer'
import { ResumeOutput } from "./ai/schema"

// US Letter dimensions
const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;

// Create styles
const styles = StyleSheet.create({
  page: {
    padding: 36, // ~0.5 inch margins
    fontFamily: 'Helvetica',
    fontSize: 10.5,
    color: '#000000',
    lineHeight: 1.3
  },
  header: {
    marginBottom: 8,
    textAlign: 'center'
  },
  name: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    marginBottom: 2
  },
  contactInfo: {
    fontSize: 9.5
  },
  section: {
    marginBottom: 8
  },
  sectionTitle: {
    fontSize: 11.5,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    paddingBottom: 2,
    marginBottom: 4
  },
  summary: {
    textAlign: 'justify'
  },
  skillRow: {
    flexDirection: 'row',
    marginBottom: 1
  },
  skillCategory: {
    fontFamily: 'Helvetica-Bold',
    marginRight: 4
  },
  skillList: {
    flex: 1
  },
  expGroup: {
    marginBottom: 6
  },
  expHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2
  },
  expTitleBlock: {
    flexDirection: 'row'
  },
  companyName: {
    fontFamily: 'Helvetica-Bold'
  },
  jobTitle: {
    fontFamily: 'Helvetica'
  },
  dateText: {
    fontFamily: 'Helvetica'
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 1,
    paddingLeft: 8
  },
  bullet: {
    width: 10
  },
  bulletText: {
    flex: 1
  },
  eduGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2
  },
  eduTitleBlock: {
    flexDirection: 'row'
  },
  degree: {
    fontFamily: 'Helvetica-Bold'
  },
  college: {
    fontFamily: 'Helvetica'
  },
  certRow: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  certTitle: {
    fontFamily: 'Helvetica-Bold'
  }
})

// Safe text extractor for new schema
const getText = (val: any) => {
  if (typeof val === 'object' && val !== null && 'text' in val) return val.text;
  return val;
}

const ResumePDFDocument = ({ resume, fullName, email, phone, linkedinUrl, template }: any) => {
  const contactParts = [email];
  if (phone) contactParts.push(phone);
  if (linkedinUrl) contactParts.push(linkedinUrl);
  const contactString = contactParts.join(" | ");

  // Convert twips to PDF points (1 point = 20 twips)
  const topMargin = (parseInt(template?.margins?.top, 10) || 720) / 20;
  const bottomMargin = (parseInt(template?.margins?.bottom, 10) || 720) / 20;
  const leftMargin = (parseInt(template?.margins?.left, 10) || 720) / 20;
  const rightMargin = (parseInt(template?.margins?.right, 10) || 720) / 20;
  const isA4 = template?.pageLayout === "A4";
  const fontFamily = template?.fonts?.body === "Arial" ? "Helvetica" : "Helvetica"; // PDF base fonts are limited, default to Helvetica

  const dynamicStyles = StyleSheet.create({
    page: {
      paddingTop: topMargin,
      paddingBottom: bottomMargin,
      paddingLeft: leftMargin,
      paddingRight: rightMargin,
      fontFamily: fontFamily,
      fontSize: 10.5,
      color: '#000000',
      lineHeight: 1.3
    }
  });

  return (
    <Document>
      <Page size={isA4 ? "A4" : "LETTER"} style={dynamicStyles.page}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{fullName || "YOUR NAME"}</Text>
          <Text style={styles.contactInfo}>{contactString}</Text>
        </View>

        {/* Summary */}
        {resume.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summary}>{resume.summary}</Text>
          </View>
        )}

        {/* Skills */}
        {resume.skills?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Core Skills</Text>
            {resume.skills.map((skill: any, i: number) => {
              const label = skill.categoryLabel || skill.category;
              const items = skill.items || skill.skills;
              return (
                <View key={i} style={styles.skillRow}>
                  <Text style={styles.skillCategory}>{label}:</Text>
                  <Text style={styles.skillList}>{items.join(", ")}</Text>
                </View>
              )
            })}
          </View>
        )}

        {/* Experience */}
        {resume.experience?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {resume.experience.map((exp: any, i: number) => (
              <View key={i} style={styles.expGroup}>
                <View style={styles.expHeader}>
                  <View style={styles.expTitleBlock}>
                    <Text style={styles.companyName}>{exp.company}</Text>
                    <Text> — </Text>
                    <Text style={styles.jobTitle}>{exp.position}</Text>
                  </View>
                  <Text style={styles.dateText}>{exp.startDate} – {exp.isCurrent ? 'Present' : (exp.endDate || '')}</Text>
                </View>
                {exp.responsibilities?.map((resp: any, rIdx: number) => (
                  <View key={rIdx} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{getText(resp)}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Projects (rendered like experience if present) */}
        {resume.projects?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {resume.projects.map((proj: any, i: number) => (
              <View key={i} style={styles.expGroup}>
                <View style={styles.expHeader}>
                  <View style={styles.expTitleBlock}>
                    <Text style={styles.companyName}>{proj.name}</Text>
                    {proj.role && (
                      <>
                        <Text> — </Text>
                        <Text style={styles.jobTitle}>{proj.role}</Text>
                      </>
                    )}
                  </View>
                </View>
                <Text style={{ marginBottom: 2 }}>{proj.description}</Text>
                {proj.responsibilities?.map((resp: any, rIdx: number) => (
                  <View key={rIdx} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{getText(resp)}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {resume.education?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {resume.education.map((edu: any, i: number) => (
              <View key={i} style={styles.eduGroup}>
                <View style={styles.eduTitleBlock}>
                  <Text style={styles.degree}>{edu.degree}</Text>
                  <Text> — </Text>
                  <Text style={styles.college}>{edu.college}</Text>
                </View>
                <Text style={styles.dateText}>{edu.year}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Certifications */}
        {resume.certifications?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            <View style={styles.certRow}>
              {resume.certifications.map((cert: any, i: number) => (
                <Text key={i}>
                  <Text style={styles.certTitle}>{cert.title}</Text>
                  {cert.issuer && <Text> — {cert.issuer}</Text>}
                  {i < resume.certifications.length - 1 && <Text>  |  </Text>}
                </Text>
              ))}
            </View>
          </View>
        )}

      </Page>
    </Document>
  )
}

export async function generatePdfBlob(resume: ResumeOutput, fullName: string, email: string, phone?: string, linkedinUrl?: string, template?: any): Promise<Blob> {
  const doc = <ResumePDFDocument resume={resume} fullName={fullName} email={email} phone={phone} linkedinUrl={linkedinUrl} template={template} />
  const asPdf = pdf(doc)
  const blob = await asPdf.toBlob()
  return blob
}
