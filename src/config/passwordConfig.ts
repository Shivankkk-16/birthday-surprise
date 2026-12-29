/**
 * Editable text configuration for the password/entry screen (/password).
 *
 * Edit the values below to change any text displayed on the password screen.
 * You do not need to edit any other file to change these words.
 *
 * Note: Do NOT place the actual accepted password in this file.
 * Password validation is kept separate from the displayed text.
 */
export const passwordConfig = {
  // Browser tab title shown when on the password page
  pageTitle: "A Little Surprise For You 💌",

  // Page description metadata for the password page
  pageDescription: "Enter the secret password to unlock your surprise.",

  // Main heading shown at the top of the password card
  heading: "A little surprise for you\u00A0💌",

  // Subtitle / instruction text shown directly under the heading
  subtitle: "Enter the secret password",

  // Placeholder text shown inside the password input box before typing
  inputPlaceholder: "Enter password",

  // Accessibility label for the password input box (screen readers)
  inputAriaLabel: "Password input",

  // Label text shown on the submit button before clicking
  buttonLabel: "Unlock",

  // Emoji shown next to the submit button label
  buttonIcon: "💕",

  // Accessibility label for the submit button (screen readers)
  buttonAriaLabel: "Check password",

  // Label text shown on the submit button while checking the password
  loadingButtonLabel: "Checking...",

  // Label text shown on the submit button right after unlocking
  successButtonLabel: "Opening...",

  // Error messages shown randomly when an incorrect password is entered
  errorMessages: [
    "Nope 😝",
    "Try again ❤️",
    "Not quite! 🙈",
    "Hmm, wrong one 💭",
    "So close... maybe? 😂",
    "Nice try, cutie 😜",
    "Keep guessing 💕",
    "That's not it 🌸",
  ],

  // Hint / footer note displayed below the submit button
  hint: "psst… it's something I always say 🤫",

  // Heading shown on the success card after the correct password is entered
  successHeading: "You got it! 🎉",

  // Subtitle shown on the success card while redirecting to the surprise
  successSubtitle: "Opening your surprise...\u00A0💕",
} as const;
