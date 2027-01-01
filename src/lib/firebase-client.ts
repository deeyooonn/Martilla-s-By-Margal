import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// Public Firebase web configuration. Venue data is accessed only through server routes.
const config = { apiKey: "AIzaSyADWP4GHZWG0ZVZ09ep-rMcKk0haogi_6U", authDomain: "martilas-by-margal.firebaseapp.com", projectId: "martilas-by-margal", appId: "1:671888921980:web:ee0006b79f16e4b46140f9" };
export const staffAuth = () => getAuth(getApps().length ? getApp() : initializeApp(config));
