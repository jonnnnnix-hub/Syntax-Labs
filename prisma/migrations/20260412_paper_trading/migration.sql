-- Paper Trading A/B Comparison Tables

CREATE TABLE "paper_trade" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "config_label" TEXT NOT NULL,
    "ticker" TEXT NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'long',
    "entry_price" DOUBLE PRECISION NOT NULL,
    "exit_price" DOUBLE PRECISION,
    "entry_date" TIMESTAMP(3) NOT NULL,
    "exit_date" TIMESTAMP(3),
    "position_size" DOUBLE PRECISION NOT NULL,
    "tier" INTEGER NOT NULL DEFAULT 1,
    "expert_agreement" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'open',
    "exit_reason" TEXT,
    "pnl" DOUBLE PRECISION,
    "pnl_pct" DOUBLE PRECISION,
    "hold_days" INTEGER,
    "peak_price" DOUBLE PRECISION,
    "trail_activated" BOOLEAN NOT NULL DEFAULT false,
    "ai_score" DOUBLE PRECISION,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "paper_trade_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "paper_trade_snapshot" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trade_id" UUID NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "day_number" INTEGER NOT NULL,
    "pnl_pct" DOUBLE PRECISION NOT NULL,
    "trail_active" BOOLEAN NOT NULL DEFAULT false,
    "snapshot_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "paper_trade_snapshot_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "paper_trade_config_label_status_idx" ON "paper_trade"("config_label", "status");
CREATE INDEX "paper_trade_ticker_idx" ON "paper_trade"("ticker");
CREATE INDEX "paper_trade_entry_date_idx" ON "paper_trade"("entry_date" DESC);
CREATE INDEX "paper_trade_snapshot_trade_id_idx" ON "paper_trade_snapshot"("trade_id");
