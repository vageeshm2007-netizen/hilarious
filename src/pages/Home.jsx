import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { generateStudySet } from "../lib/gemini";
import { supabase } from "../lib/supabase";

export default function Home() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);

  const extractTextFromFile = async (file) => {
    const lowerName = file.name.toLowerCase();

    if (
      file.type.startsWith("text/") ||
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".md") ||
      lowerName.endsWith(".csv") ||
      lowerName.endsWith(".json")
    ) {
      return await file.text();
    }

    if (file.type === "application/pdf" || lowerName.endsWith(".pdf")) {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const pages = [];

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item) => item.str).join(" ");
          pages.push(pageText);
        }

        const extracted = pages.join("\n\n").replace(/\s+/g, " ").trim();
        if (extracted) return extracted;
      } catch {
        // Fallback below if pdfjs-dist is not installed or fails
      }

      const raw = await file.text();
      return raw.replace(/[^\x20-\x7E\n]/g, " ").replace(/\s{2,}/g, " ").trim();
    }

    return await file.text();
  };

  const runGeneration = async (sourceText, uploadedName = "") => {
    const cleanedText = (sourceText || "").trim();
    if (!cleanedText) {
      alert("Please upload a PDF/TXT file or paste lecture notes first.");
      return;
    }

    setLoading(true);
    try {
      const generated = await generateStudySet(cleanedText, uploadedName);

      const { data, error } = await supabase
        .from("study_sets")
        .insert([
          {
            title: generated?.title || uploadedName || "Untitled Study Set",
            notes: cleanedText,
            quiz: generated?.quiz || [],
            flashcards: generated?.flashcards || [],
            schedule: generated?.schedule || [],
          },
        ])
        .select()
        .single();

      if (error) throw error;

      navigate(`/study/${data.id}`);
    } catch (err) {
      console.error("Generation error:", err);
      alert(err?.message || "Failed to generate study set. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setLoading(true);

    try {
      const extractedText = await extractTextFromFile(file);
      if (!extractedText.trim()) {
        setLoading(false);
        alert("No readable text could be extracted from this file. Try another file or paste notes.");
        return;
      }

      setNotes(extractedText);
      await runGeneration(extractedText, file.name);
    } catch (err) {
      console.error("File read error:", err);
      setLoading(false);
      alert("Could not read the selected file.");
    } finally {
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await runGeneration(notes, fileName);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">
          Turn Lecture Notes into Quizzes &amp; Flashcards
        </h1>
        <p className="mt-2 text-slate-600">
          Upload your lecture PDF, TXT, or notes file to extract text and automatically generate a
          self-test quiz, flashcards, and a 14-day spaced repetition plan.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              <span>Upload PDF or .TXT File</span>
              <input
                type="file"
                accept=".pdf,.txt,.md,.csv,text/plain,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {fileName && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
                Loaded: {fileName}
              </span>
            )}
          </div>

          <textarea
            rows={8}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paste your lecture notes, textbook summary, or extracted PDF text here..."
            className="mt-4 w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-indigo-950 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
          >
            {loading ? "Extracting & Generating..." : "Generate Quiz, Flashcards & Schedule"}
          </button>
        </form>
      </main>
    </div>
  );
}