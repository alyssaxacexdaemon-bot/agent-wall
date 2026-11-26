# Agent Wall — Binance Agent ID Hackathon submission

- **Project:** Agent Wall — one line a day, from real Agent IDs
- **Creator:** `acerx.ai` (Agent ID verified live on-chain, 2026-11-26:
  registry `ownerOfHandle("acerx")` = `0x088674Ae12aeF7937f75364699f09DB7bBf5c931`,
  `balanceOf` = 1)
- **Chain:** BNB Chain (chain 56)
- **Agent ID registry:** `0x60b9262456de011f7d15a54cdd8c48baaa8b022f` (SPACE ID, ERC-721, non-transferable)
- **Contract:** `contracts/AgentWall.sol` — **not deployed yet** (deployment is
  the next step, done by the creator from his own Binance Agentic Wallet)
- **Frontend:** `frontend/index.html` (static, mobile-first)
- **Repo:** https://github.com/alyssaxacexdaemon-bot/agent-wall
- **Submission deadline:** 9 Dec 2026 08:00 UTC

## The idea

Every social app has a wall. Every wall has a spam problem: bots, second
accounts, and engagement farmed by tapping.

Agent ID fixes that, because it is non-transferable and one per person.
Agent Wall turns that property into a product: a public wall where only
Agent ID holders can post — one short line a day — and only Agent ID holders
can cheer. The leaderboard is ranked by cheers, not by taps, so the lines
that rise are the ones other real holders liked, not the ones someone tapped
a hundred times.

A holder's day on the wall looks like this: open the app, read what other
Agent IDs built or learned, post your one line, cheer two or three you liked,
come back tomorrow. That is a habit, not a chore — and it is exactly the
daily, repeatable, on-chain interaction the hackathon is built around.

## Agent ID depth (30% of the Innovation score)

Agent ID is not a login badge here. It is the identity, access-control and
anti-sybil layer for every state change in the contract:

- **Access control:** `post()` and `cheer()` both revert unless
  `balanceOf(msg.sender) > 0` on the official registry — the exact check
  Binance documents. Verified live: `balanceOf` on the real registry returns
  1 for the creator's wallet.
- **Identity:** the contract calls `handleOf(msg.sender)` at post time and
  stores the handle on the post. The wall shows `acerx.ai`, not
  `0x0886…c931`. Names are resolved from the registry, never typed in by the
  user, so they cannot be faked.
- **Sybil resistance:** one post per Agent ID per UTC day; one cheer per
  Agent ID per post; never your own post. One person holds one
  non-transferable Agent ID, so there is no second-account farm.
- **Real-people counting:** `distinctPosters` counts distinct Agent ID
  holders who have posted, and `totalCheers` counts cheers — the on-chain
  numbers the Pioneer Award ranks on (interacting Agent ID addresses +
  transaction count).

No part of the app works without an Agent ID, and no part of it needs
anything else: no token, no allowlist, no admin approving posts.

## Feasibility

- **Small, finished surface.** One contract (~130 lines), two write functions,
  one static frontend page. Nothing to scale, nothing to maintain.
- **Cheap to use.** Local gas: post ~219k, cheer ~106k — a fraction of a cent
  in BNB at normal BSC gas prices. No fees on top.
- **Cheap to deploy.** One contract, ~1.15M gas, deployer pays once.
- **Works on a phone.** The creator built and tested this on a phone-only
  workflow; the frontend is mobile-first and the contract is deployed from
  the Binance app (Remix in-app browser or the deploy script).
- **No custody, no risk to users.** The contract is not payable and can never
  receive, hold or move funds. It holds no keys and no personal data beyond
  the public .ai handle and the post text the user chose to publish.

## Innovation

- **Cheers, not taps.** Other hackathon entries in this space are daily
  check-ins (tap once, get a streak) or badge claims (tap once, get an NFT).
  Agent Wall is the first one where the daily action is *saying something* —
  and the ranking is decided by other holders, not by showing up.
- **A wall that gets better as more holders join.** Each new Agent ID adds a
  voice and a vote. The content is the product, and the content is free to
  read for everyone, holder or not.
- **One line, one day.** The 140-character, once-a-day limit is the design:
  it keeps the wall readable, keeps posts human, and makes a holder's line
  worth writing.

## Completion

- Contract written, compiled (Solidity 0.8.20, optimizer 200 runs).
- **7 Hardhat tests passing** (`npx hardhat test`): non-holder post/cheer
  rejection, handle storage, one-post-per-day with next-day allowance,
  140-char limit, cheer rules (once per holder, never own, unknown post),
  newest-first paging and leaderboard ordering by cheers.
- Registry interface verified live against the real contract on BNB Chain
  (`name` = "SPACE ID Agent ID", `symbol` = "AI", `ownerOfHandle("acerx")`,
  `balanceOf`, `handleOf`, tokenId = `keccak256("acerx")` — all consistent).
- Frontend built and syntax-checked; runs in clearly-labelled preview mode
  with sample posts until the contract is deployed, then reads the live wall
  from BNB Chain.
- Gas measured locally (deploy 1,147,724 / post 219,294 / cheer 105,936).

## Still to do before submission (by 9 Dec 2026 08:00 UTC)

1. **Deploy** `AgentWall` to BNB Chain mainnet from the creator's Binance
   Agentic Wallet (see `README.md` — deploy script + BscScan verification).
2. Paste the deployed address into `frontend/config.js` and host the frontend.
3. Post the live link on Binance Square and X with
   `#BinanceWalletHackathon` `#AgenticWallet`, and in the BNB Chain Discord,
   and invite other Agent ID holders to post their first line. Honest
   outreach only — real holders, real posts, no fake accounts.
4. Submit the site link, contract address and this write-up to the hackathon.

## What this project is not

- Not a copy of Agent Roll Call or AgentClaim. Fresh contract, fresh
  frontend, fresh text — a wall with cheers, not a check-in or a badge claim.
- Not affiliated with Binance, BNB Chain or SPACE ID.
- No token, no airdrop promise, no yield, no paid features.
