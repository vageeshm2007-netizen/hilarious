# StudyForge AI - Notes-to-Quiz Generator

A multipage React web application that converts uploaded lecture notes or PDFs into interactive multiple-choice quizzes, flip flashcards, and a spaced repetition revision schedule using Google Gemini AI and Supabase.

## Features
- **Multipage Architecture**: Separate dedicated views for Uploading Notes (`/`), Study Sets Library (`/library`), Interactive Quiz & Flashcards (`/study/:id`), and Spaced Repetition Schedule (`/schedule`).
- **PDF & Text Parsing**: Client-side PDF text extraction via `pdfjs-dist`.
- **AI Generation**: Structured JSON output via Gemini API (`gemini-2.5-flash`).
- **Cloud Persistence**: Saves generated study sets and tracks spaced repetition progress in Supabase.

## Setup Instructions
1. Run `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase URL, Supabase Anon Key, and Gemini API Key.
3. Run the SQL inside `supabase_schema.sql` in your Supabase SQL Editor.
4. Start the development server with `npm run dev`.
