
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

// --------------------------------------------------
// MongoDB Connection
// --------------------------------------------------

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured in environment variables.");
}

// Reuse MongoDB client during Next.js development hot reload.
const globalForMongo = globalThis as typeof globalThis & {
  _mongo?: MongoClient;
};

const client =
  globalForMongo._mongo ?? new MongoClient(mongoUri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongo = client;
}

const db = client.db("Bechedaw");

// --------------------------------------------------
// Environment Variables
// --------------------------------------------------

const googleEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET
);

const githubEnabled = Boolean(
  process.env.GITHUB_CLIENT_ID &&
  process.env.GITHUB_CLIENT_SECRET
);

const baseURL = process.env.BETTER_AUTH_URL;

if (!baseURL) {
  throw new Error("BETTER_AUTH_URL is not configured.");
}

// --------------------------------------------------
// Better Auth Configuration
// --------------------------------------------------

export const auth = betterAuth({
  // Base URL
  baseURL,

  // Database
  database: mongodbAdapter(db, {
    client,
  }),

  // ------------------------------------------------
  // Rate Limiting
  // ------------------------------------------------

  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,

    customRules: {
      "/sign-in/email": {
        window: 60,
        max: 5,
      },

      "/sign-up/email": {
        window: 60,
        max: 5,
      },

      "/change-password": {
        window: 60,
        max: 5,
      },
    },
  },

  // ------------------------------------------------
  // Email & Password Authentication
  // ------------------------------------------------

  emailAndPassword: {
    enabled: true,
  },

  // ------------------------------------------------
  // Social Authentication
  // ------------------------------------------------

  socialProviders: {
    ...(googleEnabled
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {}),

    ...(githubEnabled
      ? {
          github: {
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET!,
          },
        }
      : {}),
  },

  // ------------------------------------------------
  // User Configuration
  // ------------------------------------------------

  user: {
    additionalFields: {
      // Buyer or Seller
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },

      // Seller approval status
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },

      // Seller suspension
      sellerSuspended: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },

      // Account ban status
      banned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  // ------------------------------------------------
  // Database Hooks
  // ------------------------------------------------

  databaseHooks: {
    user: {
      // --------------------------------------------
      // Before User Creation
      // --------------------------------------------

      create: {
        before: async (user) => {
          // Never allow users to register as admin.
          const requestedRole = (
            user as { role?: string }
          ).role;

          const role =
            requestedRole === "seller" ? "seller" : "user";

          return {
            data: {
              ...user,

              role,

              // Sellers need admin approval.
              sellerStatus:
                role === "seller" ? "pending" : "none",

              // Secure default values.
              sellerSuspended: false,
              banned: false,
            },
          };
        },
      },

      // --------------------------------------------
      // Before User Update
      // --------------------------------------------

      update: {
        before: async (data) => {
          // Privileged fields can only be changed
          // through your protected Express API.

          const {
            role: _role,
            sellerStatus: _sellerStatus,
            sellerSuspended: _sellerSuspended,
            banned: _banned,
            ...safeData
          } = data as Record<string, unknown>;

          // Avoid unused variable warnings.
          void _role;
          void _sellerStatus;
          void _sellerSuspended;
          void _banned;

          return {
            data: safeData,
          };
        },
      },
    },
  },

  // ------------------------------------------------
  // Account Linking
  // ------------------------------------------------

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "github"],
    },
  },

  // ------------------------------------------------
  // JWT Plugin
  // ------------------------------------------------

  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",

        definePayload: ({ user }) => ({
          id: user.id,
          role: (user as { role?: string }).role ?? "user",
        }),
      },
    }),
  ],
});
