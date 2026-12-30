import {
  type CaptureRecord,
  addCapture,
  deleteCapture,
  listCaptures,
  subscribe,
} from "@/lib/localStore";
import { useCallback, useEffect, useState } from "react";

export interface UseLocalCapturesResult {
  captures: CaptureRecord[];
  add: (record: CaptureRecord) => void;
  remove: (id: string) => void;
}

/** Reactive view over the device-local capture store. */
export function useLocalCaptures(): UseLocalCapturesResult {
  const [captures, setCaptures] = useState<CaptureRecord[]>(listCaptures);

  useEffect(() => {
    setCaptures(listCaptures());
    return subscribe(setCaptures);
  }, []);

  const add = useCallback((record: CaptureRecord) => {
    addCapture(record);
  }, []);

  const remove = useCallback((id: string) => {
    deleteCapture(id);
  }, []);

  return { captures, add, remove };
}
