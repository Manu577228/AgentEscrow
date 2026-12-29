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

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger as _, MockAuth, MockAuthInvoke},
    token::StellarAssetClient,
    IntoVal,
};

const START: u64 = 1_000;
const SUBMIT: u64 = START + 100;
const REVIEW: u64 = START + 200;
const STAKE: i128 = 1_000;
const INITIAL_BALANCE: i128 = 10_000;

struct Fixture {
    env: Env,
    asset: Address,
    contract: Address,
    client: Address,
    worker: Address,
    verifier: Address,
    outsider: Address,
    id: BytesN<32>,
}

impl Fixture {
    fn new() -> Self {
        let env = Env::default();
        env.ledger().set_timestamp(START);
        let admin = Address::generate(&env);
        let client = Address::generate(&env);
        let worker = Address::generate(&env);
        let verifier = Address::generate(&env);
        let outsider = Address::generate(&env);
        let asset = env.register_stellar_asset_contract_v2(admin).address();
        env.mock_all_auths();
        StellarAssetClient::new(&env, &asset).mint(&client, &INITIAL_BALANCE);
        StellarAssetClient::new(&env, &asset).mint(&outsider, &INITIAL_BALANCE);
        env.set_auths(&[]);
        let contract = env.register(AgentEscrow, (asset.clone(),));
        let id = BytesN::from_array(&env, &[1; 32]);
        Self {
            env,
            asset,
            contract,
            client,
            worker,
            verifier,
            outsider,
            id,
        }
    }

    fn api(&self) -> AgentEscrowClient<'_> {
        AgentEscrowClient::new(&self.env, &self.contract)
    }

    fn token(&self) -> TokenClient<'_> {
        TokenClient::new(&self.env, &self.asset)
    }

    fn hash(&self, value: u8) -> BytesN<32> {
        BytesN::from_array(&self.env, &[value; 32])
    }

    fn artifact(&self) -> Bytes {
        Bytes::from_slice(&self.env, b"public content-addressed artifact")
    }

    fn terms(&self, mode: Verification) -> Agreement {
        let review_deadline = if matches!(mode, Verification::Attested(_)) {
            REVIEW
        } else {
            SUBMIT
        };
        Agreement {
            worker: self.worker.clone(),
            amount: STAKE,
            task_hash: self.hash(2),
            verification: mode,
            submit_deadline: SUBMIT,
            review_deadline,
        }
    }

    fn hash_terms(&self) -> Agreement {
        self.terms(Verification::HashMatch(
            self.env.crypto().sha256(&self.artifact()).to_bytes(),
        ))
    }

    fn attested_terms(&self) -> Agreement {
        self.terms(Verification::Attested(self.verifier.clone()))
    }

    fn create_for(&self, who: &Address, id: &BytesN<32>, terms: &Agreement) -> Escrow {
        let to = MuxedAddress::from(&self.contract);
        self.api()
            .mock_auths(&[MockAuth {
                address: who,
                invoke: &MockAuthInvoke {
                    contract: &self.contract,
                    fn_name: "create",
                    args: (who, id, terms).into_val(&self.env),
                    sub_invokes: &[MockAuthInvoke {
                        contract: &self.asset,
                        fn_name: "transfer",
                        args: (who, &to, &terms.amount).into_val(&self.env),
                        sub_invokes: &[],
                    }],
                },
            }])
            .create(who, id, terms)
    }

    fn create(&self, terms: &Agreement) {
        assert_eq!(
            self.create_for(&self.client, &self.id, terms).status,
            Status::Funded
        );
    }

    fn prove(&self, artifact: &Bytes) -> Escrow {
        self.api()
            .mock_auths(&[MockAuth {
                address: &self.worker,
                invoke: &MockAuthInvoke {
                    contract: &self.contract,
                    fn_name: "prove",
                    args: (&self.client, &self.id, artifact).into_val(&self.env),
                    sub_invokes: &[],
                },
            }])
            .prove(&self.client, &self.id, artifact)
    }

    fn submit(&self, digest: &BytesN<32>) -> Escrow {
        self.api()
            .mock_auths(&[MockAuth {
                address: &self.worker,
                invoke: &MockAuthInvoke {
                    contract: &self.contract,
                    fn_name: "submit",
                    args: (&self.client, &self.id, digest).into_val(&self.env),
                    sub_invokes: &[],
                },
            }])
            .submit(&self.client, &self.id, digest)
    }

    fn resolve(&self, evidence: &BytesN<32>, verdict: &BytesN<32>, approve: bool) -> Escrow {
        self.api()
            .mock_auths(&[MockAuth {
                address: &self.verifier,
                invoke: &MockAuthInvoke {
                    contract: &self.contract,
                    fn_name: "resolve",
                    args: (&self.client, &self.id, evidence, verdict, approve).into_val(&self.env),
                    sub_invokes: &[],
                },
            }])
            .resolve(&self.client, &self.id, evidence, verdict, &approve)
    }

    fn assert_balances(&self, payer: i128, worker: i128, held: i128) {
        assert_eq!(self.token().balance(&self.client), payer);
        assert_eq!(self.token().balance(&self.worker), worker);
        assert_eq!(self.token().balance(&self.contract), held);
        assert_eq!(self.api().locked_total(), held);
    }
}

