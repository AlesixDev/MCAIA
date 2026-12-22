"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft } from "lucide-react";

import { Mood } from "@/lib/reactions";
import { useSessionContext } from "@/lib/session-context";
import { AuthForm } from "@/components/auth/auth-form";
import { Doorkeeper } from "@/components/auth/doorkeeper";
import { PixelWaves } from "@/components/creature/pixel-waves";

export default function Page() {
  const { profile, pending, error, setError, login, register } = useSessionContext();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [mood, setMood] = useState<Mood>("calm");

  const signedIn = Boolean(profile);
  const reply: Mood = error ? "refusing" : mood;

  useEffect(() => {
    if (!signedIn) {
      return;
    }

    router.replace("/");
  }, [router, signedIn]);

  function changeMood(next: Mood) {
    setMood(next);

    // Going back to a field means trying again.
    if (next !== "calm" && error) {
      setError(null);
    }
  }

  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-surface px-4 py-16">
      <div className="absolute inset-0 -z-10">
        <PixelWaves excited={pending} />
      </div>

      <Link
        href="/"
        className="absolute left-4 top-4 flex h-9 items-center gap-2 rounded-lg px-3 text-[13.5px] text-muted transition-colors hover:bg-surface-sunken hover:text-body"
      >
        <ArrowLeft size={15} />
        Back to MCAIA
      </Link>

      <motion.div
        initial={reduced ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6, bounce: 0.2 }}
        className="grid w-full max-w-[400px] justify-items-center"
      >
        <Doorkeeper mood={pending ? "thinking" : reply} />

        <div className="w-full rounded-xl bg-surface-raised p-6 shadow-panel ring-1 ring-line sm:p-7">
          <AuthForm
            pending={pending}
            error={error}
            onModeChange={() => setError(null)}
            onMood={changeMood}
            onSubmit={(mode, credentials) =>
              mode === "login" ? login(credentials) : register(credentials)
            }
          />
        </div>
      </motion.div>
    </main>
  );
}
