
export enum DocumentStatus {
    DRAFT = 'Draft',
    PENDING_REVIEW = 'Pending Review',
    APPROVED = 'Approved',
    REJECTED = 'Rejected',
    ACTIVE = 'Active',
    ARCHIVED = 'Archived',
    EXPIRED = 'Expired'
}

export enum DocumentCategory {
    CONTRACT = 'Contract',
    POLICY = 'Policy',
    REGULATION = 'Regulation',
    AGREEMENT = 'Agreement',
    LEGAL_OPINION = 'Legal Opinion',
    NDA = 'Non-Disclosure Agreement',
    PRIVACY = 'Privacy Policy'
}

export enum UserRole {
    ADMIN = 'Admin',
    LEGAL_COUNSEL = 'Legal Counsel',
    COMPLIANCE_OFFICER = 'Compliance Officer',
    EDITOR = 'Editor',
    VIEWER = 'Viewer'
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    isActive: boolean;
    permissions: string[];
}

export interface DocumentVersion {
    version: number;
    filePath: string;
    uploadedBy: string;
    uploadedAt: string;
    changesSummary?: string;
    isCurrent: boolean;
}

export interface Comment {
    id: string;
    userId: string;
    userName: string;
    timestamp: string;
    content: string;
    resolvedAt?: string;
    resolvedBy?: string;
}

export interface ComplianceRule {
    id: string;
    name: string;
    description: string;
    category: DocumentCategory | 'All';
    severity: 'High' | 'Medium' | 'Low';
    isActive: boolean;
    aiPromptTemplate: string;
}

export interface ComplianceCheckResult {
    ruleId: string;
    ruleName: string;
    status: 'Compliant' | 'Non-Compliant' | 'Pending';
    findings: string[];
    suggestedRemediation?: string[];
    checkedAt: string;
    checkedBy: string;
}

export interface WorkflowStep {
    id: string;
    state: string;
    completedBy?: string;
    completedAt?: string;
    notes?: string;
}

export interface Document {
    id: string;
    title: string;
    type: DocumentCategory;
    lastUpdated: string;
    status: DocumentStatus;
    versions: DocumentVersion[];
    currentVersionId: number;
    comments: Comment[];
    tags: string[];
    ownerId: string;
    creationDate: string;
    effectiveDate?: string;
    expiryDate?: string;
    metadata: Record<string, any>;
    isConfidential: boolean;
    workflowHistory: WorkflowStep[];
    complianceCheckResults: ComplianceCheckResult[];
}

export interface Notification {
    id: string;
    message: string;
    type: 'Update' | 'Alert' | 'System';
    read: boolean;
    timestamp: string;
    documentId?: string;
}
