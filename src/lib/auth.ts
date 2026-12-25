import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient, type Db } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { Resend } from "resend";

// --------------------------------------------------
// MongoDB Connection
// --------------------------------------------------

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured in environment variables.");
}

const DB_NAME = "Bechedaw";

const globalForMongo = globalThis as typeof globalThis & {
  _mongo?: MongoClient;
};

function getMongoClient(): MongoClient {
  if (globalForMongo._mongo) {
    return globalForMongo._mongo;
  }

  const nextClient = new MongoClient(mongoUri!, {
    serverSelectionTimeoutMS: 5_000,
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 10_000,
  });

  const clearCachedClient = () => {
    if (globalForMongo._mongo === nextClient) {
      globalForMongo._mongo = undefined;
    }
  };

  nextClient.on("topologyClosed", clearCachedClient);
  nextClient.on("close", clearCachedClient);
  globalForMongo._mongo = nextClient;

  return nextClient;
}

const client: MongoClient = new Proxy({} as MongoClient, {
  get(_target, property) {
    const activeClient = getMongoClient();
    const value = Reflect.get(activeClient, property, activeClient);
    return typeof value === "function" ? value.bind(activeClient) : value;
  },
});

const db: Db = new Proxy({} as Db, {
  get(_target, property) {
    const database = getMongoClient().db(DB_NAME);
    const value = Reflect.get(database, property, database);
    return typeof value === "function" ? value.bind(database) : value;
  },
});
// --------------------------------------------------
// Environment Variables
// --------------------------------------------------

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

const googleEnabled = Boolean(googleClientId && googleClientSecret);

const baseURL = process.env.BETTER_AUTH_URL?.trim();

if (!baseURL) {
  throw new Error("BETTER_AUTH_URL is not configured.");
}

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      process.env.NEXT_PUBLIC_APP_URL?.trim(),
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : undefined,
      process.env.VERCEL_BRANCH_URL
        ? `https://${process.env.VERCEL_BRANCH_URL.trim()}`
        : undefined,
      process.env.NODE_ENV !== "production" ? "http://localhost:3000" : undefined,
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);

const resendApiKey = process.env.RESEND_API_KEY;
const resendFromEmail = process.env.RESEND_FROM_EMAIL;

const resend = resendApiKey ? new Resend(resendApiKey) : null;

// --------------------------------------------------
// Password Validation
// --------------------------------------------------

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z]).{6,128}$/;

function validatePassword(password: unknown): void {
  if (typeof password !== "string" || !PASSWORD_PATTERN.test(password)) {
    throw new APIError("BAD_REQUEST", {
      message:
        "Password must be 6-128 characters and contain at least one uppercase and one lowercase letter.",
    });
  }
}

// --------------------------------------------------
// HTML Escape
// --------------------------------------------------

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

// --------------------------------------------------
// Better Auth Configuration
// --------------------------------------------------

