import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Calendar, CheckCircle2, Circle } from 'lucide-react';

export default function Schedule() {
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSchedules();
  }, []);

  async function loadSchedules() {
    setLoading(true);
    const { data } = await supabase
      .from('study_sets')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setSets(data);
    setLoading(false);
  }

  async function toggleTask(setId, taskIndex) {
    const targetSet = sets.find((s) => s.id === setId);
    const updatedSchedule = targetSet.schedule.map((item, idx) =>
      idx === taskIndex ? { ...item, completed: !item.completed } : item
    );

    setSets(sets.map((s) => (s.id === setId ? { ...s, schedule: updatedSchedule } : s)));

    await supabase
      .from('study_sets')
      .update({ schedule: updatedSchedule })
      .eq('id', setId);
  }

  return (
    <div className="max-w-3xl mx-auto p-6 mt-4">
      <h1 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-2">
        <Calendar className="text-indigo-600" /> Spaced Repetition Revision Schedule
      </h1>
      <p className="text-slate-600 mb-6">
        Combat the forgetting curve by reviewing each study set on Day 1, Day 3, Day 7, and Day 14.
      </p>

      {loading ? (
        <p className="text-slate-500">Loading schedule...</p>
      ) : sets.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-slate-500 mb-3">No revision schedules available yet.</p>
          <Link to="/" className="text-indigo-600 font-medium hover:underline">Upload notes to generate a plan &rarr;</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {sets.map((set) => (
            <div key={set.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg text-slate-900">{set.title}</h2>
                <Link to={`/study/${set.id}`} className="text-sm text-indigo-600 font-medium hover:underline">
                  Practice Now &rarr;
                </Link>
              </div>
              <div className="space-y-2.5">
                {set.schedule.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => toggleTask(set.id, idx)}
                    className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="text-emerald-600 shrink-0" size={20} />
                    ) : (
                      <Circle className="text-slate-400 shrink-0" size={20} />
                    )}
                    <div>
                      <span className="font-semibold text-indigo-600 mr-2">
                        {item.dayLabel} ({item.date}):
                      </span>
                      <span className={item.completed ? 'line-through text-slate-400' : 'text-slate-700'}>
                        {item.task}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
