export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Unknown error";
}

export function publicApiError(
  error: unknown,
  fallback: string,
): string {
  const message = getErrorMessage(error);
  if (process.env.NODE_ENV === "development") {
    return message || fallback;
  }
  return fallback;
}
