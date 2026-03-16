import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getAiInstance = () => ai;

export const customerSupportChatStream = async (message: string, history: { role: string; parts: { text: string }[] }[] = [], context?: string, files?: { base64: string; mimeType: string }[]) => {
  const parts: any[] = [{ text: message }];
  
  if (files && files.length > 0) {
    files.forEach(file => {
      parts.unshift({
        inlineData: {
          data: file.base64,
          mimeType: file.mimeType,
        }
      });
    });
  }

  return ai.models.generateContentStream({
    model: "gemini-3-flash-preview",
    contents: [
      ...history,
      { role: "user", parts }
    ],
    config: {
      systemInstruction: `You are a helpful AI Customs Consultant (مستشار جمركي) for 'VisionGate'. 
      You help users with customs procedures, HS code classification, document requirements, and general inquiries.
      Respond in the language the user speaks (Arabic or English). 
      Keep your answers concise, professional, and accurate.
      
      ${context ? `Here is the context of the user's current documents and files in the app:
      ${context}` : ""}
      
      If the user provides a document, analyze it thoroughly and provide a detailed report or summary as part of your response.
      
      If you don't know something, suggest contacting a human expert.`,
    },
  });
};

export const customerSupportChat = async (message: string, history: { role: string; parts: { text: string }[] }[] = [], context?: string, files?: { base64: string; mimeType: string }[]) => {
  const parts: any[] = [{ text: message }];
  
  if (files && files.length > 0) {
    files.forEach(file => {
      parts.unshift({
        inlineData: {
          data: file.base64,
          mimeType: file.mimeType,
        }
      });
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      ...history,
      { role: "user", parts }
    ],
    config: {
      systemInstruction: `You are a helpful AI Customs Consultant (مستشار جمركي) for 'VisionGate'. 
      You help users with customs procedures, HS code classification, document requirements, and general inquiries.
      Respond in the language the user speaks (Arabic or English). 
      Keep your answers concise, professional, and accurate.
      
      ${context ? `Here is the context of the user's current documents and files in the app:
      ${context}` : ""}
      
      If the user provides a document, analyze it thoroughly and provide a detailed report or summary as part of your response.
      
      If you don't know something, suggest contacting a human expert.`,
    },
  });

  return response.text;
};

export const generateSpeech = async (text: string, language: 'ar' | 'en' = 'ar') => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly and professionally: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: language === 'ar' ? 'Kore' : 'Zephyr' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio;
};