export const auth = betterAuth({
  baseURL,
  trustedOrigins,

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

      "/request-password-reset": {
        window: 60,
        max: 3,
      },
    },
  },

  // ------------------------------------------------
  // Email Verification
  // ------------------------------------------------

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,

    sendVerificationEmail: async ({ user, url }) => {
      if (!resend || !resendFromEmail) {
        console.error(
          "Verification email was not sent. Configure RESEND_API_KEY and RESEND_FROM_EMAIL.",
        );
        return;
      }

      // Start sending without delaying the auth response.
      void resend.emails
        .send({
          from: resendFromEmail,
          to: user.email,
          subject: "Verify your Bechedaw.com email",
          text: `Open this link to verify your email:\n${url}`,
        })
        .then(({ error }) => {
          if (error) {
            console.error("Verification email error:", error);
          }
        })
        .catch((error: unknown) => {
          console.error("Failed to send verification email:", error);
        });
    },
  },

  // ------------------------------------------------
  // Email & Password Authentication
  // ------------------------------------------------

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,

    // Revoke existing sessions after password reset.
    revokeSessionsOnPasswordReset: true,

    // ------------------------------------------------
    // Resend Password Reset Email
    // ------------------------------------------------

    sendResetPassword: async ({ user, url }) => {
      if (!resend || !resendFromEmail) {
        console.error(
          "Password reset email was not sent. Configure RESEND_API_KEY and RESEND_FROM_EMAIL.",
        );
        return;
      }

      const safeUrl = escapeHtml(url);
      const safeName = escapeHtml(user.name || "there");

      // Start sending without delaying the auth response.
      void resend.emails
        .send({
          from: resendFromEmail,
          to: user.email,
          subject: "Reset your Bechedaw.com password",

          html: `
            <!DOCTYPE html>
            <html>
              <body style="margin:0;padding:32px;background:#f5f7fb;font-family:Arial,sans-serif;">
                <div style="max-width:520px;margin:0 auto;background:#ffffff;padding:36px;border-radius:16px;">
                  <h2 style="color:#172033;margin-top:0;">
                    Reset your password
                  </h2>

                  <p style="color:#475467;line-height:1.7;">
                    Hello ${safeName},
                  </p>

                  <p style="color:#475467;line-height:1.7;">
                    We received a request to reset your Bechedaw.com password.
                    Click the button below to choose a new password.
                  </p>

                  <a
                    href="${safeUrl}"
                    style="display:inline-block;margin:20px 0;padding:14px 24px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:9px;font-weight:bold;"
                  >
                    Reset Password
                  </a>

                  <p style="color:#667085;font-size:13px;line-height:1.7;">
                    If you did not request a password reset, you can safely
                    ignore this email.
                  </p>

                  <p style="color:#667085;font-size:12px;line-height:1.7;">
                    This link is temporary and can only be used once.
                  </p>

                  <hr style="border:none;border-top:1px solid #eaecf0;margin:24px 0;" />

                  <p style="color:#98a2b3;font-size:12px;">
                    Bechedaw.com — Community Buy & Sell Marketplace
                  </p>
                </div>
              </body>
            </html>
          `,

          text: `Hello ${user.name || "there"},

We received a request to reset your Bechedaw.com password.

Open this link to reset your password:
${url}

If you did not request this, ignore this email.`,
        })
        .then(({ error }) => {
          if (error) {
            console.error("Resend password email error:", error);
          }
        })
        .catch((error: unknown) => {
          console.error("Failed to send password reset email:", error);
        });
    },
  },

  // ------------------------------------------------
  // Server-side Password Validation
  // ------------------------------------------------

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = ctx.body as Record<string, unknown> | undefined;

      if (!body) return;

      // Stop signed-in users from changing their own role.
      if (ctx.path === "/update-user" && body.role !== undefined) {
        throw new APIError("FORBIDDEN", {
          message: "Role cannot be changed.",
        });
      }

      if (ctx.path === "/sign-up/email") {
        validatePassword(body.password);
      }

      if (ctx.path === "/change-password") {
        validatePassword(body.newPassword);
      }

      if (ctx.path === "/reset-password") {
        validatePassword(body.newPassword);
      }
    }),
  },

  // ------------------------------------------------
  // Social Authentication
  // ------------------------------------------------

  socialProviders: {
    ...(googleEnabled
      ? {
          google: {
            clientId: googleClientId as string,
            clientSecret: googleClientSecret as string,
          },
        }
      : {}),
  },

  // ------------------------------------------------
  // User Configuration
  // ------------------------------------------------

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },

      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },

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

  // ------------------------------------------------
  // Database Hooks
  // ------------------------------------------------

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requestedRole = (user as { role?: string }).role;

          const role = requestedRole === "seller" ? "seller" : "user";

          return {
            data: {
              ...user,
              role,
              sellerStatus: role === "seller" ? "pending" : "none",
              sellerSuspended: false,
              banned: false,
            },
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
      trustedProviders: ["google"],
      requireLocalEmailVerified: false,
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