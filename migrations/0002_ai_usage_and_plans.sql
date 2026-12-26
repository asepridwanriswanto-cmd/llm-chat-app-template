-- TWIN AI plan and usage accounting
-- Usage quotas are per registered user and per Asia/Jakarta calendar month.
-- Daily estimated Neuron budget is shared across all TWIN AI users.

CREATE TABLE IF NOT EXISTS "user_ai_plan" (
  "userId" TEXT NOT NULL PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  "planCode" TEXT NOT NULL DEFAULT 'free',
  "activeUntil" TEXT,
  "updatedAt" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "ai_usage_monthly" (
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "usageMonth" TEXT NOT NULL,
  "responseCount" INTEGER NOT NULL DEFAULT 0,
  "inputChars" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TEXT NOT NULL,
  PRIMARY KEY ("userId", "usageMonth")
);

CREATE TABLE IF NOT EXISTS "ai_neuron_daily" (
  "usageDate" TEXT NOT NULL PRIMARY KEY,
  "estimatedNeurons" INTEGER NOT NULL DEFAULT 0,
  "requestCount" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TEXT NOT NULL
);
