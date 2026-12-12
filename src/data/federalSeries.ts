export interface FederalSeriesData {
  slug: string;
  seriesCode: string;
  title: string;
  opmSummary: string;
  specializedKeywords: string[];
}

export const FEDERAL_SERIES: FederalSeriesData[] = [
  { slug: 'gs-2210-it-specialist', seriesCode: 'GS-2210', title: 'Information Technology Management', opmSummary: 'Requires 1 year of specialized IT experience equivalent to the next lower grade level, covering cybersecurity, systems administration, or enterprise architecture.', specializedKeywords: ['FISMA', 'NIST SP 800-53', 'ATO', 'RMF', 'Cloud Migration', 'Zero Trust'] },
  { slug: 'gs-0343-management-analyst', seriesCode: 'GS-0343', title: 'Management & Program Analysis', opmSummary: 'Evaluates analytical methods, organizational efficiency studies, SOP development, and program evaluation across federal agencies.', specializedKeywords: ['Program Evaluation', 'SOPs', '2 CFR 200', 'GPRA', 'Performance Metrics', 'OMB'] },
  { slug: 'gs-1102-contracting', seriesCode: 'GS-1102', title: 'Contracting & Acquisition', opmSummary: 'Requires FAC-C or DAWIA certification alignment, Federal Acquisition Regulation (FAR) mastery, and full-lifecycle procurement experience.', specializedKeywords: ['FAR', 'DFARS', 'Source Selection', 'Price/Cost Analysis', 'FAC-C', 'COR'] },
  { slug: 'gs-0510-accounting', seriesCode: 'GS-0510', title: 'Accounting', opmSummary: 'Positive education requirement (24 semester hours in accounting) plus federal appropriation, USSGL, and audit readiness experience.', specializedKeywords: ['USSGL', 'OMB Circular A-123', 'FASAB', 'Appropriations', 'Audit Readiness', 'GAAP'] },
  { slug: 'gs-0301-misc-admin', seriesCode: 'GS-0301', title: 'Miscellaneous Administration & Program', opmSummary: 'Covers specialized administrative, policy coordination, and executive operations roles not classified under another specific series.', specializedKeywords: ['Policy Coordination', 'Stakeholder Briefings', 'Records Management', 'FOIA', 'Operations'] },
  { slug: 'gs-0610-nurse', seriesCode: 'GS-0610', title: 'Nurse (VA / IHS / DoD)', opmSummary: 'Requires active unrestricted RN license, degree from accredited nursing program, and clinical acuity documentation.', specializedKeywords: ['RN Licensure', 'BLS/ACLS', 'EHR / VistA', 'Patient Triage', 'HIPAA', 'Care Coordination'] },
  { slug: 'gs-0801-general-engineering', seriesCode: 'GS-0801', title: 'General Engineering', opmSummary: 'Positive education requirement (ABET-accredited engineering degree or FE/PE) plus systems engineering and technical oversight.', specializedKeywords: ['Systems Engineering', 'ABET', 'Technical Review', 'MIL-STD', 'Life-Cycle Costing'] },
  { slug: 'gs-0201-human-resources', seriesCode: 'GS-0201', title: 'Human Resources Management', opmSummary: 'Focuses on Title 5 staffing, position classification, merit promotion, and DEU examining procedures.', specializedKeywords: ['Title 5', 'Merit Promotion', 'Position Classification', 'USAJOBS', 'OPM', 'Employee Relations'] },
  { slug: 'gs-0560-budget-analysis', seriesCode: 'GS-0560', title: 'Budget Analysis', opmSummary: 'Covers federal budget formulation, execution, continuing resolutions, and OMB Circular A-11 compliance.', specializedKeywords: ['OMB Circular A-11', 'Budget Formulation', 'Budget Execution', 'Obligations', 'Appropriations'] },
  { slug: 'gs-1801-general-inspection', seriesCode: 'GS-1801', title: 'General Inspection, Investigation & Compliance', opmSummary: 'Covers regulatory inspection, statutory compliance audits, and investigative reporting.', specializedKeywords: ['Regulatory Compliance', 'Field Inspections', 'Case Files', 'CFR', 'Enforcement'] },
];
