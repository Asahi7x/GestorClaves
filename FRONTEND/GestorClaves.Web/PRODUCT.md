# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Individuals managing their own passwords. One person per vault; no teams, shared vaults, or admin roles. They use it on desktop and mobile browsers equally: saving a new account, looking up a credential mid-login, generating a password, and checking whether their passwords are in good shape.

## Product Purpose

GestorClaves is a personal password manager. It stores credentials in a vault, generates strong passwords, and actively tells the user how secure their passwords are. Success means the user trusts it with their credentials, finds what they need fast, and their overall password hygiene measurably improves over time.

## Positioning

Security health first. Other managers mostly store passwords. GestorClaves finds weak, reused, and old passwords, and later leaked ones, then guides the user through fixing them. The health view is a core feature, not a settings-page afterthought.

## Operating Context

- Often used in the middle of another task: the user is logging in somewhere else and needs a credential quickly, usually to copy it.
- Desktop and mobile web are both first-class. Copying, revealing, and generating passwords must work well on touch and on keyboard.
- Sessions handle sensitive data. Locking, re-authentication, and not leaving secrets on screen are part of normal use.

## Capabilities and Constraints

Planned modules (folders exist under `src/app/modules/`; not built yet):

- **Vault** (`vault`): store, search, view, and edit credentials.
- **Generator** (`generator`): create strong passwords.
- **Security health** (`security-health`): score passwords and flag weak, reused, and old ones, with guided fixes.
- **Audit** (`audit`): activity log of logins, credential views, and changes.
- **Settings** (`settings`).
- **Auth** (`core/auth`): login exists as an unstyled placeholder that logs form values. No backend integration yet.
- **Crypto** (`core/crypto`): reserved; empty. Will hold the client-side encryption described below.

Stack: Angular 21 (standalone components, signals, OnPush, reactive forms), Tailwind CSS v4. Backend lives in `../../SERVER` and is not started yet.

### Encryption model (decided 2026-11-27)

GestorClaves uses **zero-knowledge, client-side encryption**:

- **Master password.** Entered in the browser and never sent to the server.
- **Key derivation.** Argon2id derives the master key, using an audited WASM library such as `hash-wasm`. KDF parameters are stored per account so they can be raised later.
- **Separate auth hash.** A separate value derived from the master key is sent to authenticate. The server never receives the key that decrypts the vault.
- **Vault key.** A random 256-bit key encrypts the vault, and the master key wraps it. Changing the master password rewraps that key without re-encrypting the vault.
- **Encryption.** AES-256-GCM through the Web Crypto API (`crypto.subtle`), with a unique random IV per encryption.
- **What gets encrypted.** Every field: titles, usernames, passwords, URLs, and notes. The server stores only ciphertext and the minimum metadata it needs.
- **Use proven primitives only.** No custom cryptographic algorithms.
- **Recovery.** Neither the server nor the developer can recover a forgotten master password. A **recovery code** is generated at sign-up, the user must save it, and it wraps a copy of the vault key. Onboarding has to say this clearly. "Forgot password?" means recovery with that code, not a reset by email.

Open decisions:

- Leaked-password checking (breach databases) is not confirmed yet.
- Exact Argon2id parameters (memory, iterations) still have to be tuned for mobile browsers.

## Brand Commitments

- Name: **GestorClaves**.
- **All UI copy is in Spanish.** The current login screen, in English from a template, must be translated.
- No logo exists. The login screen uses a placeholder Tailwind logo and "Your Company" alt text, which must be replaced.

## Evidence on Hand

None. There are no users, testimonials, security audits, certifications, or breach statistics. Future work must not invent security claims, certifications, user counts, or encryption guarantees. The zero-knowledge design is a decision, not a shipped and audited fact. Do not describe it as "audited", "military-grade", or "unbreakable", and claim it in UI copy only once it is implemented.

## Product Principles

1. **Trust through honesty.** Say exactly what is and isn't protected. Never overstate security.
2. **Fast retrieval beats browsing.** The most common job is getting one credential out quickly. Search and copy come first.
3. **Health is a habit, not an alarm.** Show password problems clearly and fix them step by step, without shaming or fear tactics.
4. **Secrets stay hidden by default.** Revealing, copying, and exporting are deliberate actions with clear feedback.
5. **Equal on every screen.** Each flow must work fully on phone and on desktop.

## Accessibility & Inclusion

WCAG 2.1 AA and passing AXE checks are required (project CLAUDE.md). This includes focus management, contrast, and ARIA. Password reveal and copy controls must work by keyboard and be announced to screen readers. Health scores must not rely on color alone.
