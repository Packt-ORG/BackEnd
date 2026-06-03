# Contributing to Pakct Backend

Thank you for contributing to Pakct.

The backend powers the coordination and settlement infrastructure behind programmable work agreements on Stellar.

---

## Contribution Model

Pakct uses an issue application workflow inspired by Drips-style contributor coordination.

Contributors apply to work on issues instead of self-assigning tasks.

The maintainer is responsible for:

- reviewing contributor applications
- assigning issues
- reviewing pull requests
- coordinating backend architecture decisions

Currently, Pakct operates with a single maintainer.

---

## Contribution Process

### Step 1 - Explore Open Issues

Review available issues in the repository.

Relevant backend labels may include:

- `backend`
- `api`
- `indexing`
- `settlement`
- `database`
- `enhancement`
- `bug`

Only unassigned issues are open for contributor applications.

---

### Step 2 - Apply for the Issue

To apply, leave a comment explaining:

- your understanding of the issue
- your proposed solution
- implementation approach
- estimated delivery timeline

Example:

```md
I would like to work on this issue.

Plan:
- add pact event indexing
- improve escrow synchronization logic
- optimize settlement processing
```

### Step 3 - Maintainer Assignment

The maintainer reviews contributor applications and assigns each issue to a single contributor.

Assignment decisions are based on:

- technical clarity
- implementation approach
- contributor activity
- issue complexity
- project coordination priorities

Please wait for assignment before starting work.

---

### Step 4 - Development

After assignment:

```bash
git checkout -b feat/issue-name
```

Implement your changes with:

- clean architecture
- readable code
- proper testing
- minimal unnecessary dependencies

---

## Pull Request Guidelines

When submitting a PR:

- reference the issue number
- explain implementation details
- include testing notes
- document architectural decisions when necessary

Example:

```txt
Closes #18
```

---

## Backend Contribution Areas

Contributors may work on:

- pact lifecycle management
- escrow coordination
- event indexing
- settlement execution
- APIs
- storage systems
- off-chain coordination services
- monitoring and observability

---

## Important Rules

### Do Not Self-Assign

Only the maintainer assigns issues.

### Avoid Duplicate Implementations

Respect active contributor assignments.

### Communication Matters

Pakct is coordination infrastructure.

Contributor coordination is part of the development philosophy.

---

## Stack

- Node.js / TypeScript
- Stellar SDK
- Soroban Integration
- REST / RPC Services
