import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Upload, Library, Calendar } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();

  const navLinkClass = (path) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
    }`;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
          <BookOpen size={24} />
          <span>StudyForge AI</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link to="/" className={navLinkClass('/')}>
            <Upload size={16} />
            <span>Upload Notes</span>
          </Link>
          <Link to="/library" className={navLinkClass('/library')}>
            <Library size={16} />
            <span>My Study Sets</span>
          </Link>
          <Link to="/schedule" className={navLinkClass('/schedule')}>
            <Calendar size={16} />
            <span>Revision Schedule</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
