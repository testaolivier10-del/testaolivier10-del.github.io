/* The NREMT course's author line (owner, 2026-12-12). Olivier passed both NREMT
   exams, which is national EMT certification, so the NREMT notes and lessons say
   who wrote them and with what credential, and the structured data names him.
   Research: Project doc claude/levlprep-google-recovery-research-2026-12-12.md. */
export const AUTHOR_NAME = 'Olivier Testa';
export const AUTHOR_CREDENTIAL = 'nationally certified EMT (NREMT)';
export const authorLd = (origin) => ({
  '@type': 'Person',
  name: AUTHOR_NAME,
  url: `${origin}/about.html`,
  jobTitle: 'Emergency Medical Technician',
  hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: 'National Registry EMT certification' },
});
export const authorLine = (up) => `Written by <a href="${up}about.html">${AUTHOR_NAME}</a>, a ${AUTHOR_CREDENTIAL}.`;
// Short form for the chapter's meta chips (one pill, fits a phone).
export const authorChip = (up) => `By <a href="${up}about.html">${AUTHOR_NAME}</a>, certified EMT`;
