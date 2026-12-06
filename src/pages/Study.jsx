import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { HelpCircle, Layers, RotateCcw, ArrowLeft } from 'lucide-react';

export default function Study() {
  const { id } = useParams();
  const [studySet, setStudySet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('quiz');
  const [answers, setAnswers] = useState({});
  const [flipped, setFlipped] = useState({});

  useEffect(() => {
    async function fetchSet() {
      setLoading(true);
      const { data } = await supabase
        .from('study_sets')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        const selected = id ? data.find((item) => item.id === id) : data[0];
        setStudySet(selected || data[0]);
      }
      setLoading(false);
    }
    fetchSet();
  }, [id]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading study materials...</div>;

  if (!studySet) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600 mb-3">No study sets found.</p>
        <Link to="/" className="text-indigo-600 font-medium hover:underline">Upload notes to generate one &rarr;</Link>
      </div>
    );
  }

  const score = studySet.quiz.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-3xl mx-auto p-6 mt-2">
      <Link to="/library" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 mb-4">
        <ArrowLeft size={16} /> Back to Study Sets
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-5">{studySet.title}</h1>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-slate-200 pb-4">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('quiz')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition ${
              tab === 'quiz' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <HelpCircle size={18} />
            Quiz ({studySet.quiz.length})
          </button>
          <button
            onClick={() => setTab('flashcards')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition ${
              tab === 'flashcards' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Layers size={18} />
            Flashcards ({studySet.flashcards.length})
          </button>
        </div>

        {tab === 'quiz' && answeredCount > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg">
              Score: {score} / {studySet.quiz.length}
            </span>
            <button
              onClick={() => setAnswers({})}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        )}
      </div>

      {tab === 'quiz' ? (
        <div className="space-y-6">
          {studySet.quiz.map((q, qIdx) => (
            <div key={qIdx} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <p className="font-semibold text-slate-900 mb-4">{qIdx + 1}. {q.question}</p>
              <div className="space-y-2.5">
                {q.options.map((opt, oIdx) => {
                  const isSelected = answers[qIdx] === oIdx;
                  const isCorrect = q.correctIndex === oIdx;
                  let btnStyle = 'border-slate-200 hover:bg-slate-50 text-slate-700';

                  if (answers[qIdx] !== undefined) {
                    if (isCorrect) btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-medium';
                    else if (isSelected) btnStyle = 'bg-rose-50 border-rose-500 text-rose-900';
                  }

                  return (
                    <button
                      key={oIdx}
                      onClick={() => setAnswers({ ...answers, [qIdx]: oIdx })}
                      className={`w-full text-left p-3.5 border rounded-xl transition ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answers[qIdx] !== undefined && (
                <div className="mt-4 text-sm text-slate-700 bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <strong className="text-slate-900">Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {studySet.flashcards.map((card, idx) => (
            <div
              key={idx}
              onClick={() => setFlipped({ ...flipped, [idx]: !flipped[idx] })}
              className={`min-h-[12rem] p-6 rounded-2xl border-2 shadow-sm flex flex-col items-center justify-center text-center cursor-pointer transition ${
                flipped[idx]
                  ? 'bg-indigo-50/50 border-indigo-400'
                  : 'bg-white border-slate-200 hover:border-indigo-300'
              }`}
            >
              <span className="text-xs uppercase tracking-wider text-indigo-600 font-bold mb-2">
                {flipped[idx] ? 'Answer' : 'Term / Concept (Click to flip)'}
              </span>
              <p className="text-slate-800 font-medium leading-relaxed">
                {flipped[idx] ? card.back : card.front}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
