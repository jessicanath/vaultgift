//! Vaultgift Escrow Contract
//!
//! A time-locked USDC escrow on Stellar Soroban.
//!
//! Flow:
//!   1. `initialize` — platform deploys contract with sender, recipient, amount, unlock_time.
//!   2. `fund`       — platform transfers USDC into the contract.
//!   3. `claim`      — recipient calls after unlock_time to receive USDC.
//!   4. `refund`     — sender calls before unlock_time to cancel and recover USDC.
//!
//! Storage keys use `DataKey` enum to avoid collisions.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, Env, Symbol,
};

// ── Storage keys ──────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Sender,
    Recipient,
    Token,       // USDC contract address
    Amount,      // stroops (7 decimal places)
    UnlockTime,  // Unix timestamp (seconds)
    Funded,
    Claimed,
    Refunded,
}

// ── Events ────────────────────────────────────────────────────────────────────

const TOPIC_FUNDED: &str   = "funded";
const TOPIC_CLAIMED: &str  = "claimed";
const TOPIC_REFUNDED: &str = "refunded";

// ── Contract ──────────────────────────────────────────────────────────────────

#[contract]
pub struct EscrowContract;

#[contractimpl]
impl EscrowContract {
    /// Initialize the escrow. Must be called once by the platform deployer.
    pub fn initialize(
        env: Env,
        sender: Address,
        recipient: Address,
        token: Address,
        amount: i128,
        unlock_time: u64,
    ) {
        // Prevent re-initialization
        if env.storage().instance().has(&DataKey::Sender) {
            panic!("already initialized");
        }
        if amount <= 0 {
            panic!("amount must be positive");
        }
        if unlock_time <= env.ledger().timestamp() {
            panic!("unlock_time must be in the future");
        }

        env.storage().instance().set(&DataKey::Sender,      &sender);
        env.storage().instance().set(&DataKey::Recipient,   &recipient);
        env.storage().instance().set(&DataKey::Token,       &token);
        env.storage().instance().set(&DataKey::Amount,      &amount);
        env.storage().instance().set(&DataKey::UnlockTime,  &unlock_time);
        env.storage().instance().set(&DataKey::Funded,      &false);
        env.storage().instance().set(&DataKey::Claimed,     &false);
        env.storage().instance().set(&DataKey::Refunded,    &false);

        // Extend TTL so the contract lives long enough
        env.storage().instance().extend_ttl(17_280, 17_280 * 30);
    }

    /// Fund the escrow. Caller must have approved the token transfer.
    /// Only the sender may fund, and only once.
    pub fn fund(env: Env, from: Address) {
        from.require_auth();

        let sender: Address = env.storage().instance().get(&DataKey::Sender).unwrap();
        if from != sender {
            panic!("only sender can fund");
        }
        let funded: bool = env.storage().instance().get(&DataKey::Funded).unwrap();
        if funded {
            panic!("already funded");
        }

        let token: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let amount: i128   = env.storage().instance().get(&DataKey::Amount).unwrap();

        token::Client::new(&env, &token).transfer(&from, &env.current_contract_address(), &amount);

        env.storage().instance().set(&DataKey::Funded, &true);
        env.events().publish((Symbol::new(&env, TOPIC_FUNDED),), (from, amount));
    }

    /// Claim the gift. Only the recipient may call, and only after unlock_time.
    pub fn claim(env: Env) {
        let recipient: Address = env.storage().instance().get(&DataKey::Recipient).unwrap();
        recipient.require_auth();

        let funded: bool   = env.storage().instance().get(&DataKey::Funded).unwrap();
        let claimed: bool  = env.storage().instance().get(&DataKey::Claimed).unwrap();
        let refunded: bool = env.storage().instance().get(&DataKey::Refunded).unwrap();

        if !funded   { panic!("not funded"); }
        if claimed   { panic!("already claimed"); }
        if refunded  { panic!("already refunded"); }

        let unlock_time: u64 = env.storage().instance().get(&DataKey::UnlockTime).unwrap();
        if env.ledger().timestamp() < unlock_time {
            panic!("gift is still locked");
        }

        let token: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let amount: i128   = env.storage().instance().get(&DataKey::Amount).unwrap();

        token::Client::new(&env, &token).transfer(&env.current_contract_address(), &recipient, &amount);

        env.storage().instance().set(&DataKey::Claimed, &true);
        env.events().publish((Symbol::new(&env, TOPIC_CLAIMED),), (recipient, amount));
    }

