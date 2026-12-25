'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import axios, { AxiosError } from 'axios';
import { Loader2, RefreshCw, Copy, Check, LogOut } from 'lucide-react';
import { User } from 'next-auth';

interface Message {
  _id: string;
  content: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);
  const [acceptMessages, setAcceptMessages] = useState(true);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const { data: session, status } = useSession();

  // Accept messages ka current status DB se laao
  const fetchAcceptMessage = useCallback(async () => {
    setIsSwitchLoading(true);
    try {
      const response = await axios.get('/api/accept-message');
      setAcceptMessages(response.data.isAcceptingMessages);
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      setStatusMessage(
        axiosError.response?.data.message ?? 'Failed to fetch message settings'
      );
    } finally {
      setIsSwitchLoading(false);
    }
  }, []);

  // Saare anonymous messages DB se laao
  const fetchMessages = useCallback(async (refresh = false) => {
    setIsLoading(true);
    setStatusMessage('');
    try {
      const response = await axios.get('/api/get-message');
      setMessages(response.data.messages || []);
      if (refresh) {
        setStatusMessage('Showing latest messages');
      }
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      if (axiosError.response?.status === 404) {
        setMessages([]);
      } else {
        setStatusMessage(
          axiosError.response?.data.message ?? 'Failed to fetch messages'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session || !session.user) return;
    fetchMessages();
    fetchAcceptMessage();
  }, [session, fetchAcceptMessage, fetchMessages]);

  // Accept Messages toggle ON/OFF
  const handleSwitchChange = async () => {
    const newValue = !acceptMessages;
    setIsSwitchLoading(true);
    setStatusMessage('');
    try {
      const response = await axios.post('/api/accept-message', {
        acceptMessages: newValue,
      });
      setAcceptMessages(newValue);
      setStatusMessage(response.data.message);
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      setStatusMessage(
        axiosError.response?.data.message ?? 'Failed to update setting'
      );
    } finally {
      setIsSwitchLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex justify-center items-center">
        <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!session || !session.user) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex justify-center items-center">
        <p className="text-slate-400">Please sign in to view your dashboard.</p>
      </div>
    );
  }

  const { username } = session.user as User;
  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.host}`
      : '';
  const profileUrl = `${baseUrl}/u/${username}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">User Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">
              Welcome back, <span className="text-cyan-400">{username}</span>
            </p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/sign-in' })}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-700 hover:border-red-500 text-sm rounded-md transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {/* Shareable Link */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Copy Your Unique Link</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={profileUrl}
              readOnly
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-md text-slate-300 text-sm"
            />
            <button
              onClick={copyToClipboard}
              className="flex items-center justify-center gap-2 px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-md transition text-sm"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        </div>

        {/* Toggle & Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={handleSwitchChange}
            disabled={isSwitchLoading}
            className="flex items-center gap-3 px-4 py-2 bg-slate-900 border border-slate-700 rounded-md text-sm"
          >
            <span
              className={`h-3 w-3 rounded-full ${
                acceptMessages ? 'bg-green-400' : 'bg-red-400'
              }`}
            />
            <span>
              Accept Messages:{' '}
              <strong>{acceptMessages ? 'ON' : 'OFF'}</strong>
            </span>
          </button>

          <button
            onClick={() => fetchMessages(true)}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-700 hover:border-cyan-400 rounded-md text-sm transition"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh Messages
          </button>
        </div>

        {statusMessage && (
          <p className="text-sm text-cyan-400">{statusMessage}</p>
        )}

        {/* Messages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {messages.length > 0 ? (
            messages.map((message) => (
              <div
                key={message._id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <p className="text-slate-100 text-base leading-relaxed">
                  {message.content}
                </p>
                <span className="text-xs text-slate-500">
                  {new Date(message.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-sm">
              No messages to display yet. Share your link to receive anonymous
              messages!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}