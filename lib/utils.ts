import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


// Function to generate persistent color based on email
export const generateColorFromEmail = (email: string) => {
  // Simple hash function to get a number from a string
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = email.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Convert to a color (bright enough to be visible against dark backgrounds)
  const hue = hash % 360;
  return `hsl(${hue}, 80%, 60%)`;
};