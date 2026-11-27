# DSM Coin Privacy Policy & Data Minimization Notice

**Last Updated:** November 2026

## 1. Principles of Data Minimization
DSM Coin is committed to minimizing data collection. We believe in privacy by design and decentralized sovereignty.

## 2. Information We Do NOT Collect
We do **not** collect, solicit, or store:
- User names, physical addresses, or phone numbers
- Email addresses
- Passwords or credentials
- Government-issued identification documents
- Private cryptographic keys or seed phrases (BIP-39 mnemonics)

## 3. Information We Process
1. **Public Blockchain Addresses:** When you authenticate with Sign-In with Ethereum (SIWE) or interact with the smart contracts, your public EVM address is processed to authenticate sessions, check token balances, and index on-chain events. Public addresses on BNB Smart Chain are inherently public by nature of open distributed ledgers.
2. **Ephemeral Session Nonces:** A random single-use nonce is generated to prevent signature replay attacks. Upon cryptographic signature verification, the nonce is consumed and converted to a temporary session token.
3. **Optional Display Names:** Users may optionally provide an off-chain alias for the community governance dashboard, editable at any time.
4. **Server Logs & Security Telemetry:** Standard server telemetry (IP address for rate-limiting, user-agent, response codes) is retained ephemerally solely to mitigate denial-of-service abuse.

## 4. Third-Party Interactions
The frontend communicates directly with public BNB Smart Chain RPC providers (such as Binance public RPC nodes) to read contract balances. These RPC providers may receive your IP address in accordance with standard internet protocol communication.
