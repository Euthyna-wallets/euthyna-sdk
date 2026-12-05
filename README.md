# @euthyna/sdk

TypeScript client for [Euthyna](https://docs.euthyna.io) accounts. An account is a vault contract on NEAR: its owners approve what it does, its agents act within the roles the owners voted, and NEAR MPC signs only what the vault checked.

Version 0.5.0, testnet. Not audited yet.

## Install

From this repository, until it is on npm:

```bash
npm install github:Euthyna-wallets/euthyna-sdk#v0.5.0
```

It needs Node 22 or later. Dependencies: `viem`, `near-api-js`, `@noble/curves`.

## As an owner

`@euthyna/sdk/client` creates an account, sends a transaction and signs a message, each in one call. Before the owner's key signs anything, the client checks that it is the vault's own text for the action asked.

```ts
import { privateKeyToAccount } from "viem/accounts";
import { Euthyna, evmOwner } from "@euthyna/sdk/client";

const euthyna = new Euthyna({ apiKey: process.env.EUTHYNA_KEY!, owner: evmOwner(privateKeyToAccount(KEY)) });
const account = await euthyna.createAccount({ name: "Treasury", networks: ["base"] });
await account.send({ network: "base", to: "0x…", value: 1n });
const signature = await account.signMessage("hello");
```

## As an agent

The agent holds its own NEAR key. The vault checks each request against the agent's role: recipient, budget, delay, co-signature.

```ts
import { evmAddressBytes, NearVaultGateway, OnchainAgentClient, publicRpc } from "@euthyna/sdk";

const vault = await NearVaultGateway.connect({
  networkId: "testnet",
  rpcUrl: "https://rpc.testnet.fastnear.com",
  accountId: "billing-agent.euthyna.testnet",
  privateKey: process.env.AGENT_KEY!,
  vaultAccountId: "acme.euthyna-accounts.testnet",
  role: "payments",
  chainId: 84532,
});
const agent = new OnchainAgentClient(vault, publicRpc("https://sepolia.base.org"));

// 1 USDC (6 decimals) to a supplier the role lists, on Base Sepolia.
const payment = { token: evmAddressBytes(USDC), recipient: evmAddressBytes(SUPPLIER), amount: "1000000", reference: "INV-114" };
const check = await agent.check(payment);
if (check.allowed) await agent.pay(payment);
```

With [euthyna-signer](https://github.com/Euthyna-wallets/euthyna/tree/main/signer), the key stays out of the agent's reach: pass `signer: new SocketNearSigner(new SignerSocket(path), accountId)` instead of `privateKey`.

The agent client also sends NEAR and Solana transfers, NEAR calls, Solana program instructions, Hyperliquid actions, EIP-712 messages, Bitcoin payments and euro payouts, each within its role.

## Entry points

| Import | What |
| --- | --- |
| `@euthyna/sdk` | The agent client, its NEAR gateway and signers |
| `@euthyna/sdk/client` | The owners' client |
| `@euthyna/sdk/owner-actions` | The vault's texts and challenges for owner actions |
| `@euthyna/sdk/signers` | Owner keys: EVM, passkey, Solana, NEAR |
| `@euthyna/sdk/bitcoin`, `/psbt` | Native SegWit coins, BIP-322, PSBT (BIP-174) |
| `@euthyna/sdk/solana` | Solana addresses and transactions |
| `@euthyna/sdk/typed-data` | EIP-712 messages the vault reads in words |
| `@euthyna/sdk/vault-types` | What the vault answers |

## Develop

```bash
npm install
npm test
npm run build
```

## Docs

- [API reference](https://docs.euthyna.io/api-reference/)
- [Agent payments](https://docs.euthyna.io/api-reference/agent-payments/)
- [Who holds the keys](https://docs.euthyna.io/integrate/custody/)

MIT license.
