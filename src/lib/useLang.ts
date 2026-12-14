"use client";
import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "@/content/types";
import { track } from "./analytics";

// The chosen code language is shared by every code panel on the site and remembered.
const KEY = "as_lang";
const EV = "as-lang";
let mem: Lang = "python";

function read(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "python" || v === "java" || v === "c") return v;
  } catch {
    /* storage blocked: fall back to memory */
  }
  return mem;
}

function subscribe(cb: () => void) {
  window.addEventListener(EV, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EV, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, read, () => "python" as Lang);
  const setLang = useCallback((l: Lang) => {
    mem = l;
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EV));
    track("lang_select", { lang: l });
  }, []);
  return [lang, setLang] as const;
}
