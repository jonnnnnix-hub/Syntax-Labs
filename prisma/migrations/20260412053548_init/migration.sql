-- CreateTable
CREATE TABLE "user" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'user',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pick" (
    "id" UUID NOT NULL,
    "ticker" TEXT NOT NULL,
    "strategy" TEXT NOT NULL,
    "strike_price" DOUBLE PRECISION NOT NULL,
    "expiry" TIMESTAMP(3) NOT NULL,
    "entry_price" DOUBLE PRECISION NOT NULL,
    "target_price" DOUBLE PRECISION NOT NULL,
    "stop_loss" DOUBLE PRECISION NOT NULL,
    "ai_score" DOUBLE PRECISION NOT NULL,
    "success_rate" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pick_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pickaction" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "pick_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pickaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "watchlistitem" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "pick_id" UUID NOT NULL,
    "saved_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "watchlistitem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "position" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "pick_id" UUID,
    "ticker" TEXT NOT NULL,
    "strategy" TEXT NOT NULL,
    "strike_price" DOUBLE PRECISION NOT NULL,
    "expiry" TIMESTAMP(3) NOT NULL,
    "entry_price" DOUBLE PRECISION NOT NULL,
    "exit_price" DOUBLE PRECISION,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "stop_loss" DOUBLE PRECISION,
    "target_price" DOUBLE PRECISION,
    "pnl" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'active',
    "check_entry" BOOLEAN NOT NULL DEFAULT false,
    "check_stop_loss" BOOLEAN NOT NULL DEFAULT false,
    "check_target" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "closed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "position_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "userpreferences" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "default_broker" TEXT,
    "success_rate_threshold" INTEGER NOT NULL DEFAULT 65,
    "push_enabled" BOOLEAN NOT NULL DEFAULT true,
    "new_picks_notify" BOOLEAN NOT NULL DEFAULT true,
    "portfolio_alerts_notify" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "userpreferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pushtoken" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pushtoken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refreshtoken" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refreshtoken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnalyticsEvent" (
    "id" UUID NOT NULL,
    "eventType" TEXT NOT NULL,
    "userId" TEXT,
    "properties" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnalyticsEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE INDEX "pick_success_rate_idx" ON "pick"("success_rate");

-- CreateIndex
CREATE INDEX "pick_ticker_idx" ON "pick"("ticker");

-- CreateIndex
CREATE INDEX "pick_created_at_idx" ON "pick"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "pickaction_user_id_pick_id_key" ON "pickaction"("user_id", "pick_id");

-- CreateIndex
CREATE UNIQUE INDEX "watchlistitem_user_id_pick_id_key" ON "watchlistitem"("user_id", "pick_id");

-- CreateIndex
CREATE INDEX "position_user_id_status_idx" ON "position"("user_id", "status");

-- CreateIndex
CREATE INDEX "position_ticker_idx" ON "position"("ticker");

-- CreateIndex
CREATE INDEX "position_created_at_idx" ON "position"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "userpreferences_user_id_key" ON "userpreferences"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pushtoken_user_id_token_key" ON "pushtoken"("user_id", "token");

-- CreateIndex
CREATE UNIQUE INDEX "refreshtoken_token_key" ON "refreshtoken"("token");

-- CreateIndex
CREATE INDEX "refreshtoken_token_idx" ON "refreshtoken"("token");

-- CreateIndex
CREATE INDEX "refreshtoken_user_id_idx" ON "refreshtoken"("user_id");

-- CreateIndex
CREATE INDEX "AnalyticsEvent_eventType_createdAt_idx" ON "AnalyticsEvent"("eventType", "createdAt");

-- CreateIndex
CREATE INDEX "AnalyticsEvent_userId_createdAt_idx" ON "AnalyticsEvent"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "pickaction" ADD CONSTRAINT "pickaction_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pickaction" ADD CONSTRAINT "pickaction_pick_id_fkey" FOREIGN KEY ("pick_id") REFERENCES "pick"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watchlistitem" ADD CONSTRAINT "watchlistitem_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watchlistitem" ADD CONSTRAINT "watchlistitem_pick_id_fkey" FOREIGN KEY ("pick_id") REFERENCES "pick"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "position" ADD CONSTRAINT "position_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "position" ADD CONSTRAINT "position_pick_id_fkey" FOREIGN KEY ("pick_id") REFERENCES "pick"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "userpreferences" ADD CONSTRAINT "userpreferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pushtoken" ADD CONSTRAINT "pushtoken_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refreshtoken" ADD CONSTRAINT "refreshtoken_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
