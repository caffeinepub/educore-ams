// Wraps the generic useActor hook from core-infrastructure with the backend-
// specific createActor function.  Every query in useQueries.ts calls this hook
// to get a ready-to-use backend actor.
import { useActor as _useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";
import type { backendInterface } from "../backend";

export function useActor(): {
  actor: backendInterface | null;
  isFetching: boolean;
} {
  return _useActor(createActor);
}
