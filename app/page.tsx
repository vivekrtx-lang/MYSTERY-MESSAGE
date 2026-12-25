'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, ArrowRight, Send } from 'lucide-react';

const sampleMessages = [
  {
    title: 'Message from SecretAdmirer',
    content: 'Your recent web projects look super clean. Keep building!',
    received: '10 minutes ago',
  },
  {
    title: 'Message from MysteryGuest',
    content: 'What is one skill you want to master before the year ends?',
    received: '2 hours ago',
  },
  {
    title: 'Message from NightOwl',
    content: 'If you could build any app overnight with zero bugs, what would it be?',
    received: '1 day ago',
  },
];

export default function HomePage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [targetUsername, setTargetUsername] = useState('');
  const router = useRouter();

  // Har 4 second mein next sample message slide karo
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % sampleMessages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleGoToProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = targetUsername.trim();
    if (!cleaned) return;
    router.push(`/u/${cleaned}`);
  };

  const activeMessage = sampleMessages[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Navbar */}
      <nav className="w-full border-b border-slate-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Mystery <span className="text-cyan-400">Message</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className="px-4 py-2 text-sm text-slate-300 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold rounded-md transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="max-w-2xl space-y-6">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
            Dive into the World of{' '}
            <span className="text-cyan-400">Anonymous Feedback</span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg">
            True Feedback — where your identity remains a secret. Share your
            unique link and receive honest messages instantly.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/sign-up"
              className="flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-md transition"
            >
              Create Your Link
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-slate-900 border border-slate-700 hover:border-cyan-400 rounded-md font-medium transition"
            >
              Go to Dashboard
            </Link>
          </div>

          {/* Quick Username Search / Send a Message */}
          <form
            onSubmit={handleGoToProfile}
            className="w-full max-w-md mx-auto pt-4 flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              placeholder="Enter a username (e.g. vivek)"
              value={targetUsername}
              onChange={(e) => setTargetUsername(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-md text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={!targetUsername.trim()}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 border border-cyan-500/70 hover:bg-cyan-500 hover:text-slate-950 text-cyan-400 text-sm font-semibold rounded-md transition disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>

        {/* Auto-sliding Message Preview Card */}
        <div className="w-full max-w-md mt-14">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-left space-y-3 shadow-lg">
            <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold">
              <Mail className="h-4 w-4" />
              <span>{activeMessage.title}</span>
            </div>
            <p className="text-slate-100 text-base leading-relaxed">
              “{activeMessage.content}”
            </p>
            <p className="text-xs text-slate-500">{activeMessage.received}</p>
          </div>

          {/* Indicator Dots */}
          <div className="flex justify-center gap-2 mt-4">
            {sampleMessages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Show message ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIndex
                    ? 'w-6 bg-cyan-400'
                    : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © 2026 Mystery Message. All rights reserved.
      </footer>
    </div>
  );
}