#[test]
fn hash_proof_settles_exact_asset_amount_and_cannot_replay() {
    let f = Fixture::new();
    f.create(&f.hash_terms());
    f.assert_balances(INITIAL_BALANCE - STAKE, 0, STAKE);
    let result = f.prove(&f.artifact());
    assert_eq!(result.status, Status::Settled);
    assert_eq!(
        result.evidence_hash,
        Some(f.env.crypto().sha256(&f.artifact()).to_bytes())
    );
    f.assert_balances(INITIAL_BALANCE - STAKE, STAKE, 0);
    assert_eq!(
        f.api().try_prove(&f.client, &f.id, &f.artifact()),
        Err(Ok(EscrowError::InvalidState))
    );
    assert_eq!(
        f.api().try_refund_expired(&f.client, &f.id),
        Err(Ok(EscrowError::InvalidState))
    );
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &f.hash_terms()),
        Err(Ok(EscrowError::Duplicate))
    );
    f.assert_balances(INITIAL_BALANCE - STAKE, STAKE, 0);
}

#[test]
fn wrong_or_oversize_hash_artifact_does_not_settle() {
    let f = Fixture::new();
    f.create(&f.hash_terms());
    f.env.mock_all_auths();
    let wrong = Bytes::from_slice(&f.env, b"wrong bytes");
    assert_eq!(
        f.api().try_prove(&f.client, &f.id, &wrong),
        Err(Ok(EscrowError::EvidenceMismatch))
    );
    let too_big = Bytes::from_slice(&f.env, &[0; 4097]);
    assert_eq!(
        f.api().try_prove(&f.client, &f.id, &too_big),
        Err(Ok(EscrowError::InvalidProofSize))
    );
    let empty = Bytes::new(&f.env);
    assert_eq!(
        f.api().try_prove(&f.client, &f.id, &empty),
        Err(Ok(EscrowError::InvalidProofSize))
    );
    assert_eq!(f.api().get(&f.client, &f.id).status, Status::Funded);
    f.assert_balances(INITIAL_BALANCE - STAKE, 0, STAKE);
}

#[test]
fn missing_payer_auth_or_missing_nested_token_auth_fails_atomically() {
    let f = Fixture::new();
    let terms = f.hash_terms();
    assert!(f.api().try_create(&f.client, &f.id, &terms).is_err());
    let top_level_only = f
        .api()
        .mock_auths(&[MockAuth {
            address: &f.client,
            invoke: &MockAuthInvoke {
                contract: &f.contract,
                fn_name: "create",
                args: (&f.client, &f.id, &terms).into_val(&f.env),
                sub_invokes: &[],
            },
        }])
        .try_create(&f.client, &f.id, &terms);
    assert!(top_level_only.is_err());
    assert_eq!(
        f.api().try_get(&f.client, &f.id),
        Err(Ok(EscrowError::NotFound))
    );
    f.assert_balances(INITIAL_BALANCE, 0, 0);
}

