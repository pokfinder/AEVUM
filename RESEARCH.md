# AEVUM · Crypto infrastructure research

Ada directs ten desks to study public incident reports, document evidence and turn recurring failures into protections for a proposed launchpad.

## Scope

This first design considers a fixed-supply Solana pilot. The public evidence library contains five historical incidents and a separate permissions reference. Personal notes and newly submitted summaries stay in the local browser. No agent probes services, controls wallets or moves funds.

The desks use local rules. They do not watch the internet in the background. Historical reports do not establish that a system is vulnerable today.

## Ada’s recommendation

Prioritize operator access and fund custody. These concerns recur across the reports. The sample is too small to estimate how often losses occur.

The buyer and the settlement program should independently check the same versioned sale terms. A mismatch puts the request on hold. Keep a separate refund balance for every sale.

1. **Define one sale**. Begin with a fixed-supply Solana token and a separate record for each sale. Agree on the exact mint, supply, price rule, total debit, fees, minimum allocation, release destination, deadline and refund terms. Publish a versioned copy for buyers to review.
2. **Keep signing outside the launchpad**. The buyer signs in their own wallet. The launchpad never requests a recovery phrase. Use a reviewed client build and limit analytics to fixed event and result codes.
3. **Check the same terms twice**. Before signing, show a plain-language preview from the final transaction. At settlement, enforce the approved sale terms independently of the website. A change, missing field or unsupported permission puts the request on hold. Changing a sale requires a new review and buyer consent.
4. **Separate funds and authority**. Design one vault per sale with no general operator withdrawal. Limit total releases, reserve refunds first and require independent, time-limited approvals for privileged changes. Use separate proposal, review and pause roles.
5. **Rehearse a safe shutdown**. Pause new deposits and migrations when balances diverge or a release changes. Keep eligible refunds available. Reconcile deposits, allocations, fees and refunds before independent reviewers reopen the sale.
6. **Prove the design before launch**. Build a test-only prototype. Review the program, wallet interface, upgrade powers and key custody independently. Rehearse refunds, partial failures and recovery with test assets. Resolve findings and require human approval before any real funds.

## Review path

- **Iris** · Source review
- **Lyra** · Risk analysis
- **Vesper** · Infrastructure map
- **Sol** · Data privacy
- **Sable** · Access review
- **Noor** · Evidence log
- **Mira** · Prevention
- **Rook** · Launch design
- **Vale** · Control tests
- **Pip** · Incident response

## Evidence register

### W01 · Slope Wallet

