export type StrengthLevel = 'empty' | 'weak' | 'medium' | 'strong';

export interface PasswordRule {
  id: 'length' | 'uppercase' | 'lowercase' | 'number' | 'special';
  label: string;
  example: string;
  met: boolean;
}

export interface PasswordEvaluation {
  level: StrengthLevel;
  label: string;
  score: number;
  total: number;
  rules: PasswordRule[];
  tip: string;
  segmentsFilled: number;
}

export const MIN_PASSWORD_LENGTH = 8;

const UPPERCASE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijkmnopqrstuvwxyz';
const NUMBER_CHARS = '23456789';
const SPECIAL_CHARS = '!@#$%&*';

function getSecureRandomIndex(max: number): number {
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % max;
}

export function generateStrongPassword(length = 12): string {
  const required = [
    UPPERCASE_CHARS[getSecureRandomIndex(UPPERCASE_CHARS.length)],
    LOWERCASE_CHARS[getSecureRandomIndex(LOWERCASE_CHARS.length)],
    NUMBER_CHARS[getSecureRandomIndex(NUMBER_CHARS.length)],
    SPECIAL_CHARS[getSecureRandomIndex(SPECIAL_CHARS.length)],
  ];

  const allChars = UPPERCASE_CHARS + LOWERCASE_CHARS + NUMBER_CHARS + SPECIAL_CHARS;
  const chars = [...required];

  while (chars.length < length) {
    chars.push(allChars[getSecureRandomIndex(allChars.length)]);
  }

  // Fisher-Yates shuffle using crypto random values
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getSecureRandomIndex(i + 1);
    const temp = chars[i];
    chars[i] = chars[j];
    chars[j] = temp;
  }

  return chars.join('');
}

export function evaluatePassword(password: string): PasswordEvaluation {
  const hasLength = password.length >= MIN_PASSWORD_LENGTH;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const rules: PasswordRule[] = [
    {
      id: 'length',
      label: `At least ${MIN_PASSWORD_LENGTH} characters`,
      example: `${password.length} / ${MIN_PASSWORD_LENGTH}`,
      met: hasLength,
    },
    {
      id: 'uppercase',
      label: 'Uppercase letter',
      example: 'A–Z',
      met: hasUppercase,
    },
    {
      id: 'lowercase',
      label: 'Lowercase letter',
      example: 'a–z',
      met: hasLowercase,
    },
    {
      id: 'number',
      label: 'Number',
      example: '0–9',
      met: hasNumber,
    },
    {
      id: 'special',
      label: 'Special character',
      example: '! @ # $ % & *',
      met: hasSpecial,
    },
  ];

  const score = rules.filter((rule) => rule.met).length;
  const total = rules.length;

  if (password.length === 0) {
    return {
      level: 'empty',
      label: 'No password yet',
      score: 0,
      total,
      rules,
      tip: 'Type a password above to see how strong it is.',
      segmentsFilled: 0,
    };
  }

  let level: StrengthLevel;
  let label: string;
  let segmentsFilled: number;

  if (score <= 2) {
    level = 'weak';
    label = 'Weak';
    segmentsFilled = 1;
  } else if (score <= 4) {
    level = 'medium';
    label = 'Medium';
    segmentsFilled = 2;
  } else {
    level = 'strong';
    label = 'Strong';
    segmentsFilled = 3;
  }

  const missing = rules.filter((rule) => !rule.met);
  let tip: string;
  if (missing.length === 0) {
    tip = 'Great job! Your password meets all five requirements.';
  } else if (missing.length === 1) {
    tip = `Almost there — add ${missing[0].label.toLowerCase()} (${missing[0].example}) to make it Strong.`;
  } else {
    const first = missing[0];
    tip = `Next step: add ${first.label.toLowerCase()} (${first.example}).`;
  }

  return {
    level,
    label,
    score,
    total,
    rules,
    tip,
    segmentsFilled,
  };
}
