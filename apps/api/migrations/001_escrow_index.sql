/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

CREATE TABLE IF NOT EXISTS escrow_index (
  contract_id text NOT NULL,
  client text NOT NULL CHECK (client ~ '^G[A-Z2-7]{55}$'),
  escrow_id text NOT NULL CHECK (escrow_id ~ '^[a-f0-9]{64}$'),
  worker text NOT NULL CHECK (worker ~ '^G[A-Z2-7]{55}$' AND worker <> client),
  amount_stroops bigint NOT NULL CHECK (amount_stroops > 0),
  status text NOT NULL CHECK (status IN ('Funded','Submitted','Settled','Rejected','Expired')),
  task_hash text NOT NULL CHECK (task_hash ~ '^[a-f0-9]{64}$'),
  commitment text CHECK (commitment ~ '^[a-f0-9]{64}$'),
  evidence_hash text CHECK (evidence_hash ~ '^[a-f0-9]{64}$'),
  verdict_hash text CHECK (verdict_hash ~ '^[a-f0-9]{64}$'),
  created_at bigint NOT NULL CHECK (created_at > 0),
  submit_deadline bigint NOT NULL CHECK (submit_deadline > created_at),
  review_deadline bigint NOT NULL CHECK (review_deadline >= submit_deadline),
  observed_ledger bigint NOT NULL CHECK (observed_ledger > 0),
  observed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (contract_id, client, escrow_id)
);
CREATE INDEX IF NOT EXISTS escrow_index_client_idx ON escrow_index (contract_id, client, observed_ledger DESC);
CREATE INDEX IF NOT EXISTS escrow_index_worker_idx ON escrow_index (contract_id, worker, observed_ledger DESC);
CREATE INDEX IF NOT EXISTS escrow_index_recent_idx ON escrow_index (contract_id, observed_ledger DESC, client, escrow_id);
CREATE TABLE IF NOT EXISTS escrow_observations (
  contract_id text NOT NULL,
  client text NOT NULL,
  escrow_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('Funded','Submitted','Settled','Rejected','Expired')),
  observed_ledger bigint NOT NULL CHECK (observed_ledger > 0),
  observed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (contract_id, client, escrow_id, status),
  FOREIGN KEY (contract_id, client, escrow_id) REFERENCES escrow_index (contract_id, client, escrow_id)
);
CREATE TABLE IF NOT EXISTS escrow_transactions (
  contract_id text NOT NULL,
  client text NOT NULL,
  escrow_id text NOT NULL,
  tx_hash text NOT NULL CHECK (tx_hash ~ '^[a-f0-9]{64}$'),
  action text NOT NULL CHECK (action IN ('create','prove','submit','resolve','refund_expired')),
  ledger bigint NOT NULL CHECK (ledger > 0),
  confirmed_at bigint NOT NULL CHECK (confirmed_at > 0),
  PRIMARY KEY (contract_id, tx_hash),
  FOREIGN KEY (contract_id, client, escrow_id) REFERENCES escrow_index (contract_id, client, escrow_id)
);
CREATE INDEX IF NOT EXISTS escrow_transactions_ref_idx ON escrow_transactions (contract_id, client, escrow_id, ledger DESC);