#[test]
fn outsider_cannot_prove_on_behalf_of_worker() {
    let f = Fixture::new();
    f.create(&f.hash_terms());
    let artifact = f.artifact();
    assert!(f
        .api()
        .mock_auths(&[MockAuth {
            address: &f.outsider,
            invoke: &MockAuthInvoke {
                contract: &f.contract,
                fn_name: "prove",
                args: (&f.client, &f.id, &artifact).into_val(&f.env),
                sub_invokes: &[],
            },
        }])
        .try_prove(&f.client, &f.id, &artifact)
        .is_err());
    f.assert_balances(INITIAL_BALANCE - STAKE, 0, STAKE);
    assert_eq!(f.api().get(&f.client, &f.id).status, Status::Funded);
}

#[test]
fn deadlines_are_exclusive_for_actions_and_inclusive_for_refunds() {
    let f = Fixture::new();
    f.create(&f.hash_terms());
    f.env.ledger().set_timestamp(SUBMIT - 1);
    assert_eq!(
        f.api().try_refund_expired(&f.client, &f.id),
        Err(Ok(EscrowError::NotExpired))
    );
    f.env.ledger().set_timestamp(SUBMIT);
    assert_eq!(
        f.api().try_prove(&f.client, &f.id, &f.artifact()),
        Err(Ok(EscrowError::DeadlinePassed))
    );
    f.env.set_auths(&[]);
    assert_eq!(
        f.api().refund_expired(&f.client, &f.id).status,
        Status::Expired
    );
    f.assert_balances(INITIAL_BALANCE, 0, 0);
    assert_eq!(
        f.api().try_refund_expired(&f.client, &f.id),
        Err(Ok(EscrowError::InvalidState))
    );
}

#[test]
fn attested_approval_binds_exact_evidence_and_report() {
    let f = Fixture::new();
    f.create(&f.attested_terms());
    let evidence = f.hash(7);
    let verdict = f.hash(8);
    assert_eq!(f.submit(&evidence).status, Status::Submitted);
    f.assert_balances(INITIAL_BALANCE - STAKE, 0, STAKE);
    assert!(f
        .api()
        .mock_auths(&[MockAuth {
            address: &f.outsider,
            invoke: &MockAuthInvoke {
                contract: &f.contract,
                fn_name: "resolve",
                args: (&f.client, &f.id, &evidence, &verdict, true).into_val(&f.env),
                sub_invokes: &[],
            },
        }])
        .try_resolve(&f.client, &f.id, &evidence, &verdict, &true)
        .is_err());
    f.env.mock_all_auths();
    assert_eq!(
        f.api()
            .try_resolve(&f.client, &f.id, &f.hash(9), &verdict, &true),
        Err(Ok(EscrowError::EvidenceMismatch))
    );
    f.assert_balances(INITIAL_BALANCE - STAKE, 0, STAKE);
    let result = f.resolve(&evidence, &verdict, true);
    assert_eq!(result.status, Status::Settled);
    assert_eq!(result.verdict_hash, Some(verdict));
    f.assert_balances(INITIAL_BALANCE - STAKE, STAKE, 0);
    assert_eq!(
        f.api().try_submit(&f.client, &f.id, &evidence),
        Err(Ok(EscrowError::InvalidState))
    );
}

#[test]
fn outsider_cannot_submit_attested_evidence() {
    let f = Fixture::new();
    f.create(&f.attested_terms());
    let evidence = f.hash(7);
    assert!(f
        .api()
        .mock_auths(&[MockAuth {
            address: &f.outsider,
            invoke: &MockAuthInvoke {
                contract: &f.contract,
                fn_name: "submit",
                args: (&f.client, &f.id, &evidence).into_val(&f.env),
                sub_invokes: &[],
            },
        }])
        .try_submit(&f.client, &f.id, &evidence)
        .is_err());
    assert_eq!(f.api().get(&f.client, &f.id).status, Status::Funded);
    f.assert_balances(INITIAL_BALANCE - STAKE, 0, STAKE);
}

