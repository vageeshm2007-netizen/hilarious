import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { BookOpen, Trash2, ArrowRight, PlusCircle } from 'lucide-react';

export default function Library() {
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudySets();
  }, []);

  async function fetchStudySets() {
    setLoading(true);
    const { data, error } = await supabase
      .from('study_sets')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setSets(data);
    setLoading(false);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this study set?')) return;
    await supabase.from('study_sets').delete().eq('id', id);
    setSets(sets.filter((s) => s.id !== id));
  }

  return (
    <div className="max-w-4xl mx-auto p-6 mt-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Study Sets</h1>
          <p className="text-slate-600 text-sm">Select a saved set to practice quizzes or review flashcards.</p>
        </div>
        <Link
          to="/"
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl"
        >
          <PlusCircle size={16} />
          <span>New Set</span>
        </Link>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading study sets...</p>
      ) : sets.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <BookOpen className="mx-auto text-slate-400 mb-3" size={36} />
          <h2 className="font-semibold text-slate-800 mb-1">No study sets yet</h2>
          <p className="text-slate-500 text-sm mb-4">Upload lecture notes to create your first quiz and flashcard deck.</p>
          <Link to="/" className="text-indigo-600 font-medium hover:underline">
            Go to Upload Notes &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sets.map((set) => (
            <div key={set.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h2 className="font-bold text-lg text-slate-800 line-clamp-2">{set.title}</h2>
                  <button
                    onClick={() => handleDelete(set.id)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    title="Delete study set"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <p className="text-xs text-slate-400 mb-4">
                  Created {new Date(set.created_at).toLocaleDateString()} &bull; {set.quiz.length} Questions &bull; {set.flashcards.length} Flashcards
                </p>
              </div>

              <Link
                to={`/study/${set.id}`}
                className="flex items-center justify-center gap-2 w-full bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-800 font-medium py-2.5 rounded-xl transition"
              >
                <span>Open Study Set</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
