'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import axios, { AxiosError } from 'axios';
import { Loader2, Sparkles, Send } from 'lucide-react';

const initialMessageString =
  "What's your favorite movie?||Do you have any pets?||What's your dream job?";

function SendMessageForm() {
  const params = useParams<{ username: string }>();
  const username = params.username;

  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const [suggestedMessages, setSuggestedMessages] = useState<string[]>(
    initialMessageString.split('||')
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Anonymous message bhejna
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      setErrorMessage('Message must be at least 5 characters long');
      return;
    }

    setIsLoading(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      const response = await axios.post('/api/send-message', {
        username,
        content,
      });
      setStatusMessage(response.data.message || 'Message sent successfully!');
      setContent('');
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      setErrorMessage(
        axiosError.response?.data.message ?? 'Failed to send message'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // AI se naye message suggestions laana
  const fetchSuggestedMessages = async () => {
    setIsSuggestLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/suggest-message', {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch suggestions');
      }
      const text = await response.text();
      const parsed = text
        .split('||')
        .map((msg) => msg.trim())
        .filter(Boolean);

      if (parsed.length > 0) {
        setSuggestedMessages(parsed);
      }
    } catch {
      setErrorMessage('Could not load AI suggestions. Please try again.');
    } finally {
      setIsSuggestLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-12">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Heading */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Public Profile Link
          </h1>
          <p className="text-slate-400 text-sm">
            Send an anonymous message to{' '}
            <span className="text-cyan-400 font-semibold">@{username}</span>
          </p>
        </div>

        {/* Message Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
        >
          <textarea
            rows={4}
            placeholder="Write your anonymous message here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-md focus:outline-none focus:border-cyan-400 text-sm resize-none"
          />

          {errorMessage && (
            <p className="text-sm text-red-400">{errorMessage}</p>
          )}
          {statusMessage && (
            <p className="text-sm text-green-400">{statusMessage}</p>
          )}

          <button
            type="submit"
            disabled={isLoading || !content.trim()}
            className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-md transition flex justify-center items-center gap-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send It
              </>
            )}
          </button>
        </form>

        {/* AI Suggestions Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Suggested Messages</h2>
            <button
              type="button"
              onClick={fetchSuggestedMessages}
              disabled={isSuggestLoading}
              className="flex items-center gap-2 px-4 py-2 bg-slate-950 border border-slate-700 hover:border-cyan-400 rounded-md text-xs font-medium transition disabled:opacity-60"
            >
              {isSuggestLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              )}
              Suggest Messages
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Click on any message below to select it.
          </p>

          <div className="space-y-3">
            {suggestedMessages.map((message, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setContent(message)}
                className="w-full text-left px-4 py-3 bg-slate-950 border border-slate-800 hover:border-cyan-400 rounded-md text-sm text-slate-200 transition"
              >
                {message}
              </button>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="text-center pt-4 space-y-3 border-t border-slate-800">
          <p className="text-slate-400 text-sm">Get Your Own Message Board</p>
          <Link
            href="/sign-up"
            className="inline-block px-6 py-2.5 bg-slate-900 border border-slate-700 hover:border-cyan-400 rounded-md text-sm font-semibold transition"
          >
            Create Your Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PublicProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <SendMessageForm />
    </Suspense>
  );
}