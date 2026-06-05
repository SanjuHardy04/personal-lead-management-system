/**
 * Central utility for Telegram message formatting (Frontend).
 * Ensures the user is always addressed as "Boss" with a friendly, assistant-like tone.
 * Note: Tagging is disabled per user request.
 */

export const formatBossMessage = (message: string): string => {
  const greetings = [
    "Hey Boss, just a heads up!",
    "Boss, here's an update for you:",
    "Quick notice for you, Boss:",
    "Boss, I've got something to report:",
  ];
  
  const greeting = greetings[Math.floor(Math.random() * greetings.length)];
  
  return `${greeting}\n\n${message}`;
};