#[test]
fn attestation_authorization_cannot_be_replayed_for_another_agreement() {
    let f = Fixture::new();
    let other = f.hash(11);
    let evidence = f.hash(7);
    let verdict = f.hash(8);
    f.create(&f.attested_terms());
    f.create_for(&f.client, &other, &f.attested_terms());
    f.submit(&evidence);
    f.api()
        .mock_auths(&[MockAuth {
            address: &f.worker,
            invoke: &MockAuthInvoke {
                contract: &f.contract,
                fn_name: "submit",
                args: (&f.client, &other, &evidence).into_val(&f.env),
                sub_invokes: &[],
            },
        }])
        .submit(&f.client, &other, &evidence);
    assert!(f
        .api()
        .mock_auths(&[MockAuth {
            address: &f.verifier,
            invoke: &MockAuthInvoke {
                contract: &f.contract,
                fn_name: "resolve",
                args: (&f.client, &f.id, &evidence, &verdict, true).into_val(&f.env),
                sub_invokes: &[],
            },
        }])
        .try_resolve(&f.client, &other, &evidence, &verdict, &true)
        .is_err());
    f.assert_balances(INITIAL_BALANCE - STAKE * 2, 0, STAKE * 2);
    assert_eq!(f.resolve(&evidence, &verdict, true).status, Status::Settled);
    assert_eq!(f.api().get(&f.client, &other).status, Status::Submitted);
    f.assert_balances(INITIAL_BALANCE - STAKE * 2, STAKE, STAKE);
    f.env.mock_all_auths();
    assert_eq!(
        f.api()
            .resolve(&f.client, &other, &evidence, &verdict, &false)
            .status,
        Status::Rejected
    );
    f.assert_balances(INITIAL_BALANCE - STAKE, STAKE, 0);
}

#[test]
fn attested_rejection_refunds_and_is_terminal() {
    let f = Fixture::new();
    f.create(&f.attested_terms());
    let evidence = f.hash(7);
    let verdict = f.hash(8);
    f.submit(&evidence);
    assert_eq!(
        f.resolve(&evidence, &verdict, false).status,
        Status::Rejected
    );
    f.assert_balances(INITIAL_BALANCE, 0, 0);
    assert_eq!(
        f.api()
            .try_resolve(&f.client, &f.id, &evidence, &verdict, &true),
        Err(Ok(EscrowError::InvalidState))
    );
}

#[test]
fn attested_worker_and_verifier_timeouts_have_distinct_cutoffs() {
    let f = Fixture::new();
    f.create(&f.attested_terms());
    let evidence = f.hash(7);
    f.submit(&evidence);
    f.env.ledger().set_timestamp(SUBMIT);
    assert_eq!(
        f.api().try_refund_expired(&f.client, &f.id),
        Err(Ok(EscrowError::NotExpired))
    );
    f.env.ledger().set_timestamp(REVIEW);
    assert_eq!(
        f.api()
            .try_resolve(&f.client, &f.id, &evidence, &f.hash(8), &true),
        Err(Ok(EscrowError::DeadlinePassed))
    );
    f.env.set_auths(&[]);
    assert_eq!(
        f.api().refund_expired(&f.client, &f.id).status,
        Status::Expired
    );
    f.assert_balances(INITIAL_BALANCE, 0, 0);
}

#[test]
fn unattested_late_submission_cannot_block_refund() {
    let f = Fixture::new();
    f.create(&f.attested_terms());
    f.env.ledger().set_timestamp(SUBMIT);
    assert_eq!(
        f.api().try_submit(&f.client, &f.id, &f.hash(7)),
        Err(Ok(EscrowError::DeadlinePassed))
    );
    assert_eq!(
        f.api().refund_expired(&f.client, &f.id).status,
        Status::Expired
    );
    f.assert_balances(INITIAL_BALANCE, 0, 0);
}

