// src/lib/classNames.js
export function classNames(...parts) {
  return parts.filter(Boolean).join(" ");
}
