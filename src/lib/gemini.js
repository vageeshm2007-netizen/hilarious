import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export async function generateStudyMaterials(notesText) {
  const today = new Date().toISOString().split('T')[0];
  const prompt = `Analyze the following lecture notes and generate:
  1. A concise, descriptive title for the lecture notes.
  2. 5 multiple-choice quiz questions with 4 options each, the 0-based index of the correct option, and a brief explanation for why it is correct.
  3. 5 study flashcards (front: key concept/question, back: clear definition/answer).
  4. A 4-step spaced repetition revision schedule starting today (${today}) at intervals: Day 1, Day 3, Day 7, and Day 14, with calculated YYYY-MM-DD dates and specific actionable review tasks for each day.

  Lecture Notes:
  ${notesText}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          quiz: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING },
              },
              required: ['front', 'back'],
            },
          },
          schedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dayLabel: { type: Type.STRING },
                date: { type: Type.STRING },
                task: { type: Type.STRING },
                completed: { type: Type.BOOLEAN },
              },
              required: ['dayLabel', 'date', 'task', 'completed'],
            },
          },
        },
        required: ['title', 'quiz', 'flashcards', 'schedule'],
      },
    },
  });

  return JSON.parse(response.text);
}
