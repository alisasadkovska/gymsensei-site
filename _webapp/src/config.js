// Firebase web app config. Firebase console → Project settings → General →
// Your apps → Add app → Web (</>), nickname "GymSensei Web", then paste the
// values from the `firebaseConfig` it shows. These values are public by
// design (they identify the project); access is enforced by Firestore rules
// and the Cloud Functions.
export const firebaseConfig = {
  apiKey: "AIzaSyB19kCTOs7-DWFBjpIMLjqyOFVhQO2T1UM",
  authDomain: "gymsensei-7f3c4.firebaseapp.com",
  projectId: "gymsensei-7f3c4",
  storageBucket: "gymsensei-7f3c4.firebasestorage.app",
  messagingSenderId: "12967009701",
  appId: "1:12967009701:web:037eb75a0ed57d03295c4c",
  measurementId: "G-GL0CPZPHH6"
};

export const isConfigured = !firebaseConfig.apiKey.startsWith("PASTE");

export const FUNCTIONS_URL = "https://us-central1-gymsensei-7f3c4.cloudfunctions.net";
export const MEDIA_URL = "https://pub-3447d4dd2f624b1b9edc3070fd781b52.r2.dev/";
export const APP_STORE_URL = "https://apps.apple.com/app/id6793186992?pt=122411154&ct=webapp&mt=8";
export const SITE_URL = "https://gymsensei.fitness";
export const FREE_LIMIT = 3;

// Web PRO on/off. false = free launch: no prices, no upgrade buttons, a plain
// "come back tomorrow" sheet when the daily scans run out. Set to true once
// Paddle is live (token and price ids below, functions deployed).
export const PAYMENTS_ENABLED = false;

// Paddle (web PRO). Paddle → Developer tools → Authentication: client-side
// token (test_... in sandbox, live_... in live). Catalog → Products → GymSensei
// PRO: one price per plan (pri_...). Public by design, like the Firebase config.
export const PADDLE = {
  env: "sandbox", // "live" at launch
  token: "test_REPLACE_CLIENT_TOKEN",
  prices: {
    weekly: "pri_REPLACE_WEEKLY",
    monthly: "pri_REPLACE_MONTHLY",
    yearly: "pri_REPLACE_YEARLY",
    lifetime: "pri_REPLACE_LIFETIME",
  },
  trialDays: 7,                                       // on the yearly price only
  fallback: { weekly: "$3.99", monthly: "$6.99", yearly: "$29.99", lifetime: "$49" }, // until Paddle answers
};
export const paddleConfigured = !PADDLE.token.includes("REPLACE");