Foundation report · 08 Aug 2022 · [Solana Foundation · Slope incident update](https://solana.com/news/8-2-2022-application-wallet-incident) · [OWASP · Logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

The Solana Foundation reported that Slope’s mobile app sent private key material to a monitoring service. Funds were taken from affected wallets.

The update did not establish how the attacker obtained the information. The Foundation located the issue in the wallet app, outside the Solana protocol.

**Question for our design**

Could a failed connection send wallet secrets to our logs?

**Ada’s assignment**

Keep wallet secrets out of diagnostics, even when a connection fails.

Related topics include wallet privacy.

### L02 · Pump.fun

Reported account · 16 May 2024 · [The Block · Pump.fun postmortem coverage](https://www.theblock.co/news/regulation/2024-05-16-pump-fun-post-mortem-295029)

The Block reported that Pump.fun attributed a loss during token migration to misuse of withdrawal authority by a former employee. The platform paused trading.

This is the platform’s account as reported by the press. It does not establish the identity of the actor independently or describe current access.

**Question for our design**

Can a single operator move a sale’s proceeds or change the destination?

**Ada’s assignment**

Separate migration approval from custody. A single operator must never be able to redirect a sale.

Related topics include operator access and fund custody.

### D03 · Ledger Connect Kit

Vendor report · 20 Dec 2023 · [Ledger · Security incident report](https://www.ledger.com/blog/security-incident-report) · [Solana · Signing a transaction message](https://solana.com/developers/docs/core/transactions/partial-signing)

Ledger reported that a malicious package reached integrated applications through a wallet connector. Affected users were misled into signing transactions that moved assets.

The incident concerned software used by connected applications. It does not establish that Ledger hardware leaked private keys.

**Question for our design**

Could a changed connector ask the buyer to approve different terms?

**Ada’s assignment**

Check what code reaches the buyer and what the wallet is being asked to sign.

Related topics include software supply chain and signing integrity.

### R04 · Raydium

Project report · 17 Dec 2022 · [Raydium · Postmortem](https://raydium.medium.com/detailed-post-mortem-and-next-steps-d6d6dd461c3e)

Raydium reported that an administrator account was compromised and funds were taken from eight liquidity pools.

The project had yet to determine how access was obtained. The report describes conditions in December 2022 only.

**Question for our design**

Would one compromised role put more than one sale’s funds at risk?

**Ada’s assignment**

Keep each launch’s funds separate. Reconcile every release with that sale’s available balance.

Related topics include operator access and fund custody.

### B05 · Ronin Bridge

Recovery report · 28 Jun 2022 · [Ronin · Bridge reopening and limits](https://blog.roninchain.com/p/the-ronin-bridge-is-open-)

After funds left the bridge without authorization, Ronin described new withdrawal limits, additional approvals and review delays for large transfers.

This report describes recovery measures. It does not show that limits alone would have prevented the incident.

**Question for our design**

How much could leave before a reviewer can stop settlement?

**Ada’s assignment**

Limit total outflow across a review period. Splitting a payment should not reset the limit.

Related topics include fund custody and operator access.

### S06 · Solana token permissions

Protocol documentation · Design reference · [Solana · Token authorities](https://solana.com/developers/docs/tokens/basics/set-authority) · [Solana · Signing a transaction message](https://solana.com/developers/docs/core/transactions/partial-signing)

Solana distinguishes mint authority from freeze authority. Token extensions can introduce other permissions. A signature covers a particular transaction message.

This design review covers a documented protocol feature. A project may retain specific permissions for legitimate reasons. The proposed fixed-supply pilot has a narrower policy.

**Question for our design**

Will the token’s actual permissions match what the launch page promises?

**Ada’s assignment**

For the fixed-supply pilot, hold any listing whose permissions or supply differ from the disclosed terms.

Related topics include token integrity and signing integrity.

## Proposed safeguards and model checks

40 of 40 local checks met their expected outcomes. These use invented identifiers, roles, amounts and flags. No real signatures, chain state, custody controls, deployable contract or complete launchpad were verified.

### Separate privileged approvals

Historical cases · L02, R04, B05

Remove stale access promptly. Require independent approvals for sensitive changes, a review delay and a separate emergency pause role.

Give the launch controller no general transfer power. Bind the proposed change to a sale, a version and an expiry. Enforce approvals at the point of settlement.

**Acceptance test**

Reject a lone approver, duplicate identities, the proposer and expired approval records. Verify actual signer independence separately.

**Response**

Suspend affected roles and pending changes, reauthorize reviewers and reconcile approved releases before resuming.

Sources · [The Block · Pump.fun postmortem coverage](https://www.theblock.co/news/regulation/2024-05-16-pump-fun-post-mortem-295029) · [Raydium · Postmortem](https://raydium.medium.com/detailed-post-mortem-and-next-steps-d6d6dd461c3e) · [Ronin · Bridge reopening and limits](https://blog.roninchain.com/p/the-ronin-bridge-is-open-)

| Synthetic example | Expected | Observed |
| :-- | :-- | :-- |
| Valid synthetic request | allowed | allowed |
| Only one reviewer | held | held |
| Repeated identity | held | held |
| Same review group | held | held |
| Former reviewer | held | held |
| Proposer included | held | held |
| Wrong sale | held | held |
| Approval expired | held | held |
| Review delay skipped | held | held |

### Isolate and cap each sale

Historical cases · L02, R04, B05

Keep separate sale balances, protect refundable deposits, and cap cumulative releases over a review period.

Use a separate vault and reconciliation record per sale. Update limits and balances atomically. A pause must block new risk while preserving eligible refunds.

**Acceptance test**

Reject a cross-sale payout, a cumulative cap breach, a transfer against reserved refunds and any operator payout during a pause. Check that an eligible buyer can still claim one refund.

**Response**

Pause new sales and migrations, preserve the refund path, reconcile liabilities by sale and require independent sign-off before reopening.

Sources · [Ronin · Bridge reopening and limits](https://blog.roninchain.com/p/the-ronin-bridge-is-open-) · [Raydium · Postmortem](https://raydium.medium.com/detailed-post-mortem-and-next-steps-d6d6dd461c3e) · [The Block · Pump.fun postmortem coverage](https://www.theblock.co/news/regulation/2024-05-16-pump-fun-post-mortem-295029)

| Synthetic example | Expected | Observed |
| :-- | :-- | :-- |
| Valid synthetic request | allowed | allowed |
| Wrong vault | held | held |
| Reserved refund would be spent | held | held |
| Earlier payouts exhausted the cap | held | held |
| Settlement paused | held | held |
| Negative payout | held | held |
| Missing limit | held | held |
| Eligible refund during a pause | paid once | paid once |
| Repeated claim against updated record | held | held |
| Refund sent to a different buyer | held | held |
| Refund from another sale | held | held |

### Keep secrets out of logs

Historical cases · W01

Use external wallet signing. Never ask for a seed phrase or private key. Allow only named events and fixed result codes in diagnostics.

Put an event filter before every log, crash and analytics destination. Discard unexpected fields, nested data and free text before serialization.

**Acceptance test**

Verify that a synthetic marker never reaches a diagnostic event. Check every sink, including error handling, before release.

**Response**

Pause affected connections, restrict diagnostic access, preserve nonsecret evidence and coordinate user guidance with the wallet provider.

Sources · [Solana Foundation · Slope incident update](https://solana.com/news/8-2-2022-application-wallet-incident) · [OWASP · Logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

| Synthetic example | Expected | Observed |
| :-- | :-- | :-- |
| Allowed outcome stays visible | kept | kept |
| Extra fields never enter the log | removed | removed |
| Free text in the status field | discarded | discarded |

### Verify the software release

Historical cases · D03

Bundle reviewed versions with the app and block unapproved changes. Remove former maintainers from release roles.

Bind the reviewed dependency list and artifact digest to an approved release. Verify the built bundle independently before serving the signing interface.

**Acceptance test**

Change the test bundle identifier without changing the review record. The release must be held.

**Response**

Disable the affected build, revoke stale release access and restore an independently verified version before reopening.

Sources · [Ledger · Security incident report](https://www.ledger.com/blog/security-incident-report)

| Synthetic example | Expected | Observed |
| :-- | :-- | :-- |
| Valid synthetic request | allowed | allowed |
| Bundle differs from review | held | held |
| Component can change at runtime | held | held |
| Missing reviewer evidence | held | held |

### Bind approval to launch terms

Historical cases · D03

Show the mint, recipient, total debit, fees and minimum allocation before approval. Require a fresh review after any change.

Compare the final message with the approved sale terms and reject unknown instructions. Enforce recipient, amount and allocation bounds in settlement as well.

**Acceptance test**

Change a single approved field in a mock order and require the comparison to reject it. Independently test the real message decoder before use.

**Response**

Stop new signing prompts. Compare approved and submitted terms, scope the affected versions and require fresh buyer review.

Sources · [Solana · Signing a transaction message](https://solana.com/developers/docs/core/transactions/partial-signing) · [Ledger · Security incident report](https://www.ledger.com/blog/security-incident-report)

| Synthetic example | Expected | Observed |
| :-- | :-- | :-- |
| Valid synthetic request | allowed | allowed |
| Recipient changed | held | held |
| Fee changed | held | held |
| Different asset | held | held |
| Allocation reduced | held | held |
| Undisclosed term | held | held |

### Verify token permissions

Design requirement from the Solana reference.

Restrict the first pilot to a plain fixed-supply token. Disclose every retained role. Hold unsupported programs and extensions for review.

Verify the token program, mint identity, supply and current authorities from independent state before listing and again at settlement.

**Acceptance test**

Reject extra supply, a retained authority, an unsupported extension or unknown state in the model. Obtain independent on-chain verification before launch.

**Response**

Hold the listing and new deposits, compare state to the disclosure and obtain a fresh review before enabling a corrected sale.

Sources · [Solana · Token authorities](https://solana.com/developers/docs/tokens/basics/set-authority)

| Synthetic example | Expected | Observed |
| :-- | :-- | :-- |
| Valid synthetic request | allowed | allowed |
| Retained mint power | held | held |
| Retained freeze power | held | held |
| Unsupported extension | held | held |
| Unexpected supply | held | held |
| Missing authority evidence | held | held |
| Wrong mint | held | held |

## Limits and next review

Treat the examples as design tests only. A model can pass while its implementation is unsafe. Review the real transaction parser, signer independence, concurrency, on-chain invariants, stale state, recovery and deployment integrity separately. No checklist guarantees the safety of a token or sale.
