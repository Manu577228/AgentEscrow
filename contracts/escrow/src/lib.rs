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

#![no_std]

use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, token::TokenClient,
    Address, Bytes, BytesN, Env, MuxedAddress,
};

/// Testnet-only prototype. The deployed asset is immutable and must be a trusted
/// Stellar Asset Contract. Neither a hash match nor an attestation proves that
/// an AI model performed a particular computation.
const MAX_LIFETIME_SECONDS: u64 = 7 * 24 * 60 * 60;
const MAX_PROOF_BYTES: u32 = 4096;
const MAX_AMOUNT: i128 = i64::MAX as i128;
const TTL_TARGET: u32 = 518_400;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Verification {
    /// Verify a bounded, public artifact's actual bytes against its SHA-256.
    HashMatch(BytesN<32>),
    /// A chosen verifier signs a decision on the worker's evidence commitment.
    Attested(Address),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Status {
    Funded,
    Submitted,
    Settled,
    Rejected,
    Expired,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Agreement {
    pub worker: Address,
    pub amount: i128,
    pub task_hash: BytesN<32>,
    pub verification: Verification,
    pub submit_deadline: u64,
    pub review_deadline: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Escrow {
    pub terms: Agreement,
    pub status: Status,
    pub created_at: u64,
    pub evidence_hash: Option<BytesN<32>>,
    pub verdict_hash: Option<BytesN<32>>,
}

#[contracttype]
#[derive(Clone)]
enum Key {
    Asset,
    Locked,
    Escrow(Address, BytesN<32>),
}

#[contracterror]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum EscrowError {
    InvalidAmount = 1,
    InvalidDeadline = 2,
    InvalidRoles = 3,
    Duplicate = 4,
    NotFound = 5,
    InvalidState = 6,
    DeadlinePassed = 7,
    NotExpired = 8,
    WrongMode = 9,
    EvidenceMismatch = 10,
    InvalidProofSize = 11,
    Accounting = 12,
    TransferMismatch = 13,
}

/// The client and its unique ID are indexed. All terminal transitions include
/// the agreed amount, result commitment, and optional verifier report digest.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct EscrowTransition {
    #[topic]
    pub client: Address,
    #[topic]
    pub id: BytesN<32>,
    pub status: Status,
    pub amount: i128,
    pub task_hash: BytesN<32>,
    pub evidence_hash: Option<BytesN<32>>,
    pub verdict_hash: Option<BytesN<32>>,
}

#[contract]
pub struct AgentEscrow;

#[contractimpl]
impl AgentEscrow {
    pub fn __constructor(env: Env, asset: Address) {
        assert!(asset != env.current_contract_address());
        env.storage().instance().set(&Key::Asset, &asset);
        env.storage().instance().set(&Key::Locked, &0_i128);
        bump_instance(&env);
    }

    pub fn version() -> u32 {
        2
    }

    pub fn asset(env: Env) -> Address {
        asset_address(&env)
    }

    /// Aggregate unsettled obligations; unsolicited token transfers are not
    /// treated as funding and cannot be withdrawn via this contract.
    pub fn locked_total(env: Env) -> i128 {
        locked(&env)
    }

    pub fn get(env: Env, client: Address, id: BytesN<32>) -> Result<Escrow, EscrowError> {
        load(&env, &Key::Escrow(client, id))
    }

    /// Atomically create and fund an agreement. IDs are scoped to the client.
    pub fn create(
        env: Env,
        client: Address,
        id: BytesN<32>,
        terms: Agreement,
    ) -> Result<Escrow, EscrowError> {
        validate_terms(&env, &client, &terms)?;
        let key = Key::Escrow(client.clone(), id.clone());
        if env.storage().persistent().has(&key) {
            return Err(EscrowError::Duplicate);
        }

        client.require_auth();

        let next_locked = locked(&env)
            .checked_add(terms.amount)
            .ok_or(EscrowError::Accounting)?;
        let contract = env.current_contract_address();
        let asset = TokenClient::new(&env, &asset_address(&env));
        let before = asset.balance(&contract);
        let expected = before
            .checked_add(terms.amount)
            .ok_or(EscrowError::Accounting)?;

        let record = Escrow {
            terms,
            status: Status::Funded,
            created_at: env.ledger().timestamp(),
            evidence_hash: None,
            verdict_hash: None,
        };
        save(&env, &key, &record);
        env.storage().instance().set(&Key::Locked, &next_locked);
        asset.transfer(
            &client,
            &MuxedAddress::from(&contract),
            &record.terms.amount,
        );
        if asset.balance(&contract) != expected {
            return Err(EscrowError::TransferMismatch);
        }
        publish(&env, client, id, &record);
        Ok(record)
    }

    /// Hash mode: the worker must supply the actual public artifact bytes, not
    /// just repeat the expected digest. Successful proof settles atomically.
    pub fn prove(
        env: Env,
        client: Address,
        id: BytesN<32>,
        artifact: Bytes,
    ) -> Result<Escrow, EscrowError> {
        let key = Key::Escrow(client.clone(), id.clone());
        let mut record = load(&env, &key)?;
        check_state(&record, Status::Funded)?;
        before_deadline(&env, record.terms.submit_deadline)?;
        let expected = match &record.terms.verification {
            Verification::HashMatch(value) => value.clone(),
            Verification::Attested(_) => return Err(EscrowError::WrongMode),
        };
        record.terms.worker.require_auth();
        if artifact.is_empty() || artifact.len() > MAX_PROOF_BYTES {
            return Err(EscrowError::InvalidProofSize);
        }
        let digest = env.crypto().sha256(&artifact).to_bytes();
        if digest != expected {
            return Err(EscrowError::EvidenceMismatch);
        }

        record.evidence_hash = Some(digest);
        let recipient = record.terms.worker.clone();
        finish(&env, &key, &mut record, Status::Settled, &recipient)?;
        publish(&env, client, id, &record);
        Ok(record)
    }

    /// Attested mode: commit to the delivered artifact before the submit deadline.
    pub fn submit(
        env: Env,
        client: Address,
        id: BytesN<32>,
        evidence_hash: BytesN<32>,
    ) -> Result<Escrow, EscrowError> {
        let key = Key::Escrow(client.clone(), id.clone());
        let mut record = load(&env, &key)?;
        check_state(&record, Status::Funded)?;
        before_deadline(&env, record.terms.submit_deadline)?;
        if !matches!(record.terms.verification, Verification::Attested(_)) {
            return Err(EscrowError::WrongMode);
        }
        record.terms.worker.require_auth();

        record.status = Status::Submitted;
        record.evidence_hash = Some(evidence_hash);
        save(&env, &key, &record);
        publish(&env, client, id, &record);
        Ok(record)
    }

    /// Only the verifier selected at creation can approve or reject the exact
    /// submitted evidence. The signed arguments bind the choice and report.
    pub fn resolve(
        env: Env,
        client: Address,
        id: BytesN<32>,
        evidence_hash: BytesN<32>,
        verdict_hash: BytesN<32>,
        approve: bool,
    ) -> Result<Escrow, EscrowError> {
        let key = Key::Escrow(client.clone(), id.clone());
        let mut record = load(&env, &key)?;
        check_state(&record, Status::Submitted)?;
        before_deadline(&env, record.terms.review_deadline)?;
        let verifier = match &record.terms.verification {
            Verification::Attested(who) => who,
            Verification::HashMatch(_) => return Err(EscrowError::WrongMode),
        };
        verifier.require_auth();
        if record.evidence_hash.as_ref() != Some(&evidence_hash) {
            return Err(EscrowError::EvidenceMismatch);
        }
        record.verdict_hash = Some(verdict_hash);
        let (status, recipient) = if approve {
            (Status::Settled, record.terms.worker.clone())
        } else {
            (Status::Rejected, client.clone())
        };
        finish(&env, &key, &mut record, status, &recipient)?;
        publish(&env, client, id, &record);
        Ok(record)
    }

    /// Permissionless recovery at or after the relevant deadline. The caller
    /// cannot redirect funds: an expired escrow always returns to its client.
    pub fn refund_expired(
        env: Env,
        client: Address,
        id: BytesN<32>,
    ) -> Result<Escrow, EscrowError> {
        let key = Key::Escrow(client.clone(), id.clone());
        let mut record = load(&env, &key)?;
        let deadline = match record.status {
            Status::Funded => record.terms.submit_deadline,
            Status::Submitted => record.terms.review_deadline,
            _ => return Err(EscrowError::InvalidState),
        };
        if env.ledger().timestamp() < deadline {
            return Err(EscrowError::NotExpired);
        }
        finish(&env, &key, &mut record, Status::Expired, &client)?;
        publish(&env, client, id, &record);
        Ok(record)
    }
}

fn validate_terms(env: &Env, client: &Address, terms: &Agreement) -> Result<(), EscrowError> {
    if terms.amount <= 0 || terms.amount > MAX_AMOUNT {
        return Err(EscrowError::InvalidAmount);
    }
    let contract = env.current_contract_address();
    if client == &terms.worker || client == &contract || terms.worker == contract {
        return Err(EscrowError::InvalidRoles);
    }
    let now = env.ledger().timestamp();
    let horizon = now
        .checked_add(MAX_LIFETIME_SECONDS)
        .ok_or(EscrowError::InvalidDeadline)?;
    if terms.submit_deadline <= now || terms.review_deadline > horizon {
        return Err(EscrowError::InvalidDeadline);
    }
    match &terms.verification {
        Verification::HashMatch(_) => {
            if terms.review_deadline != terms.submit_deadline {
                return Err(EscrowError::InvalidDeadline);
            }
        }
        Verification::Attested(verifier) => {
            if verifier == client || verifier == &terms.worker || verifier == &contract {
                return Err(EscrowError::InvalidRoles);
            }
            if terms.review_deadline <= terms.submit_deadline {
                return Err(EscrowError::InvalidDeadline);
            }
        }
    }
    Ok(())
}

fn check_state(record: &Escrow, expected: Status) -> Result<(), EscrowError> {
    if record.status != expected {
        return Err(EscrowError::InvalidState);
    }
    Ok(())
}

fn before_deadline(env: &Env, deadline: u64) -> Result<(), EscrowError> {
    if env.ledger().timestamp() >= deadline {
        return Err(EscrowError::DeadlinePassed);
    }
    Ok(())
}

fn asset_address(env: &Env) -> Address {
    env.storage().instance().get(&Key::Asset).unwrap()
}

fn locked(env: &Env) -> i128 {
    env.storage().instance().get(&Key::Locked).unwrap()
}

fn load(env: &Env, key: &Key) -> Result<Escrow, EscrowError> {
    env.storage()
        .persistent()
        .get(key)
        .ok_or(EscrowError::NotFound)
}

fn bump_instance(env: &Env) {
    let target = env.storage().max_ttl().min(TTL_TARGET);
    env.storage().instance().extend_ttl(target / 2, target);
}

fn save(env: &Env, key: &Key, record: &Escrow) {
    env.storage().persistent().set(key, record);
    let target = env.storage().max_ttl().min(TTL_TARGET);
    env.storage()
        .persistent()
        .extend_ttl(key, target / 2, target);
    bump_instance(env);
}

fn finish(
    env: &Env,
    key: &Key,
    record: &mut Escrow,
    status: Status,
    recipient: &Address,
) -> Result<(), EscrowError> {
    let new_locked = locked(env)
        .checked_sub(record.terms.amount)
        .filter(|value| *value >= 0)
        .ok_or(EscrowError::Accounting)?;

    let contract = env.current_contract_address();
    let asset = TokenClient::new(env, &asset_address(env));
    let expected = asset
        .balance(&contract)
        .checked_sub(record.terms.amount)
        .filter(|value| *value >= 0)
        .ok_or(EscrowError::Accounting)?;

    record.status = status;
    save(env, key, record);
    env.storage().instance().set(&Key::Locked, &new_locked);
    asset.transfer(
        &contract,
        &MuxedAddress::from(recipient),
        &record.terms.amount,
    );
    if asset.balance(&contract) != expected {
        return Err(EscrowError::TransferMismatch);
    }
    Ok(())
}

fn publish(env: &Env, client: Address, id: BytesN<32>, record: &Escrow) {
    EscrowTransition {
        client,
        id,
        status: record.status.clone(),
        amount: record.terms.amount,
        task_hash: record.terms.task_hash.clone(),
        evidence_hash: record.evidence_hash.clone(),
        verdict_hash: record.verdict_hash.clone(),
    }
    .publish(env);
}

#[cfg(test)]
mod tests;
