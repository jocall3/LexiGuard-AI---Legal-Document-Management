
import React, { useState, useEffect, useMemo } from 'react';
import { 
    Document, User, Notification, ComplianceRule, 
    DocumentStatus, DocumentCategory 
} from './types';
import { 
    mockUsers, generateMockDocs, initialComplianceRules, 
    initialNotifications, generateId 
} from './mockData';
import { 
    FileText, Shield, Scale, AlertTriangle, 
    Bell, Settings, Upload, Search, 
    MoreVertical, Info, Comparison, Zap
} from 'lucide-react';
import * as aiService from './services/gemini';

const App: React.FC = () => {
    const [docs, setDocs] = useState<Document[]>(generateMockDocs(15));
    const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
    const [rules, setRules] = useState<ComplianceRule[]>(initialComplianceRules);
    const [currentUser] = useState<User>(mockUsers[0]);
    
    // UI States
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
    const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
    const [aiTask, setAiTask] = useState<'summarize' | 'risk' | 'explain' | 'audit' | 'compare' | null>(null);
    const [aiResult, setAiResult] = useState<string | null>(null);
    const [isLoadingAI, setIsLoadingAI] = useState(false);

    // Filtered Docs
    const filteredDocs = useMemo(() => {
        return docs.filter(d => 
            d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [docs, searchQuery]);

    const handleAIOperation = async (task: typeof aiTask) => {
        if (!selectedDoc && task !== 'explain') return;
        setAiTask(task);
        setIsLoadingAI(true);
        setAiResult(null);
        
        const dummyContent = `Document Title: ${selectedDoc?.title}\nThis is mock content for AI processing. Liability limited to $1,000. Termination requires 15 days notice. All disputes handled in Delaware court. Data processed via external vendors. Confidentiality lasts 3 years post-termination.`;

        try {
            let result;
            switch (task) {
                case 'summarize': result = await aiService.summarizeDocument(dummyContent); break;
                case 'risk': result = await aiService.assessRisks(dummyContent); break;
                case 'audit': 
                    const auditData = await aiService.auditCompliance(dummyContent, rules[0].aiPromptTemplate);
                    result = JSON.stringify(auditData, null, 2);
                    break;
                case 'compare': result = await aiService.compareDocuments(dummyContent, "V2 Version: Liability increased to $5,000. Notice changed to 30 days."); break;
                default: result = "Please enter a clause in the detail view for explanation.";
            }
            setAiResult(result || "No response from AI.");
        } catch (e) {
            setAiResult("Error calling Gemini API. Please check your key.");
        } finally {
            setIsLoadingAI(false);
        }
    };

    return (
        <div className="flex h-screen bg-slate-950 font-sans text-slate-200">
            {/* Sidebar */}
            <aside className="w-64 border-r border-slate-800 bg-slate-900 flex flex-col">
                <div className="p-6 border-b border-slate-800 flex items-center space-x-2">
                    <div className="p-2 bg-blue-600 rounded-lg">
                        <Shield size={24} className="text-white" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">LexiGuard <span className="text-blue-500">AI</span></span>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <button className="w-full flex items-center space-x-3 px-4 py-2.5 bg-blue-600/10 text-blue-400 rounded-lg border border-blue-600/20">
                        <FileText size={18} />
                        <span className="font-medium">Repository</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-slate-400 rounded-lg">
                        <Zap size={18} />
                        <span>Workflows</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-slate-400 rounded-lg">
                        <Scale size={18} />
                        <span>Compliance Rules</span>
                    </button>
                </nav>
                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center space-x-3 p-2">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold uppercase">
                            {currentUser.name.charAt(0)}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium truncate">{currentUser.name}</p>
                            <p className="text-xs text-slate-500 truncate">{currentUser.role}</p>
                        </div>
                        <Settings size={16} className="text-slate-500 cursor-pointer hover:text-slate-300" />
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center justify-between px-8">
                    <div className="flex-1 max-w-xl relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input 
                            type="text" 
                            placeholder="Search documents, clauses, or tags..." 
                            className="w-full bg-slate-800 border-slate-700 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="relative cursor-pointer hover:bg-slate-800 p-2 rounded-lg transition-colors">
                            <Bell size={20} />
                            {notifications.some(n => !n.read) && (
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-900"></span>
                            )}
                        </div>
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 shadow-lg shadow-blue-900/20 transition-all">
                            <Upload size={16} />
                            <span>Upload New</span>
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-8">
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <h1 className="text-2xl font-bold mb-1">Document Repository</h1>
                            <p className="text-slate-500 text-sm">Managing {docs.length} active legal files</p>
                        </div>
                        <div className="flex space-x-2">
                            <button onClick={() => handleAIOperation('summarize')} disabled={!selectedDoc} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs rounded border border-slate-700 flex items-center space-x-2 transition-colors">
                                < Zap size={14} className="text-yellow-400" />
                                <span>AI Summarize</span>
                            </button>
                            <button onClick={() => handleAIOperation('risk')} disabled={!selectedDoc} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs rounded border border-slate-700 flex items-center space-x-2 transition-colors">
                                < AlertTriangle size={14} className="text-red-400" />
                                <span>AI Risk Check</span>
                            </button>
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-800/50 text-slate-400 uppercase text-[11px] font-bold tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Confidential</th>
                                    <th className="px-6 py-4">Last Updated</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {filteredDocs.map((doc) => (
                                    <tr 
                                        key={doc.id} 
                                        className={`hover:bg-slate-800/50 transition-colors cursor-pointer ${selectedDoc?.id === doc.id ? 'bg-blue-900/10' : ''}`}
                                        onClick={() => setSelectedDoc(doc)}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-slate-800 rounded text-blue-400">
                                                    <FileText size={16} />
                                                </div>
                                                <span className="font-semibold">{doc.title}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-400">{doc.type}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tight ${
                                                doc.status === DocumentStatus.ACTIVE ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                                doc.status === DocumentStatus.DRAFT ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                                            }`}>
                                                {doc.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-400">
                                            {doc.isConfidential ? <Shield size={14} className="text-red-500" /> : <span className="text-slate-600">Public</span>}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">{new Date(doc.lastUpdated).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-slate-500 hover:text-slate-200">
                                                <MoreVertical size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* AI Assistant Drawer */}
            {(aiTask || isLoadingAI) && (
                <div className="w-[400px] border-l border-slate-800 bg-slate-900 flex flex-col animate-fade-in shadow-2xl z-50">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                            <Zap size={20} className="text-blue-500" />
                            <h2 className="font-bold text-lg uppercase tracking-tight">AI Insights</h2>
                        </div>
                        <button onClick={() => { setAiTask(null); setAiResult(null); }} className="text-slate-500 hover:text-white">✕</button>
                    </div>
                    <div className="flex-1 p-6 overflow-auto">
                        {isLoadingAI ? (
                            <div className="flex flex-col items-center justify-center h-full space-y-4">
                                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                <p className="text-sm text-slate-400 animate-pulse">Gemini is thinking...</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Task: {aiTask?.toUpperCase()}</h3>
                                    <div className="prose prose-invert prose-sm">
                                        <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                                            {aiResult}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <button onClick={() => handleAIOperation('summarize')} className="p-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-[10px] font-bold uppercase tracking-wider text-center transition-colors">Regenerate</button>
                                    <button className="p-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-[10px] font-bold uppercase tracking-wider text-center transition-colors">Add to Report</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;
