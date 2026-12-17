#![no_std]

use soroban_sdk::{contract, contractimpl};

/// Build-only smoke contract. No escrow, token movement or authorization exists yet.
#[contract]
pub struct Foundation;

#[contractimpl]
impl Foundation {
    pub fn version() -> u32 {
        1
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::Env;

    #[test]
    fn scaffold_contract_registers_and_invokes() {
        let env = Env::default();
        let id = env.register(Foundation, ());
        let client = FoundationClient::new(&env, &id);
        assert_eq!(client.version(), 1);
    }
}
