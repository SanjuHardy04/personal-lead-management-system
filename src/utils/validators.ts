// FILE: src/utils/validators.ts

export const validatePhone = (phone: string): string | null => {
  const clean = phone.replace(/\D/g, '');
  if (clean.length !== 10) return "Phone must be exactly 10 digits";
  if (!/^[6-9]/.test(clean)) return "Phone must start with 6, 7, 8, or 9";
  return null;
};

export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validateDealValue = (value: number): string | null => {
  if (value < 10000) return "Minimum deal value is ₹10,000";
  return null;
};
