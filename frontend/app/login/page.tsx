"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft } from "lucide-react";

import { useSessionContext } from "@/lib/session-context";
import { AuthForm } from "@/components/auth/auth-form";
import { Mark } from "@/components/auth/mark";
import { PixelWaves } from "@/components/creature/pixel-waves";

export default function Page() {
  const { profile, pending, error, setError, login, register } = useSessionContext();
  const router = useRouter();
  const reduced = useReducedMotion();

  const signedIn = Boolean(profile);

  useEffect(() => {
    if (!signedIn) {
      return;
    }

    router.replace("/");
  }, [router, signedIn]);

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
        className="w-full max-w-[400px] rounded-xl bg-surface-raised p-6 shadow-panel ring-1 ring-line sm:p-7"
      >
        <Mark busy={pending} />

        <AuthForm
          pending={pending}
          error={error}
          onModeChange={() => setError(null)}
          onSubmit={(mode, credentials) =>
            mode === "login" ? login(credentials) : register(credentials)
          }
        />
      </motion.div>
    </main>
  );
}
