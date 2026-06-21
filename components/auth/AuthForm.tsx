"use client";

import { useActionState } from "react";
import Link from "next/link";
import { type AuthState, loginAction, signupAction } from "@/app/actions/auth";
import { OAuthButtons } from "@/components/auth/OAuthButtons";

interface AuthFormProps {
  mode: "login" | "signup";
}

const COPY = {
  login: {
    title: "Welcome back",
    submit: "Log in",
    pending: "Logging in…",
    altText: "Don't have an account?",
    altHref: "/signup",
    altLink: "Sign up",
  },
  signup: {
    title: "Create your account",
    submit: "Sign up",
    pending: "Creating account…",
    altText: "Already have an account?",
    altHref: "/login",
    altLink: "Log in",
  },
} as const;

export function AuthForm({ mode }: AuthFormProps) {
  const action = mode === "login" ? loginAction : signupAction;
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(
    action,
    undefined,
  );
  const copy = COPY[mode];

  return (
    <div className="w-full max-w-sm rounded-2xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-neutral-900">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">{copy.title}</h1>

      <form action={formAction} className="flex flex-col gap-4" noValidate>
        {mode === "signup" && (
          <>
            <Field
              label="Display name"
              name="displayName"
              type="text"
              autoComplete="name"
              placeholder="Ada Lovelace"
              required
            />
            <Field
              label="Username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="ada"
              required
            />
          </>
        )}

        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder="••••••••"
          required
        />

        {state?.error && (
          <p
            role="alert"
            className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
          >
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? copy.pending : copy.submit}
        </button>
      </form>

      <OAuthButtons />

      <p className="mt-6 text-center text-sm text-neutral-500">
        {copy.altText}{" "}
        <Link
          href={copy.altHref}
          className="font-medium text-blue-600 hover:underline"
        >
          {copy.altLink}
        </Link>
      </p>
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  type: string;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
}

function Field({ label, name, ...rest }: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-neutral-700 dark:text-neutral-300">
        {label}
      </span>
      <input
        name={name}
        {...rest}
        className="rounded-lg border border-black/15 bg-white px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/15 dark:bg-neutral-950"
      />
    </label>
  );
}
