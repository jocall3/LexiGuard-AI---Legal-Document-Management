
import { GoogleGenAI } from "@google/genai";

const getAI = () => {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const explainClause = async (clause: string) => {
    const ai = getAI();
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Explain this legal clause in simple, plain English for a non-lawyer: "${clause}"`,
    });
    return response.text;
};

export const auditCompliance = async (documentContent: string, ruleTemplate: string) => {
    const ai = getAI();
    const prompt = `Task: ${ruleTemplate}\n\nDocument Content Snippet:\n${documentContent}\n\nReturn findings as a JSON object with: { "compliant": boolean, "findings": string[], "recommendations": string[] }`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
    });
    
    try {
        return JSON.parse(response.text || '{}');
    } catch (e) {
        return { error: "Failed to parse AI response" };
    }
};

export const summarizeDocument = async (content: string, length: 'short' | 'long' = 'short') => {
    const ai = getAI();
    const prompt = `Summarize this legal document. Length: ${length}. Focus on key liabilities and obligations.\n\nContent:\n${content}`;
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
    });
    return response.text;
};

export const compareDocuments = async (doc1: string, doc2: string) => {
    const ai = getAI();
    const prompt = `Compare these two document versions. Highlight major changes, deleted clauses, or updated liabilities.\n\nDoc 1:\n${doc1}\n\nDoc 2:\n${doc2}`;
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
    });
    return response.text;
};

export const assessRisks = async (content: string) => {
    const ai = getAI();
    const prompt = `Perform a high-level risk assessment on this document. Categorize risks as Legal, Financial, or Operational. Suggest mitigations.\n\nContent:\n${content}`;
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
    });
    return response.text;
};
