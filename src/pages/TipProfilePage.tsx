import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Flame, Loader2 } from 'lucide-react';
import { ProfileRenderer } from '../components/ProfileRenderer';
import { TipModal } from '../components/TipModal';
import type { UserProfile } from '../types';

export const TipProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);

  const fetchProfile = useCallback(async () => {
    if (!username) return;
    try {
      const res = await fetch(`/api/profile/${encodeURIComponent(username)}`);
      if (!res.ok) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { profile: UserProfile };
      setProfile(data.profile);
      setNotFound(false);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-400">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="mesh-bg flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-zinc-400">
          <Flame className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-white">Creator not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          No ForxFuel page exists for <span className="font-mono text-zinc-200">@{username}</span>.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950 hover:bg-emerald-400"
        >
          Back to ForxFuel
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <ProfileRenderer profile={profile} onTipClick={() => setTipOpen(true)} />

      <div className="pointer-events-none fixed bottom-4 right-4 z-30">
        <Link
          to="/"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-zinc-950/80 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 backdrop-blur-md transition hover:border-emerald-500/40 hover:text-white"
        >
          <Flame className="h-3.5 w-3.5 text-emerald-400" />
          ForxFuel
        </Link>
      </div>

      <TipModal
        profile={profile}
        isOpen={tipOpen}
        onClose={() => setTipOpen(false)}
        onTipSuccess={fetchProfile}
      />
    </div>
  );
};
