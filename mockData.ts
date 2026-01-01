
import { Document, User, UserRole, DocumentCategory, DocumentStatus, ComplianceRule, Notification } from './types';

export const generateId = () => Math.random().toString(36).substring(2, 11);

export const mockUsers: User[] = [
    { id: 'u1', name: 'Alexander Wright', email: 'a.wright@lexi.legal', role: UserRole.ADMIN, isActive: true, permissions: ['all'] },
    { id: 'u2', name: 'Sarah Jenkins', email: 's.jenkins@lexi.legal', role: UserRole.LEGAL_COUNSEL, isActive: true, permissions: ['edit', 'view'] },
    { id: 'u3', name: 'Robert Chen', email: 'r.chen@lexi.legal', role: UserRole.COMPLIANCE_OFFICER, isActive: true, permissions: ['audit', 'view'] },
    { id: 'u4', name: 'Emily Davis', email: 'e.davis@lexi.legal', role: UserRole.VIEWER, isActive: true, permissions: ['view'] },
];

export const initialComplianceRules: ComplianceRule[] = [
    {
        id: 'r1',
        name: 'GDPR Clause Audit',
        description: 'Verify adherence to GDPR Article 28 data processing requirements.',
        category: DocumentCategory.CONTRACT,
        severity: 'High',
        isActive: true,
        aiPromptTemplate: 'Analyze the document for GDPR Article 28 compliance. Look for data processor responsibilities and security measures.'
    },
    {
        id: 'r2',
        name: 'Standard Termination Notice',
        description: 'Ensure a minimum 30-day notice period for termination without cause.',
        category: DocumentCategory.AGREEMENT,
        severity: 'Medium',
        isActive: true,
        aiPromptTemplate: 'Examine the termination clause. Does it mandate at least 30 days notice for termination without cause?'
    }
];

export const generateMockDocs = (count: number): Document[] => {
    const types = Object.values(DocumentCategory);
    const statuses = Object.values(DocumentStatus);
    
    return Array.from({ length: count }).map((_, i) => ({
        id: `doc-${i + 1}`,
        title: `Master ${types[i % types.length]} ${i + 101}`,
        type: types[i % types.length],
        lastUpdated: new Date().toISOString(),
        status: statuses[i % statuses.length],
        currentVersionId: 1,
        versions: [{
            version: 1,
            filePath: '#',
            uploadedBy: 'Alexander Wright',
            uploadedAt: new Date().toISOString(),
            isCurrent: true
        }],
        comments: [],
        tags: ['Legal', 'Standard', i % 2 === 0 ? 'Urgent' : 'Draft'],
        ownerId: mockUsers[i % mockUsers.length].id,
        creationDate: '2023-10-01',
        metadata: { department: 'Corporate' },
        isConfidential: i % 3 === 0,
        workflowHistory: [],
        complianceCheckResults: []
    }));
};

export const initialNotifications: Notification[] = [
    { id: 'n1', message: 'Master Agreement 101 requires legal review.', type: 'Alert', read: false, timestamp: new Date().toISOString() },
    { id: 'n2', message: 'New version of Privacy Policy uploaded.', type: 'Update', read: true, timestamp: new Date().toISOString() },
];
