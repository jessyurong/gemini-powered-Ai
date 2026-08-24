const { GoogleGenerativeAI } = require('@google/generative-ai');
const { DEPARTMENT_INFO } = require('../data/departmentInfo');

const generateResponse = async (userMessage) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return `[Mock AI Response]: You said "${userMessage}". (Please set a valid GEMINI_API_KEY in backend/.env)`;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash-lite',
      systemInstruction: DEPARTMENT_INFO,
    });

    const result = await model.generateContent(userMessage);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.warn('Gemini 3.5 Flash-Lite call failed, trying gemini-3.6-flash:', error.message);
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const fallbackModel = genAI.getGenerativeModel({
        model: 'gemini-3.6-flash',
        systemInstruction: DEPARTMENT_INFO,
      });
      const result = await fallbackModel.generateContent(userMessage);
      const response = await result.response;
      return response.text();
    } catch (fallbackError) {
      console.error('Gemini API Error:', fallbackError);
      throw new Error('Failed to generate response from Gemini API: ' + fallbackError.message);
    }
  }
};

module.exports = { generateResponse };