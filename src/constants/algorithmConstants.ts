// Algorithms that have been retired from the UI.
//
// The API still returns them from /get-algorithms, and old bookmarks, persisted
// filters and saved profile preferences can still carry a retired key, so every
// place that reads an algorithm key funnels through the helpers below instead of
// trusting the value it was handed.
export const DEFAULT_ALGORITHM = "blind_popularity";

export const HIDDEN_ALGORITHM_KEYS = ["ether"];

export const isHiddenAlgorithm = (algorithmKey) =>
  HIDDEN_ALGORITHM_KEYS.includes(algorithmKey);

// Falls back to the default algorithm for a retired key, so a stale ?algo=ether
// link or a saved default_algo never asks the backend for a hidden score.
export const supportedAlgorithm = (algorithmKey) =>
  isHiddenAlgorithm(algorithmKey) ? DEFAULT_ALGORITHM : algorithmKey;

export const withoutHiddenAlgorithms = (algorithms) =>
  Array.isArray(algorithms)
    ? algorithms.filter((algo) => !isHiddenAlgorithm(algo?.algorithm_key))
    : algorithms;
