/** What the export builders need from i18n; plain functions keep them testable */
export interface ReportTranslator {
    t: (key: string, options?: Record<string, unknown>) => string;
    /** Seeded symptoms are stored in English and shown translated */
    symptomName: (symptom: { name: string }) => string;
}
