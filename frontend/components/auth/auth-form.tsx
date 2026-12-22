"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Credentials } from "@/lib/auth";
import { Mood } from "@/lib/reactions";
import { Field } from "@/components/auth/field";

export type Mode = "login" | "register";

const copy = {
  login: {
    title: "Welcome back",
    text: "Your models and animations are waiting.",
    action: "Sign in",
    question: "New here?",
    other: "Create an account",
  },
  register: {
    title: "Create your account",
    text: "Keep your models and animations together.",
    action: "Create account",
    question: "Already have an account?",
    other: "Sign in",
  },
};

const ease = { duration: 0.24, ease: [0.16, 1, 0.3, 1] } as const;

export function AuthForm({
  pending,
  error,
  onModeChange,
  onMood,
  onSubmit,
}: {
  pending: boolean;
  error: string | null;
  onModeChange: () => void;
  onMood: (mood: Mood) => void;
  onSubmit: (mode: Mode, credentials: Credentials) => Promise<boolean>;
}) {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { title, text, action, question, other } = copy[mode];

  function switchMode() {
    setMode(mode === "login" ? "register" : "login");
    onModeChange();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();

    const done = await onSubmit(mode, {
      email,
      password,
      username: mode === "register" ? username : undefined,
    });

    if (!done) {
      return;
    }

    setPassword("");
  }

  return (
    <form onSubmit={submit} onBlur={() => onMood("calm")} className="grid gap-4">
      <div className="pb-1 text-center">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.03em]">{title}</h1>
        <p className="mt-1 text-[14px] text-muted">{text}</p>
      </div>

      <Field
        label="Email"
        type="email"
        value={email}
        required
        autoComplete="email"
        placeholder="you@example.com"
        onFocus={() => onMood("reading")}
        onChange={setEmail}
      />

      <AnimatePresence initial={false}>
        {mode === "register" ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? undefined : { opacity: 0, height: 0 }}
            transition={ease}
            className="-mx-1 px-1 [overflow:clip] [overflow-clip-margin:4px]"
          >
            <Field
              label="Username"
              value={username}
              required
              minLength={3}
              maxLength={24}
              autoComplete="username"
              placeholder="blockhead"
              onFocus={() => onMood("reading")}
              onChange={setUsername}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Field
        label="Password"
        type="password"
        value={password}
        required
        minLength={8}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        hint={mode === "register" ? "At least 8 characters." : undefined}
        onFocus={() => onMood("hiding")}
        onChange={setPassword}
      />

      {error ? (
        <motion.p
          key={error}
          role="alert"
          initial={reduced ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={ease}
          className="rounded-sm bg-bad/10 px-3.5 py-2.5 text-[13px] text-bad"
        >
          {error}
        </motion.p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 h-11 rounded-lg bg-accent text-[14.5px] font-semibold text-accent-foreground transition active:scale-[0.98] hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "One moment…" : action}
      </button>

      <p className="text-center text-[13px] text-muted">
        {question}{" "}
        <button
          type="button"
          onClick={switchMode}
          className="font-medium text-body underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-body"
        >
          {other}
        </button>
      </p>
    </form>
  );
}
