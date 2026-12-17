import { betterAuth } from "better-auth";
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
  database: mongodbAdapter(db, { client }),
});