    /// Refund the gift back to the sender. Only callable before unlock_time.
    pub fn refund(env: Env) {
        let sender: Address = env.storage().instance().get(&DataKey::Sender).unwrap();
        sender.require_auth();

        let funded: bool   = env.storage().instance().get(&DataKey::Funded).unwrap();
        let claimed: bool  = env.storage().instance().get(&DataKey::Claimed).unwrap();
        let refunded: bool = env.storage().instance().get(&DataKey::Refunded).unwrap();

        if !funded   { panic!("not funded"); }
        if claimed   { panic!("already claimed"); }
        if refunded  { panic!("already refunded"); }

        let unlock_time: u64 = env.storage().instance().get(&DataKey::UnlockTime).unwrap();
        if env.ledger().timestamp() >= unlock_time {
            panic!("cannot refund after unlock time");
        }

        let token: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let amount: i128   = env.storage().instance().get(&DataKey::Amount).unwrap();

        token::Client::new(&env, &token).transfer(&env.current_contract_address(), &sender, &amount);

        env.storage().instance().set(&DataKey::Refunded, &true);
        env.events().publish((Symbol::new(&env, TOPIC_REFUNDED),), (sender, amount));
    }

    // ── View functions ────────────────────────────────────────────────────────

    pub fn get_sender(env: Env) -> Address {
        env.storage().instance().get(&DataKey::Sender).unwrap()
    }

    pub fn get_recipient(env: Env) -> Address {
        env.storage().instance().get(&DataKey::Recipient).unwrap()
    }

    pub fn get_amount(env: Env) -> i128 {
        env.storage().instance().get(&DataKey::Amount).unwrap()
    }

    pub fn get_unlock_time(env: Env) -> u64 {
        env.storage().instance().get(&DataKey::UnlockTime).unwrap()
    }

    pub fn is_funded(env: Env) -> bool {
        env.storage().instance().get(&DataKey::Funded).unwrap_or(false)
    }

    pub fn is_claimed(env: Env) -> bool {
        env.storage().instance().get(&DataKey::Claimed).unwrap_or(false)
    }

    pub fn is_refunded(env: Env) -> bool {
        env.storage().instance().get(&DataKey::Refunded).unwrap_or(false)
    }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{
        testutils::{Address as _, Ledger},
        token::{Client as TokenClient, StellarAssetClient},
        Env,
    };

    fn setup() -> (Env, Address, Address, Address, Address) {
        let env = Env::default();
        env.mock_all_auths();

        let sender    = Address::generate(&env);
        let recipient = Address::generate(&env);

        // Deploy a test token (SAC)
        let token_id = env.register_stellar_asset_contract_v2(sender.clone());
        let token    = token_id.address();

        // Mint USDC to sender
        StellarAssetClient::new(&env, &token).mint(&sender, &1_000_000_000);

        let contract_id = env.register(EscrowContract, ());
        (env, sender, recipient, token, contract_id)
    }

    #[test]
    fn test_full_happy_path() {
        let (env, sender, recipient, token, contract_id) = setup();
        let client = EscrowContractClient::new(&env, &contract_id);

        let unlock_time = env.ledger().timestamp() + 100;
        client.initialize(&sender, &recipient, &token, &100_000_000, &unlock_time);

        // Fund
        client.fund(&sender);
        assert!(client.is_funded());

        // Advance ledger past unlock
        env.ledger().with_mut(|l| l.timestamp = unlock_time + 1);

        // Claim
        client.claim();
        assert!(client.is_claimed());

        let bal = TokenClient::new(&env, &token).balance(&recipient);
        assert_eq!(bal, 100_000_000);
    }

    #[test]
    fn test_refund_before_unlock() {
        let (env, sender, recipient, token, contract_id) = setup();
        let client = EscrowContractClient::new(&env, &contract_id);

        let unlock_time = env.ledger().timestamp() + 1000;
        client.initialize(&sender, &recipient, &token, &50_000_000, &unlock_time);
        client.fund(&sender);

        let before = TokenClient::new(&env, &token).balance(&sender);
        client.refund();
        assert!(client.is_refunded());

        let after = TokenClient::new(&env, &token).balance(&sender);
        assert_eq!(after - before, 50_000_000);
    }

    #[test]
    #[should_panic(expected = "gift is still locked")]
    fn test_claim_before_unlock_panics() {
        let (env, sender, recipient, token, contract_id) = setup();
        let client = EscrowContractClient::new(&env, &contract_id);

        let unlock_time = env.ledger().timestamp() + 1000;
        client.initialize(&sender, &recipient, &token, &10_000_000, &unlock_time);
        client.fund(&sender);
        client.claim(); // should panic
    }
}
