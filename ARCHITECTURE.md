# SWITCH: AI Career Operating System

**Tagline:** One Career Profile. Unlimited Opportunities.

**Mission:**
SWITCH is NOT an AI Resume Builder. SWITCH is an AI Career Operating System.
Its purpose is to help professionals maintain one complete career profile and generate truthful, ATS-optimized resumes tailored to any job description without rewriting their resume manually.

- The AI does NOT create information.
- The AI optimizes existing information.
- Truthfulness is more important than ATS score.

---

## CORE PRINCIPLE
There is only ONE source of truth: **The Career Profile**.
NOT the Generated Resume. NOT the Job Description.

- Generated resumes are disposable.
- Career Profile is permanent.
- The Career Profile never changes automatically.
- Generated resumes are temporary versions created specifically for one job.

---

## SYSTEM ARCHITECTURE
**Flow:**
Authentication Layer ↓ Career Profile ↓ Resume Template ↓ Job Description ↓ AI Parsing ↓ Matching Engine ↓ Decision Engine ↓ Resume Writer ↓ Template Renderer ↓ ATS Analysis ↓ Resume Preview ↓ Download ↓ Resume History

*Every module has a single responsibility.*

---

### MODULE 1: AUTHENTICATION
- **Frontend:** Login, Signup, Forgot Password, Email Verification, Google Login, Remember Me, Secure Sessions.
- **Backend:** Supabase Authentication, JWT Session, Protected Routes, Middleware.
- **Features:** Private dashboard, No anonymous access, Account deletion, Password reset, Secure logout.

### MODULE 2: CAREER PROFILE
This replaces the traditional concept of a master resume. It is the permanent knowledge base.
- **Store everything:** Personal Information, Professional Summary, Work Experience, Projects, Skills, Education, Certifications, Achievements, Awards, Languages, Portfolio, GitHub, LinkedIn, Tools, Technologies, Responsibilities, Business Domains, Metrics, Every bullet point, Every accomplishment.
- Nothing should ever be lost.
- Users can edit this manually.
- **AI never edits this automatically.**

### MODULE 3: RESUME TEMPLATE
The uploaded DOCX is NOT treated as content. It is treated as a formatting template.
- **Extract:** Fonts, Margins, Spacing, Header, Footer, Bullet styles, Section styles, Colors, Page layout (One page, Two page), Everything.
- The generated resume must preserve this template. The design must remain identical. Only text changes.

### MODULE 4: JOB DESCRIPTION
User pastes a JD. AI parses it into structured JSON.
- **Extract:** Company, Role, Responsibilities, Required Skills, Preferred Skills, Tools, Frameworks, Experience, Education, Certifications, Keywords, Soft Skills, Action verbs, Priority.
- Classify every requirement: Critical, Important, Optional.

### MODULE 5: MATCHING ENGINE
Compare **Career Profile** with **Job Description**.
- Never use keyword matching alone. Use semantic understanding (understand synonyms).
- **Calculate:** Skill Match, Tool Match, Experience Match, Project Match, Education Match, Certification Match, Domain Match, Responsibility Match, Soft Skill Match.
- **Generate:** Overall Match %, ATS Match %, Confidence Score.

### MODULE 6: DECISION ENGINE
This is the brain. Do NOT immediately rewrite the resume. First decide what should happen.
- For every section choose: Keep, Rewrite, Reorder, Emphasize, Condense, Hide.
- Never delete permanently. Never invent information. Never hallucinate.

### MODULE 7: AI WRITER
Only after the Decision Engine finishes.
- **Rewrite:** Professional Summary, Experience bullets, Project bullets, Skills order, Achievements.
- **Improve:** Grammar, Action verbs, Readability, Keyword placement.
- **Never:** Invent experience, Invent skills, Invent certifications, Invent projects, Invent metrics, Change dates, Change company names.

### MODULE 8: TEMPLATE RENDERER
Take Optimized content + Resume Template -> Render final DOCX.
- **Preserve:** Fonts, Margins, Spacing, Header, Footer, Colors, Section order, Bullet alignment, One page layout.
- If text exceeds one page, rewrite shorter. Never destroy layout.

### MODULE 9: ATS ANALYSIS
Generate Overall Score, Keyword Match, Skills Match, Responsibility Match, Education Match, Experience Match, Missing Keywords, Strengths, Weaknesses, Recommendations.
- Display visual reports.

### MODULE 10: RESUME HISTORY
Every generated resume is stored.
- **Store:** Job Title, Company, Generation Date, ATS Score, Version, Resume Path, Template Used.
- Never overwrite previous versions.

---

## AI PIPELINE
Career Profile ↓ Resume Template ↓ Job Description ↓ JD Parser ↓ Career Profile Parser ↓ Matching Engine ↓ Decision Engine ↓ Writer ↓ Renderer ↓ ATS Engine ↓ Storage ↓ History
*(Every module must be independent.)*

## FRONTEND FLOW
Dashboard ↓ Career Profile Completion ↓ Upload Resume Template ↓ Paste Job Description ↓ Analyze JD ↓ Review ATS Analysis ↓ Generate Resume ↓ Preview ↓ Download ↓ Save Version
*(Every step should have Loading, Progress, Success, Failure, Retry. Never leave the user waiting without feedback.)*

## BACKEND FLOW
Validate user ↓ Validate ownership ↓ Load Career Profile ↓ Load Resume Template ↓ Parse JD ↓ Call AI ↓ Validate JSON ↓ Decision Engine ↓ Writer ↓ Renderer ↓ Store generated files ↓ Save metadata ↓ Return response
*(Never expose secrets. Never expose service keys.)*

## AI RULES
The AI is an optimizer. NOT a resume writer. NOT a storyteller. NOT a creator.
- If the user never used Jira, Do not add Jira.
- If the user never worked in Banking, Do not claim Banking.
- If the JD requests Kubernetes and the user never used it, Do not add Kubernetes. Instead Report Missing Skill inside ATS Suggestions.

## ERROR HANDLING
- If JD parsing fails: Ask user to retry.
- If AI returns invalid JSON: Retry automatically.
- If retry fails: Show friendly error.
- If renderer fails: Keep optimized JSON. Allow regeneration.
- **Never lose work.**

## SECURITY
Every request authenticated. Every resume private. Private Supabase Storage. Signed URLs. Server-only AI calls. Server-only Service Role Key. No secrets in frontend.

## PERFORMANCE
Lazy loading. Streaming where appropriate. Optimistic UI. Skeleton loaders. No unnecessary re-renders. Cache static data. Modular architecture.

## TESTING
Every module must be independently testable: Parser, Writer, Renderer, Matching Engine, Decision Engine, Authentication, Storage, History.

---

## SUCCESS CRITERIA
- The application should feel like a premium AI product.
- Users should trust it with their careers.
- Every generated resume should: Be truthful, Be ATS optimized, Preserve formatting, Match the job, Never fabricate information, Never damage the original Career Profile, Never lose data.

## FINAL INSTRUCTION
Before implementing any feature, verify that it complies with this architecture.
If a future implementation conflicts with this document, this document takes precedence.
Do not optimize for writing the least amount of code. Optimize for correctness, maintainability, scalability, security, performance, and user trust.
This architecture is the permanent foundation of SWITCH.
