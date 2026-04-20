import { Link } from 'react-router-dom';
import { Icon } from '../components/ui';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

export default function Landing() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/scriptorium" replace />;
  }

  return (
    <div className="min-h-screen bg-(--neutral) text-(--tertiary)">
      <main className="max-w-6xl mx-auto px-6 py-20">
        <header className="flex items-center justify-between mb-16">
          <div>
            <p className="text-[10px] tracking-[0.35em] uppercase font-black font-['Space_Grotesk'] text-(--primary)">
              The Archivist
            </p>
            <h1 className="text-5xl md:text-7xl font-['Newsreader'] mt-3 leading-none">
              Build your
              <span className="italic text-(--primary)"> Study Archive</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="px-6 py-3 rounded-full border border-(--line) text-[11px] tracking-[0.2em] uppercase font-black font-['Space_Grotesk'] hover:border-(--primary) transition-colors"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="px-6 py-3 rounded-full bg-(--tertiary) text-(--neutral) text-[11px] tracking-[0.2em] uppercase font-black font-['Space_Grotesk']"
            >
              Get Started
            </Link>
          </div>
        </header>

        <section className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: 'menu_book', title: 'Studies', text: 'Capture each subject with clear progress and structure.' },
            { icon: 'assignment', title: 'Labours', text: 'Turn topics into manageable tasks and due dates.' },
            { icon: 'event_note', title: 'Review', text: 'Revisit completed work before it fades from memory.' },
          ].map((feature) => (
            <article
              key={feature.title}
              className="rounded-3xl border border-(--line) bg-(--line)/10 p-8"
            >
              <Icon name={feature.icon} className="text-(--primary) mb-4" />
              <h2 className="font-['Newsreader'] text-3xl mb-2">{feature.title}</h2>
              <p className="text-sm text-(--tertiary)/70">{feature.text}</p>
            </article>
          ))}
        </section>

        <div className="md:hidden flex gap-3">
          <Link
            to="/login"
            className="flex-1 text-center px-6 py-3 rounded-full border border-(--line) text-[11px] tracking-[0.2em] uppercase font-black font-['Space_Grotesk']"
          >
            Log In
          </Link>
          <Link
            to="/signup"
            className="flex-1 text-center px-6 py-3 rounded-full bg-(--tertiary) text-(--neutral) text-[11px] tracking-[0.2em] uppercase font-black font-['Space_Grotesk']"
          >
            Sign Up
          </Link>
        </div>
      </main>
    </div>
  );
}
