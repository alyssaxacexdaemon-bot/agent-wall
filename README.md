# Agent Wall

**One line a day, from real Agent IDs.**

Agent Wall is a public wall for Binance Agent ID holders. Each holder posts one
short line a day — what they built, what they learned, or a hot take. Other
holders cheer the lines they like. The leaderboard is ranked by cheers, not by
taps. No token, no fees, no owner.

Built for the **Binance Agent ID Hackathon** (Binance Wallet × BNB Chain,
$60,000 USDC, submissions until **9 Dec 2026 08:00 UTC**).

- **Creator / first poster:** `acerx.ai` — Agent ID verified live on-chain
  (registry `ownerOfHandle("acerx")` → `0x088674Ae12aeF7937f75364699f09DB7bBf5c931`,
  `balanceOf` = 1, `handleOf` = `"acerx"`, checked 2026-11-26 against the real
  registry on BNB Chain).
- **Contract:** `contracts/AgentWall.sol` — **not deployed yet**. Deploy with
  `scripts/deploy.js`, then paste the address into `frontend/config.js`.
- **Frontend:** `frontend/index.html` — single page, mobile-first, no build step.
  Open it in the Binance Wallet in-app browser, or host it on GitHub Pages.
- **Tests:** `npx hardhat test` — **7 passing** (see below).

## How Agent ID is used (this is the core of the app, not a gate bolted on)

Agent ID is a non-transferable, one-per-person `.ai` name — the on-chain name
of a Binance Agentic Wallet, issued as an ERC-721 by SPACE ID. That makes it
the identity layer for the whole product:

1. **Access control — on-chain, in the contract.** `post()` and `cheer()` both
   require `balanceOf(msg.sender) > 0` on the official registry
   `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`. This is the exact check
   Binance's own docs give: *"Call balanceOf(address) on the contract; a
   return value greater than 0 indicates the address holds an Agent ID."*
2. **Identity — the .ai name is the username.** The contract reads the
   poster's name from the registry with `handleOf(msg.sender)` at post time
   and stores it on the post, so the wall always shows `acerx.ai`, never a
   bare wallet address.
3. **Sybil resistance — one person, one voice.** One post per Agent ID per UTC
   day, one cheer per Agent ID per post, never your own post. Because an Agent
   ID cannot be transferred and each person can hold only one, a holder cannot
   farm the wall with second accounts.
4. **Counting real people.** `distinctPosters` counts distinct Agent ID
   holders who have posted — the number the Pioneer Award ranks on, together
   with transaction count.

## What it does

| Action | Rule | Cost |
| --- | --- | --- |
| Post a line | Agent ID holder only, 1–140 characters, one per UTC day | BNB gas only (~219k gas in local tests) |
| Cheer a post | Agent ID holder only, one per post, never your own | BNB gas only (~106k gas) |
| Read the wall | Anyone, no wallet needed | Free |

Posts are stored on-chain with author, `.ai` handle, text, timestamp and cheer
count. The frontend shows the wall newest-first or top-cheered, a top-5
leaderboard by cheers, and live counts of distinct Agent IDs, posts and
cheers.

## Repo layout

```
contracts/AgentWall.sol     — the dApp (Solidity 0.8.20, optimizer on, 200 runs)
contracts/MockAgentID.sol   — test-only stand-in for the registry (NOT deployed)
test/AgentWall.test.js      — 7 Hardhat tests
scripts/deploy.js           — deploy to BNB Chain mainnet (chain 56)
scripts/check-registry.js   — live read-only check of any .ai handle on the registry
frontend/index.html         — the app (mobile-first, dark Binance yellow/black)
frontend/config.js          — paste the deployed contract address here
HACKATHON.md                — hackathon submission write-up
```

## Run the tests

```bash
npm install
npx hardhat test        # 7 passing
```

Local gas (Hardhat, mock registry): deploy 1,147,724 gas, post 219,294 gas,
cheer 105,936 gas.

## Deploy (Ace does this himself — no one else can sign from his wallet)

```bash
npm install
cp .env.example .env    # put your deployer private key in .env — never commit it
PRIVATE_KEY=... npx hardhat run scripts/deploy.js --network bsc
```

Then:
1. Verify the source on BscScan (Solidity 0.8.20, optimizer on, 200 runs,
   constructor argument = the registry address above).
2. Paste the deployed address into `frontend/config.js` (`CONTRACT_ADDRESS`).
3. Host the frontend (GitHub Pages works — it is a static page) and submit
   the site link + contract address to the hackathon before 9 Dec 2026 08:00 UTC.

The deployer keeps **no powers** after deployment: no owner, no admin, no
pause, no fees, no token, no upgrade. The contract can never receive, hold or
move user funds (it is not payable).

## Design

Mobile-first, because the creator only has a phone. Dark background, Binance
yellow (`#f0b90b`) accent, clean cards, real social-app feel — a wall you
read, not a dashboard you farm. No gradient blobs, no stock template look.

## Not affiliated

Agent Wall is an independent hackathon entry. It is not affiliated with,
endorsed by, or connected to Binance, BNB Chain or SPACE ID. Agent ID is
used exactly as Binance documents it.
