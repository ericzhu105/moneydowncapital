"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  translateText,
  type Language,
} from "@/lib/i18n";

const STORAGE_KEY = "moneydown:language";
const TRANSLATED_ATTRIBUTES = ["alt", "aria-label", "placeholder", "title"] as const;
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE"]);

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (source: string, values?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

type AttributeSnapshot = Partial<Record<(typeof TRANSLATED_ATTRIBUTES)[number], string>>;

function afterReactCommit(callback: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout: 750 });
    return () => window.cancelIdleCallback(id);
  }

  const id = window.setTimeout(callback, 150);
  return () => window.clearTimeout(id);
}

function canTranslateText(node: Text): boolean {
  const parent = node.parentElement;
  return Boolean(parent && !SKIP_TAGS.has(parent.tagName));
}

function syncDocumentLanguage(language: Language) {
  const root = document.documentElement;
  root.lang = language === "he" ? "he" : "en";
  root.dir = language === "he" ? "rtl" : "ltr";
  root.dataset.language = language;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [language, setLanguageState] = useState<Language>("en");
  const languageRef = useRef<Language>("en");
  const originalText = useRef(new Map<Text, string>());
  const translatedText = useRef(new Map<Text, string>());
  const originalAttributes = useRef(new Map<Element, AttributeSnapshot>());
  const translatedAttributes = useRef(new Map<Element, AttributeSnapshot>());
  const originalTitle = useRef<string | null>(null);
  const translatedTitle = useRef<string | null>(null);
  const cancelPendingMutationTranslation = useRef<(() => void) | null>(null);
  const fadeTimer = useRef<number | null>(null);

  const translateTextNode = useCallback((node: Text, target: Language) => {
    if (!canTranslateText(node)) return;

    const lastTranslation = translatedText.current.get(node);
    const current = node.nodeValue ?? "";
    if (!originalText.current.has(node) || (lastTranslation !== undefined && current !== lastTranslation)) {
      originalText.current.set(node, current);
    }

    const original = originalText.current.get(node) ?? current;
    const next = translateText(original, target);
    translatedText.current.set(node, next);
    if (current !== next) node.nodeValue = next;
  }, []);

  const translateElement = useCallback((element: Element, target: Language) => {
    if (SKIP_TAGS.has(element.tagName)) return;

    const originals = originalAttributes.current.get(element) ?? {};
    const outputs = translatedAttributes.current.get(element) ?? {};

    for (const attribute of TRANSLATED_ATTRIBUTES) {
      if (!element.hasAttribute(attribute)) continue;
      const current = element.getAttribute(attribute) ?? "";
      if (!(attribute in originals) || (outputs[attribute] !== undefined && current !== outputs[attribute])) {
        originals[attribute] = current;
      }
      const next = translateText(originals[attribute] ?? current, target);
      outputs[attribute] = next;
      if (current !== next) element.setAttribute(attribute, next);
    }

    originalAttributes.current.set(element, originals);
    translatedAttributes.current.set(element, outputs);
  }, []);

  const translateSubtree = useCallback(
    (root: Node, target: Language) => {
      if (root.nodeType === Node.TEXT_NODE) {
        translateTextNode(root as Text, target);
        return;
      }
      if (!(root instanceof Element) && root !== document.body) return;

      if (root instanceof Element) translateElement(root, target);

      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      );
      let node = walker.nextNode();
      while (node) {
        if (node.nodeType === Node.TEXT_NODE) {
          translateTextNode(node as Text, target);
        } else {
          translateElement(node as Element, target);
        }
        node = walker.nextNode();
      }
    },
    [translateElement, translateTextNode],
  );

  const applyLanguage = useCallback(
    (target: Language) => {
      languageRef.current = target;
      syncDocumentLanguage(target);

      if (originalTitle.current === null) originalTitle.current = document.title;
      const nextTitle = translateText(originalTitle.current, target);
      translatedTitle.current = nextTitle;
      document.title = nextTitle;
      translateSubtree(document.body, target);
      document.documentElement.dataset.i18nReady = "true";
    },
    [translateSubtree],
  );

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const initial: Language = stored === "he" ? "he" : "en";
    return afterReactCommit(() => {
      setLanguageState(initial);
      applyLanguage(initial);
    });
  }, [applyLanguage]);

  useEffect(() => {
    return afterReactCommit(() => {
      const current = document.title;
      if (current !== translatedTitle.current) originalTitle.current = current;
      applyLanguage(languageRef.current);
    });
  }, [applyLanguage, pathname]);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      cancelPendingMutationTranslation.current?.();

      // React can insert a streamed route before hydrating it. Translating that
      // DOM in the observer's microtask creates a server/client text mismatch.
      // An idle callback runs only once React's current work has settled.
      cancelPendingMutationTranslation.current = afterReactCommit(() => {
        cancelPendingMutationTranslation.current = null;
        translateSubtree(document.body, languageRef.current);
      });
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATED_ATTRIBUTES],
    });
    return () => {
      observer.disconnect();
      cancelPendingMutationTranslation.current?.();
      cancelPendingMutationTranslation.current = null;
      if (fadeTimer.current !== null) {
        window.clearTimeout(fadeTimer.current);
        fadeTimer.current = null;
      }
    };
  }, [translateElement, translateSubtree, translateTextNode]);

  // The language swap rewrites every text node and flips LTR/RTL at once, which
  // snaps the whole page. Crossfade instead: dim the page, do the swap while
  // it's hidden, then fade it back in so the reflow never shows.
  const FADE_MS = 190;

  const setLanguage = useCallback(
    (target: Language) => {
      window.localStorage.setItem(STORAGE_KEY, target);

      const root = document.documentElement;
      const reduceMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        setLanguageState(target);
        applyLanguage(target);
        return;
      }

      if (fadeTimer.current !== null) window.clearTimeout(fadeTimer.current);

      // Fade out. The toggle's own state updates now so the knob reacts, but the
      // heavy DOM/text/dir swap waits until the page is fully dimmed.
      root.dataset.langSwitching = "true";
      setLanguageState(target);

      fadeTimer.current = window.setTimeout(() => {
        fadeTimer.current = null;
        applyLanguage(target);
        // Next frame, drop the attribute so the freshly-swapped page fades in.
        window.requestAnimationFrame(() => {
          delete root.dataset.langSwitching;
        });
      }, FADE_MS);
    },
    [applyLanguage],
  );

  const toggleLanguage = useCallback(() => {
    setLanguage(languageRef.current === "he" ? "en" : "he");
  }, [setLanguage]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t: (source, values) => translateText(source, language, values),
    }),
    [language, setLanguage, toggleLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
