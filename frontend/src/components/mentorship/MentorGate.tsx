"use client";

import { UniversityGate } from "../UniversityGate";

/** Менторство — только для почты ГУАП. */
export function MentorGate({ children }: { children: React.ReactNode }) {
  return <UniversityGate what="участвовать в менторстве">{children}</UniversityGate>;
}
