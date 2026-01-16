import express from 'express';
import cors from 'cors';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Helper function to clean and parse JSON
function cleanAndParseJSON(rawText) {
  const cleaned = rawText
    .replace(/```json\s*/g, '')
    .replace(/```\s*/g, '')
    .trim();
  
  try {
    return JSON.parse(cleaned);
  } catch (error) {
    // Try to extract JSON from the text
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw error;
  }
}

// Extract text from PDF
async function extractTextFromPDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    throw new Error('Failed to extract text from PDF: ' + error.message);
  }
}

// Analyze resume using OpenAI
async function analyzeResume(resumeText, jobDescription) {
  const prompt = `
You are an expert resume evaluator. Given a resume and a job description, your task is to:
1. Analyze the resume against the job description.
2. Identify key strengths and weaknesses.
3. Provide actionable feedback to improve the resume.
Respond **professionally and directly** — do not narrate your steps, avoid saying "Let's analyze..." or similar. Just give the analysis. The analysis should be concise and actionable. Also tell if the resume is relevant to the job description or not.

Your response should be in JSON format with the following structure:
{
  "relevance_score": "<score out of 10>",
  "missing_keywords": ["<keyword1>", "<keyword2>", "..."],
  "suggestions": ["<suggestion1>", "<suggestion2>", "..."]
}

Only return valid JSON — no extra explanations.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Using GPT-4o-mini for cost-effectiveness, can change to "gpt-4o" for better results
      messages: [
        {
          role: "system",
          content: "You are an expert resume evaluator. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0,
      response_format: { type: "json_object" } // Request JSON response format
    });

    const text = completion.choices[0].message.content;
    return cleanAndParseJSON(text);
  } catch (error) {
    throw new Error('AI analysis failed: ' + error.message);
  }
}

// API Routes
app.post('/api/analyze', upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'jobDescription', maxCount: 1 }
]), async (req, res) => {
  try {
    if (!req.files || !req.files.resume || !req.files.jobDescription) {
      return res.status(400).json({ 
        error: 'Both resume (PDF) and job description files are required' 
      });
    }

    const resumeFile = req.files.resume[0];
    const jdFile = req.files.jobDescription[0];

    // Validate file types
    if (resumeFile.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'Resume must be a PDF file' });
    }

    // Extract text from PDF
    const resumeText = await extractTextFromPDF(resumeFile.buffer);
    
    // Read job description text
    const jobDescription = jdFile.buffer.toString('utf-8');

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from PDF' });
    }

    if (!jobDescription || jobDescription.trim().length === 0) {
      return res.status(400).json({ error: 'Job description file is empty' });
    }

    // Analyze resume
    const analysis = await analyzeResume(resumeText, jobDescription);

    res.json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ 
      error: 'Analysis failed', 
      message: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Resume Analyzer API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
