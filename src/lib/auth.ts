import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

// Reuse the client across hot reloads in dev.
const globalForMongo = globalThis as unknown as { _mongo?: MongoClient };
const client =
  globalForMongo._mongo ?? new MongoClient(process.env.MONGODB_URI as string);
if (process.env.NODE_ENV !== "production") globalForMongo._mongo = client;

const db = client.db("Bechedaw"); // keep the same name you already use for your data

const googleEnabled =
  !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;
const githubEnabled =
  !!process.env.GITHUB_CLIENT_ID && !!process.env.GITHUB_CLIENT_SECRET;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL, // also becomes the JWT issuer/audience
  emailAndPassword: { enabled: true },
  socialProviders: {
    ...(googleEnabled && {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },
    }),
    ...(githubEnabled && {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID as string,
        clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      },
    }),
  },
  user: {
    additionalFields: {
      // "user" (buyer) | "seller" | "admin". Only user/seller can come from sign-up.
      role: { type: "string", required: false, defaultValue: "user", input: true },
      // Seller approval is controlled by admins only, never by the client.
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },
      // Moderation flags are written by the API only; the session needs them
      // so server-rendered dashboard guards match the API's seller checks.
      sellerSuspended: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      banned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never trust the client-sent role: "admin" is not self-assignable.
          const role = (user as { role?: string }).role === "seller" ? "seller" : "user";
          return {
            data: {
              ...user,
              role,
              sellerStatus: role === "seller" ? "pending" : "none",
            },
          };
        },
      },
    },
  },
  // Same email via Google/GitHub links to the existing account.
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "github"],
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          role: (user as { role?: string }).role,
        }),
      },
    }),
  ],
  database: mongodbAdapter(db, { client }),
});