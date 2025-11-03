import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });


export const generateColoringPage = async (theme: string): Promise<string> => {
    const prompt = `Színező oldal egy 6 év alatti gyermek számára, a téma: "${theme}". Az ábra nagyon egyszerű formákból álljon, vastag, merész fekete körvonalakkal, árnyékolás és szín nélkül. A háttér legyen teljesen fehér. A4-es álló formátum.`

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: prompt }],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
            return part.inlineData.data;
        }
    }

    throw new Error("Nem sikerült képet generálni.");
};

export const editImage = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
    const editPrompt = `A felhasználó kérése a kép módosítására: "${prompt}". A kép egy 6 év alatti gyermeknek készült színező oldal. Tartsd meg a vastag, fekete körvonalas, szín és árnyékolás nélküli stílust.`
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: mimeType,
                    },
                },
                { text: editPrompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
            return part.inlineData.data;
        }
    }
    
    throw new Error("Nem sikerült szerkeszteni a képet.");
};