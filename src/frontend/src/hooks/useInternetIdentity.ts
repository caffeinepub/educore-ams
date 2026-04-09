// Re-export the useInternetIdentity hook from the core infrastructure package.
// This wrapper ensures the rest of the app imports from a stable local path
// while delegating all implementation to the official package.
export {
  useInternetIdentity,
  type InternetIdentityContext,
  type Status,
} from "@caffeineai/core-infrastructure";
