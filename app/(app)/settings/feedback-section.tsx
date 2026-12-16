"use client";

import { useId, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBug, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { theme } from "@/lib/lib";

// Same Formspree form as the Aerial Coach project
const FEEDBACK_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_FEEDBACK_ENDPOINT ?? "https://formspree.io/f/mljrdqoz";

type Tone = "idle" | "success" | "error";

const TONE_CLASS: Record<Tone, string> = {
  idle: "border-slate-200 bg-slate-50 text-slate-600",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  error: "border-red-200 bg-red-50 text-red-700",
};

const FeedbackSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState<Tone>("idle");
  const id = useId();
  const panelId = `${id}-panel`;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage("");
    setTone("idle");

    const data = new FormData(form);
    data.set("page", window.location.href);

    try {
      setIsSubmitting(true);
      const res = await fetch(FEEDBACK_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!res.ok) throw new Error("Submission failed");
      form.reset();
      setTone("success");
      setMessage("Thanks for the feedback. We received it.");
    } catch {
      setTone("error");
      setMessage("Unable to send feedback right now. Please try again shortly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby={`${id}-h`} className={theme.card}>
      <h2 id={`${id}-h`} className="text-base font-semibold">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((v) => !v)}
          className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl text-left transition hover:text-rose-600 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-rose-300"
        >
          <span className="flex items-center gap-2">
            <FontAwesomeIcon icon={faBug} />
            Report a bug or suggestion
          </span>
          <FontAwesomeIcon
            icon={faChevronDown}
            className={`transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </h2>

      <div id={panelId} hidden={!isOpen}>
        <form className="mt-3 flex flex-col gap-3" onSubmit={handleSubmit}>
          <label htmlFor={`${id}-type`} className="text-sm font-medium">Type</label>
          <select id={`${id}-type`} name="feedbackType" required className={theme.input}>
            <option value="bug">Bug report</option>
            <option value="suggestion">Suggestion</option>
          </select>

          <label htmlFor={`${id}-email`} className="text-sm font-medium">Email (optional)</label>
          <input
            id={`${id}-email`}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="reader@example.com"
            className={theme.input}
          />

          <label htmlFor={`${id}-message`} className="text-sm font-medium">Details</label>
          <textarea
            id={`${id}-message`}
            name="message"
            required
            placeholder="Tell us what happened or what you'd like to see."
            className={`${theme.input} min-h-28`}
          />

          <input type="hidden" name="_subject" value="Reader Ambiance feedback" />

          {message && (
            <p role="status" className={`rounded-xl border px-3 py-2 text-xs ${TONE_CLASS[tone]}`}>
              {message}
            </p>
          )}

          <button type="submit" disabled={isSubmitting} className={`${theme.button} disabled:cursor-not-allowed disabled:opacity-60`}>
            {isSubmitting ? "Sending…" : "Send feedback"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default FeedbackSection;
