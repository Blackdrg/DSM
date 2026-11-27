# DSM Coin Project Decisions & Architectural Log

## ADR-001: Blockchain Network Selection
- **Decision:** Deploy on BNB Smart Chain (BSC).
- **Rationale:** BSC provides low transaction fees (<$0.05), rapid 3-second block times, full EVM tooling compatibility, and robust decentralized exchange (PancakeSwap) liquidity.
- **Alternatives Considered:** Ethereum Mainnet (prohibitive gas fees for community meme coin), Polygon / Arbitrum (smaller retail meme ecosystem compared to BSC).

## ADR-002: Token Contract Simplicity & Immutability
- **Decision:** Standard fixed-supply ERC-20 contract without upgradability, minting, or custom taxes.
- **Rationale:** Minimizes audit complexity, completely eliminates rug-pull and honeypot vectors, and establishes immediate community trust.
- **Trade-off:** Advanced token features (e.g. staking, on-chain voting) must be deployed as external peripheral contracts rather than modifying the base token.

## ADR-003: Brand & Visual Identity
- **Decision:** Black & Gold palette (#0a0a0a, #141414, #d4af37, #f3e5ab).
- **Rationale:** Establishes a premium, memorable aesthetic distinguishing DSM from generic meme tokens while maintaining high contrast and accessibility.

## ADR-004: Phased Governance Model
- **Decision:** Begin with off-chain advisory governance before evaluating on-chain smart contract voting.
- **Rationale:** Prevents voter fatigue and excessive gas friction in early growth phases while establishing transparent community discourse.
