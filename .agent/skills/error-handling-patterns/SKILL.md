---
name: error-handling-patterns
description: Master error handling patterns across languages including exceptions, Result types, error propagation, and graceful degradation to build resilient applications. Use when implementing error handling, designing APIs, troubleshooting bugs, debugging production issues, or improving application reliability.
---

# Error Handling & Troubleshooting

Build resilient applications with robust error handling strategies that gracefully handle failures and provide excellent debugging experiences.

## When to Use This Skill
- Implementing error handling in new features
- Designing error-resilient APIs
- Debugging or troubleshooting a broken application
- Improving application reliability
- Creating better error messages for users and developers
- Implementing retry, circuit breaker, or fallback patterns
- Handling async/concurrent errors
- Building fault-tolerant distributed systems

## Workflow Checklist

- [ ] **1. Classify the error** — recoverable or unrecoverable? Expected or unexpected?
- [ ] **2. Choose the right pattern** — exceptions, Result types, error codes, or Option types
- [ ] **3. Apply language-specific pattern** — read the relevant resource file below
- [ ] **4. Add context** — include stack traces, metadata, timestamps in errors
- [ ] **5. Handle at the right level** — catch only where you can meaningfully act
- [ ] **6. Apply universal pattern if needed** — circuit breaker, aggregation, or graceful degradation
- [ ] **7. Validate** — check for common pitfalls (see below)

## Error Categories

| Type | Examples | Strategy |
|---|---|---|
| **Recoverable** | Network timeouts, missing files, invalid input, rate limits | Retry, fallback, user feedback |
| **Unrecoverable** | Out of memory, stack overflow, programming bugs | Fail fast, crash, alert |
| **Expected** | Validation failures, not found, auth errors | Result types, typed errors |
| **Unexpected** | Uncaught exceptions, hardware failures | Catch-all, log, alert |

## Language-Specific Patterns

Depending on your language, read the corresponding resource file:

### Python
👉 [`resources/python-patterns.md`](resources/python-patterns.md)
- Custom exception hierarchy
- Context managers for cleanup
- Retry with exponential backoff

### TypeScript / JavaScript
👉 [`resources/typescript-patterns.md`](resources/typescript-patterns.md)
- Custom error classes
- Result type pattern
- Async/await error handling

### Rust
👉 [`resources/rust-patterns.md`](resources/rust-patterns.md)
- Result and Option types
- `?` operator propagation
- Error conversion with `From`

### Go
👉 [`resources/go-patterns.md`](resources/go-patterns.md)
- Explicit error returns
- Sentinel errors
- Error wrapping and unwrapping

## Universal Patterns

Apply these regardless of language:

### Circuit Breaker
Prevent cascading failures in distributed systems.
👉 [`resources/universal-patterns.md`](resources/universal-patterns.md#circuit-breaker)

### Error Aggregation
Collect multiple errors instead of failing on the first.
👉 [`resources/universal-patterns.md`](resources/universal-patterns.md#error-aggregation)

### Graceful Degradation
Provide fallback functionality when errors occur.
👉 [`resources/universal-patterns.md`](resources/universal-patterns.md#graceful-degradation)

## Best Practices

- **Fail Fast** — validate input early, fail quickly with a clear message
- **Preserve Context** — include stack traces, metadata, and timestamps
- **Meaningful Messages** — explain what happened AND how to fix it
- **Log Appropriately** — log true errors; don't spam logs with expected failures
- **Handle at the Right Level** — catch only where you can meaningfully respond
- **Clean Up Resources** — use try-finally, context managers, or defer
- **Never Swallow Errors** — log or re-throw; never silently ignore

## Common Pitfalls

| Pitfall | Problem | Fix |
|---|---|---|
| Catching too broadly | `except Exception` hides bugs | Catch specific types |
| Empty catch blocks | Silently swallows errors | Log or re-throw |
| Logging AND re-throwing | Duplicate log entries | Do one or the other |
| Not cleaning up | Leaks files, connections | Use finally/defer |
| Poor error messages | "Error occurred" is useless | Include what, why, how to fix |
| Ignoring async errors | Unhandled promise rejections | Always handle `.catch()` |

## Resources
- [`resources/python-patterns.md`](resources/python-patterns.md)
- [`resources/typescript-patterns.md`](resources/typescript-patterns.md)
- [`resources/rust-patterns.md`](resources/rust-patterns.md)
- [`resources/go-patterns.md`](resources/go-patterns.md)
- [`resources/universal-patterns.md`](resources/universal-patterns.md)
