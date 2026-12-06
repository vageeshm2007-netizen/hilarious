import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { generateStudyMaterials } from '../lib/gemini';
import { supabase } from '../lib/supabase';
import { FileText, Loader2, Sparkles, CheckCircle } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function Home() {
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);

    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let extractedText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          extractedText += content.items.map((item) => item.str).join(' ') + '\n';
        }
        setNotes(extractedText);
      } else {
        const text = await file.text();
        setNotes(text);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to extract text from file. Please try another file or paste text directly.');
    }
  };

  const handleGenerate = async () => {
    if (!notes.trim()) {
      alert('Please upload a PDF/TXT file or paste lecture notes first.');
      return;
    }

    setLoading(true);
    try {
      const generated = await generateStudyMaterials(notes);
      const { data, error } = await supabase
        .from('study_sets')
        .insert([generated])
        .select()
        .single();

      if (error) throw error;
      navigate(`/study/${data.id}`);
    } catch (err) {
      console.error(err);
      alert('Error generating study set. Verify your .env API keys and Supabase table setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 mt-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Turn Lecture Notes into Active Recall</h1>
        <p className="text-slate-600">
          Upload your lecture PDF or paste raw notes below to automatically generate a self-test quiz,
          flashcards, and a 14-day spaced repetition plan.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 cursor-pointer bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium px-4 py-2.5 rounded-xl border border-indigo-200 transition">
            <FileText size={18} />
            <span>Upload PDF or .TXT File</span>
            <input type="file" accept=".pdf,.txt" onChange={handleFileUpload} className="hidden" />
          </label>

          {fileName && (
            <span className="flex items-center gap-1.5 text-sm text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              <CheckCircle size={15} />
              Loaded: {fileName}
            </span>
          )}
        </div>

        <textarea
          rows={11}
          className="w-full p-4 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 mb-5"
          placeholder="Paste your lecture notes, textbook summary, or extracted PDF text here..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-sm transition disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
          {loading ? 'Analyzing Notes & Generating...' : 'Generate Quiz, Flashcards & Schedule'}
        </button>
      </div>
    </div>
  );
}
