"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function format(iso: string, mode: "time" | "smart") {
  const date = new Date(iso);
  const today = date.toDateString() === new Date().toDateString();

  if (mode === "time" || today) {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function LocalTime({
  iso,
  mode = "time",
  className,
}: {
  iso: string;
  mode?: "time" | "smart"; 
  className?: string;
}) {
  const label = useSyncExternalStore(
    subscribe,
    () => format(iso, mode),
    () => "",
  );

  return (
    <time dateTime={iso} className={className}>
      {label}
    </time>
  );
}