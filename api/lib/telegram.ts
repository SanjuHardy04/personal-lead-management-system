/**
 * Central utility for Telegram message formatting (Backend).
 * Ensures the user is always addressed as "Boss" with a friendly, assistant-like tone.
 * Note: Tagging is disabled per user request.
 */

export const formatBossMessage = (message: string, customGreeting?: string): string => {
  const defaultGreetings = [
    "Hey Boss, just a heads up!",
    "Boss, here's an update for you:",
    "Quick notice for you, Boss:",
    "Boss, I've got something to report:",
  ];
  
  // Use custom greeting if provided, otherwise pick the first default one
  const greeting = customGreeting || defaultGreetings[0];
  
  // Return message with "Boss" greeting only
  return `${greeting}\n\n${message}`;
};