#[test]
fn duplicate_ids_are_scoped_to_client_and_multi_escrow_funds_are_conserved() {
    let f = Fixture::new();
    let terms = f.hash_terms();
    f.create(&terms);
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::Duplicate))
    );
    assert_eq!(
        f.create_for(&f.outsider, &f.id, &terms).status,
        Status::Funded
    );
    assert_eq!(f.api().locked_total(), STAKE * 2);
    assert_eq!(f.token().balance(&f.contract), STAKE * 2);
    f.prove(&f.artifact());
    assert_eq!(f.api().locked_total(), STAKE);
    assert_eq!(f.token().balance(&f.contract), STAKE);
    assert_eq!(f.api().get(&f.outsider, &f.id).status, Status::Funded);
    f.env.ledger().set_timestamp(SUBMIT);
    assert_eq!(
        f.api().refund_expired(&f.outsider, &f.id).status,
        Status::Expired
    );
    assert_eq!(f.token().balance(&f.outsider), INITIAL_BALANCE);
    f.assert_balances(INITIAL_BALANCE - STAKE, STAKE, 0);
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::InvalidDeadline))
    );
}

#[test]
fn invalid_terms_never_lock_funds() {
    let f = Fixture::new();
    let mut terms = f.hash_terms();
    terms.amount = 0;
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::InvalidAmount))
    );
    terms.amount = -1;
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::InvalidAmount))
    );
    terms.amount = MAX_AMOUNT + 1;
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::InvalidAmount))
    );
    terms.amount = STAKE;
    terms.worker = f.client.clone();
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::InvalidRoles))
    );
    terms = f.attested_terms();
    terms.verification = Verification::Attested(f.worker.clone());
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::InvalidRoles))
    );
    terms = f.hash_terms();
    terms.submit_deadline = START + MAX_LIFETIME_SECONDS + 1;
    terms.review_deadline = terms.submit_deadline;
    assert_eq!(
        f.api().try_create(&f.client, &f.id, &terms),
        Err(Ok(EscrowError::InvalidDeadline))
    );
    f.assert_balances(INITIAL_BALANCE, 0, 0);
}

#[test]
fn insufficient_balance_reverts_funding_record_and_accounting() {
    let f = Fixture::new();
    let mut terms = f.hash_terms();
    terms.amount = INITIAL_BALANCE + 1;
    f.env.mock_all_auths();
    assert!(f.api().try_create(&f.client, &f.id, &terms).is_err());
    assert_eq!(
        f.api().try_get(&f.client, &f.id),
        Err(Ok(EscrowError::NotFound))
    );
    f.assert_balances(INITIAL_BALANCE, 0, 0);
}

#[test]
fn verification_modes_cannot_be_interchanged_or_evidence_overwritten() {
    let f = Fixture::new();
    f.create(&f.hash_terms());
    assert_eq!(
        f.api().try_submit(&f.client, &f.id, &f.hash(7)),
        Err(Ok(EscrowError::WrongMode))
    );

    let f = Fixture::new();
    f.create(&f.attested_terms());
    assert_eq!(
        f.api().try_prove(&f.client, &f.id, &f.artifact()),
        Err(Ok(EscrowError::WrongMode))
    );
    let evidence = f.hash(7);
    f.submit(&evidence);
    assert_eq!(
        f.api().try_submit(&f.client, &f.id, &f.hash(8)),
        Err(Ok(EscrowError::InvalidState))
    );
    assert_eq!(f.api().get(&f.client, &f.id).evidence_hash, Some(evidence));
}

#[test]
fn unsolicited_tokens_do_not_increase_or_displace_obligations() {
    let f = Fixture::new();
    f.create(&f.hash_terms());
    f.env.mock_all_auths();
    f.token()
        .transfer(&f.outsider, &MuxedAddress::from(&f.contract), &42);
    assert_eq!(f.api().locked_total(), STAKE);
    assert_eq!(f.token().balance(&f.contract), STAKE + 42);
    f.prove(&f.artifact());
    assert_eq!(f.api().locked_total(), 0);
    assert_eq!(f.token().balance(&f.contract), 42);
    assert_eq!(f.token().balance(&f.worker), STAKE);
}
