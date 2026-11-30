import { useEffect } from "react";

export default function useSearchDebounce(draft, committed, onCommit) {
  useEffect(() => {
    if (draft === committed) return;
    const timer = setTimeout(() => onCommit(draft.trim()), 450);
    return () => clearTimeout(timer);
  }, [draft, committed, onCommit]);
}