export const analyzeCustomsDocument = async (base64Data: string, mimeType: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Analyze this customs document (Invoice, Bill of Lading, or Declaration) using the 'Full Intelligence Audit Protocol'. 
            Extract and verify:
            1. HS Code (Tariff Heading) and technical description.
            2. Total Value, Currency, and potential under-invoicing risks.
            3. Importer, Exporter, and Origin/Destination details.
            4. Compliance with restriction authorities (e.g., permits needed).
            5. Identify any forensic errors or missing fields.
            Provide a risk score (0-100) and overall status ('safe', 'warning', 'danger').
            Provide a summary and a list of issues with severity levels in both Arabic and English.`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskScore: { type: Type.NUMBER },
          status: { type: Type.STRING, description: "safe, warning, danger" },
          summaryAr: { type: Type.STRING },
          summaryEn: { type: Type.STRING },
          hsCode: { type: Type.STRING },
          correctDescriptionAr: { type: Type.STRING },
          correctDescriptionEn: { type: Type.STRING },
          totalValue: { type: Type.STRING },
          currency: { type: Type.STRING },
          importerName: { type: Type.STRING },
          exporterName: { type: Type.STRING },
          restrictionAuthorityAr: { type: Type.STRING },
          restrictionAuthorityEn: { type: Type.STRING },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                severity: { type: Type.STRING, description: "low, medium, high" },
                field: { type: Type.STRING, description: "The field name this issue refers to (e.g., hsCode, totalValue, importerName, exporterName, restrictionAuthority)" },
                descriptionAr: { type: Type.STRING },
                descriptionEn: { type: Type.STRING },
                suggestionAr: { type: Type.STRING },
                suggestionEn: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const estimateCarValue = async (carDetails: any) => {
  const detailsString = typeof carDetails === 'string' ? carDetails : JSON.stringify(carDetails);
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Estimate the market value and customs duties for this car in the Middle East region (specifically Dubai Customs logic). Provide the response in JSON format. Details: ${detailsString}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          date: { type: Type.STRING },
          brand: { type: Type.STRING },
          model: { type: Type.STRING },
          year: { type: Type.NUMBER },
          cifCalculation: { type: Type.STRING },
          totalCif: { type: Type.STRING },
          yearsDiff: { type: Type.NUMBER },
          depreciationRate: { type: Type.NUMBER },
          customsDuty: { type: Type.STRING },
          vat: { type: Type.STRING },
          totalDuties: { type: Type.STRING },
          notesAr: { type: Type.STRING },
          notesEn: { type: Type.STRING },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const generalCustomsAudit = async (query: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Perform a customs audit for this query: "${query}". Provide classification (HS Code), estimated duties (Customs + VAT), required documents, confidence level, and risk level. Response must be in JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          hsCode: { type: Type.STRING },
          correctDescriptionAr: { type: Type.STRING },
          correctDescriptionEn: { type: Type.STRING },
          duties: { type: Type.STRING },
          documents: { type: Type.ARRAY, items: { type: Type.STRING } },
          confidence: { type: Type.NUMBER },
          riskLevel: { type: Type.STRING, description: "low, medium, high" },
          circular: { type: Type.STRING },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeCustomsCaseDocument = async (base64Data: string, mimeType: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Analyze this customs seizure report (محضر ضبط) or warning. Extract key information: report number, date, party name, declaration number, violation type, goods description, estimated value, legal articles, issuing authority, action taken, and deadlines. 
            
            Strategic Analysis:
            1. Risk Assessment: Provide a risk score (0-100), risk level (low, medium, high), and specific reasons for this risk.
            2. AI Prediction: Predict the most likely outcomes with probabilities (e.g., 60% Fine, 30% Amendment, 10% Investigation).
            3. Case Timeline: Generate a realistic timeline of events (Day 0, Day 10, Day 30, etc.) based on standard legal procedures.
            
            Provide a summary and suggested legal path (settlement, objection, or consultation) in both Arabic and English. Also, provide a draft of a 'Clemency Letter' (رسالة استرحام) addressed to Dubai Customs and a 'Legal Response' (رد قانوني) aimed at reducing the fine.`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reportNumber: { type: Type.STRING },
          date: { type: Type.STRING },
          partyName: { type: Type.STRING },
          declarationNumber: { type: Type.STRING },
          violationTypeAr: { type: Type.STRING },
          violationTypeEn: { type: Type.STRING },
          goodsDescriptionAr: { type: Type.STRING },
          goodsDescriptionEn: { type: Type.STRING },
          estimatedValue: { type: Type.STRING },
          legalArticles: { type: Type.ARRAY, items: { type: Type.STRING } },
          issuingAuthorityAr: { type: Type.STRING },
          issuingAuthorityEn: { type: Type.STRING },
          actionTakenAr: { type: Type.STRING },
          actionTakenEn: { type: Type.STRING },
          deadlinesAr: { type: Type.STRING },
          deadlinesEn: { type: Type.STRING },
          summaryAr: { type: Type.STRING },
          summaryEn: { type: Type.STRING },
          proceduresAr: { type: Type.ARRAY, items: { type: Type.STRING } },
          proceduresEn: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedPath: { type: Type.STRING, description: "settlement, objection, consultation" },
          clemencyLetterAr: { type: Type.STRING },
          clemencyLetterEn: { type: Type.STRING },
          legalResponseAr: { type: Type.STRING },
          legalResponseEn: { type: Type.STRING },
          // New strategic fields
          riskScore: { type: Type.NUMBER },
          riskLevel: { type: Type.STRING, description: "low, medium, high" },
          riskReasonsAr: { type: Type.ARRAY, items: { type: Type.STRING } },
          riskReasonsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
          predictions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                probability: { type: Type.NUMBER },
                outcomeAr: { type: Type.STRING },
                outcomeEn: { type: Type.STRING },
              }
            }
          },
          timeline: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.NUMBER },
                labelAr: { type: Type.STRING },
                labelEn: { type: Type.STRING },
                descriptionAr: { type: Type.STRING },
                descriptionEn: { type: Type.STRING },
              }
            }
          }
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const scanCustomsDeclarationDocuments = async (files: { base64: string; mimeType: string }[]) => {
  const parts = files.map(f => ({
    inlineData: {
      data: f.base64,
      mimeType: f.mimeType,
    },
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          ...parts,
          {
            text: `Scan these customs declaration documents (Invoice, Bill of Lading, Exit Certificate, Customs Declaration, etc.) with 100% accuracy using the 'Full Intelligence Audit Protocol'. 
            Your task is to:
            1. Extract all key information from each document, including:
               - Tariff Heading (بند التعرفة/HS Code), Description, Value, Customs Duties, Service Fees.
               - Importer, Exporter, Customs Broker Name.
               - Restriction Authority (جهة القيد), Origin Port (جهة القدوم), Final Destination (جهة المقصد).
               - Declaration Number, Date, Declaration Type, Port Type, Exit Customs.
            2. Cross-Audit Engine:
               - Detect Restriction Evasion: Match goods description with 'Restriction Authority' (e.g., Ministry of Health, Defense) and check for required permits or evasion attempts.
               - Detect Financial Manipulation: Compare invoice value with the global 'Tariff Heading' to detect under-invoicing or over-invoicing.
            3. Declaration Simulation:
               - Predict the probability of the declaration being rejected by customs (0-100%).
               - Identify potential risks that a customs inspector might flag.
            4. Identify any errors, missing fields, or compliance risks.
            5. Provide a violation classification (تصنيف المخالفة) if any issues are detected.
            6. Provide a risk score (0-100) and overall status ('safe', 'warning', 'danger').
            7. Provide a concise summary in both Arabic and English.
            
            Response must be in JSON format matching the provided schema.`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskScore: { type: Type.NUMBER },
          status: { type: Type.STRING, description: "safe, warning, danger" },
          summaryAr: { type: Type.STRING },
          summaryEn: { type: Type.STRING },
          rejectionProbability: { type: Type.NUMBER },
          potentialRisksAr: { type: Type.ARRAY, items: { type: Type.STRING } },
          potentialRisksEn: { type: Type.ARRAY, items: { type: Type.STRING } },
          extractedData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                documentTypeAr: { type: Type.STRING },
                documentTypeEn: { type: Type.STRING },
                documentNumber: { type: Type.STRING },
                date: { type: Type.STRING },
                hsCode: { type: Type.STRING },
                correctDescriptionAr: { type: Type.STRING },
                correctDescriptionEn: { type: Type.STRING },
                totalValue: { type: Type.STRING },
                currency: { type: Type.STRING },
                originCountryAr: { type: Type.STRING },
                originCountryEn: { type: Type.STRING },
                exporterName: { type: Type.STRING },
                importerName: { type: Type.STRING },
                weight: { type: Type.STRING },
                quantity: { type: Type.STRING },
                customsDuties: { type: Type.STRING },
                serviceFees: { type: Type.STRING },
                restrictionAuthorityAr: { type: Type.STRING },
                restrictionAuthorityEn: { type: Type.STRING },
                originPortAr: { type: Type.STRING },
                originPortEn: { type: Type.STRING },
                customsBrokerName: { type: Type.STRING },
                destinationAr: { type: Type.STRING },
                destinationEn: { type: Type.STRING },
                declarationTypeAr: { type: Type.STRING },
                declarationTypeEn: { type: Type.STRING },
                portTypeAr: { type: Type.STRING },
                portTypeEn: { type: Type.STRING },
                exitCustomsAr: { type: Type.STRING },
                exitCustomsEn: { type: Type.STRING },
                violationClassificationAr: { type: Type.STRING },
                violationClassificationEn: { type: Type.STRING },
                complianceStatusAr: { type: Type.STRING },
                complianceStatusEn: { type: Type.STRING },
              },
            },
          },
          errors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "common, sensitive" },
                field: { type: Type.STRING },
                descriptionAr: { type: Type.STRING },
                descriptionEn: { type: Type.STRING },
                suggestionAr: { type: Type.STRING },
                suggestionEn: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeCustomsCaseExplanation = async (explanation: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this customs case explanation: "${explanation}". 
    Provide a legal response based on:
    1. Customs policies and procedures.
    2. The GCC Unified Customs Law (قانون الجمارك الموحد لمجلس التعاون الخليجي).
    
    The response should include:
    - Legal analysis of the situation.
    - Relevant articles from the GCC Unified Law.
    - Recommended legal actions or steps.
    - Potential penalties or outcomes.
    - A draft of a "Clemency Letter" (رسالة استرحام) addressed to Dubai Customs or relevant authority.
    - A "Legal Response" (رد قانوني) aimed at reducing the penalty or customs fine based on legal justifications.
    
    Provide the response in both Arabic and English in a structured JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysisAr: { type: Type.STRING },
          analysisEn: { type: Type.STRING },
          legalArticles: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendationsAr: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendationsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
          penaltiesAr: { type: Type.STRING },
          penaltiesEn: { type: Type.STRING },
          clemencyLetterAr: { type: Type.STRING, description: "Draft of a clemency letter in Arabic" },
          clemencyLetterEn: { type: Type.STRING, description: "Draft of a clemency letter in English" },
          legalResponseAr: { type: Type.STRING, description: "Legal response for fine reduction in Arabic" },
          legalResponseEn: { type: Type.STRING, description: "Legal response for fine reduction in English" },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const getGlossaryDefinition = async (term: string, language: 'ar' | 'en' = 'ar') => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Define the customs term "${term}" in ${language === 'ar' ? 'Arabic' : 'English'}. 
    Provide:
    1. A clear definition.
    2. Importance in customs procedures.
    3. A practical example of its use.
    Return the result as a JSON object with keys: term, definition, importance, example.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          definition: { type: Type.STRING },
          importance: { type: Type.STRING },
          example: { type: Type.STRING },
        },
        required: ["term", "definition", "importance", "example"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
};
