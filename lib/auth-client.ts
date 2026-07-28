import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";

// Better Auth requires a fully-qualified URL. Tolerate an env value that
// omits the protocol (e.g. "macro-back.up.railway.app") by defaulting to https.
const rawBaseURL = process.env.EXPO_PUBLIC_BETTER_AUTH_URL?.trim();
const baseURL = rawBaseURL
    ? /^https?:\/\//.test(rawBaseURL)
        ? rawBaseURL
        : `https://${rawBaseURL}`
    : undefined;

export const authClient = createAuthClient({
    baseURL,
    fetchOptions: {
        credentials: "include",
    },
    plugins: [
        expoClient({
            scheme: process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp",
            storagePrefix: process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp",
            storage: SecureStore,
        }),
    ],
});
