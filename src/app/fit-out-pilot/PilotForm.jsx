"use client";

import { useRef, useState } from "react";
import LocalizedElement from "@/app/components/i18n/LocalizedElement";
import styles from "./PilotForm.module.css";

export default function PilotForm() {
  const [status, setStatus] = useState("idle");
  const pending = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    const form = event.currentTarget;
    setStatus("sending");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)),
      });
      if (!response.ok) throw new Error("Form submission failed");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      pending.current = false;
    }
  }

  return (
    <form method="post" action="/fit-out-pilot-form.html" onSubmit={submit} className={styles.form}>
      <input type="hidden" name="form-name" value="fit-out-pilot" />
      <input type="text" name="website" autoComplete="off" hidden />
      <label>
        <LocalizedElement as="span">Company name</LocalizedElement>
        <input name="company" autoComplete="organization" required maxLength={120} />
      </label>
      <label>
        <LocalizedElement as="span">Work email</LocalizedElement>
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label>
        <LocalizedElement as="span">Pilot scope</LocalizedElement>
        <textarea name="scope" required maxLength={1200} rows={5} />
      </label>
      <LocalizedElement as="button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send request"}
      </LocalizedElement>
      {status === "sent" && <LocalizedElement as="p" role="status">Your pilot request was received.</LocalizedElement>}
      {status === "error" && <LocalizedElement as="p" role="alert">Your request could not be sent. Please try again.</LocalizedElement>}
    </form>
  );
}
