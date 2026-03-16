export type Language = 'ar' | 'en';

export interface AuditIssue {
  severity: 'low' | 'medium' | 'high';
  field: string;
  descriptionAr: string;
  descriptionEn: string;
  suggestionAr?: string;
  suggestionEn?: string;
}

export interface AuditResult {
  riskScore: number;
  status: 'safe' | 'warning' | 'danger';
  summaryAr: string;
  summaryEn: string;
  issues: AuditIssue[];
  hsCode?: string;
  correctDescriptionAr?: string;
  correctDescriptionEn?: string;
  totalValue?: string;
  currency?: string;
  importerName?: string;
  exporterName?: string;
  restrictionAuthorityAr?: string;
  restrictionAuthorityEn?: string;
}

export interface CarValuationResult {
  estimatedValue: number;
  estimatedDuties: number;
  currency: string;
  confidence: number;
  notesAr: string;
  notesEn: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  category?: 'invoice' | 'declaration' | 'certificate' | 'other';
  date: string;
  size: string;
  base64?: string;
  mimeType?: string;
}

export interface GeneralAuditResult {
  productName: string;
  hsCode: string;
  correctDescriptionAr?: string;
  correctDescriptionEn?: string;
  duties: string;
  documents: string[];
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
  circular?: string;
}

export interface CaseTimelineEvent {
  day: number;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export interface CasePrediction {
  probability: number;
  outcomeAr: string;
  outcomeEn: string;
}

export interface CaseReportResult {
  reportNumber: string;
  date: string;
  partyName: string;
  declarationNumber: string;
  violationTypeAr: string;
  violationTypeEn: string;
  goodsDescriptionAr: string;
  goodsDescriptionEn: string;
  estimatedValue: string;
  legalArticles: string[];
  issuingAuthorityAr: string;
  issuingAuthorityEn: string;
  actionTakenAr: string;
  actionTakenEn: string;
  deadlinesAr: string;
  deadlinesEn: string;
  summaryAr: string;
  summaryEn: string;
  proceduresAr: string[];
  proceduresEn: string[];
  suggestedPath: 'settlement' | 'objection' | 'consultation';
  clemencyLetterAr?: string;
  clemencyLetterEn?: string;
  legalResponseAr?: string;
  legalResponseEn?: string;
  // New strategic fields
  riskScore: number; // 0-100
  riskLevel: 'low' | 'medium' | 'high';
  riskReasonsAr: string[];
  riskReasonsEn: string[];
  predictions: CasePrediction[];
  timeline: CaseTimelineEvent[];
}

export interface ScannerError {
  type: 'common' | 'sensitive';
  field: string;
  descriptionAr: string;
  descriptionEn: string;
  suggestionAr?: string;
  suggestionEn?: string;
}

export interface ExtractedDocData {
  documentTypeAr: string;
  documentTypeEn: string;
  documentNumber: string;
  date: string;
  hsCode: string;
  correctDescriptionAr: string;
  correctDescriptionEn: string;
  totalValue: string;
  currency: string;
  originCountryAr: string;
  originCountryEn: string;
  exporterName: string;
  importerName: string;
  weight?: string;
  quantity?: string;
  // New fields for Full Intelligence Audit Protocol
  customsDuties?: string;
  serviceFees?: string;
  restrictionAuthorityAr?: string;
  restrictionAuthorityEn?: string;
  originPortAr?: string;
  originPortEn?: string;
  customsBrokerName?: string;
  destinationAr?: string;
  destinationEn?: string;
  declarationTypeAr?: string;
  declarationTypeEn?: string;
  portTypeAr?: string;
  portTypeEn?: string;
  exitCustomsAr?: string;
  exitCustomsEn?: string;
  violationClassificationAr?: string;
  violationClassificationEn?: string;
  complianceStatusAr?: string;
  complianceStatusEn?: string;
}

export interface ScannerResult {
  riskScore: number; // 0-100
  status: 'safe' | 'warning' | 'danger';
  errors: ScannerError[];
  summaryAr: string;
  summaryEn: string;
  extractedData?: ExtractedDocData[];
  // New strategic fields for Simulation
  rejectionProbability: number; // 0-100
  potentialRisksAr: string[];
  potentialRisksEn: string[];
}

export interface AnalyticsData {
  totalAudits: number;
  totalDuties: number;
  expectedSavings: number;
  accuracy: number;
  carAudits: number;
  otherAudits: number;
  docsAdded: number;
}

export interface Reminder {
  id: string;
  title: string;
  date: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
}

export interface DutyCalculatorResult {
  dutyRate: number;
  dutyAmount: number;
  vatRate: number;
  vatAmount: number;
  totalFees: number;
  currency: string;
  notesAr: string;
  notesEn: string;
}

export interface Notification {
  id: string;
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  type: 'info' | 'warning' | 'error' | 'success';
  date: string;
  read: boolean;
  relatedId?: string;
}

export interface Transaction {
  id: string;
  number: string;
  typeAr: string;
  typeEn: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'action_required';
  date: string;
  notesAr?: string;
  notesEn?: string;
  progress: number;
}
