---
name: owasp-security
description: OWASP Top 10 (2025) checklist for reviewing web application code. Use when reviewing code for security vulnerabilities or when asked about OWASP risks.
---

# OWASP Top 10 (2025) review checklist

Go through every category below. For each one, note whether it applies to this codebase, what you checked, and what you found.
Report a category as "not applicable" only with a one-line reason.

## A01 Broken Access Control
- Can a user read, change or delete data they should not reach (missing ownership checks, guessable IDs)?
- Are server functions and API routes reachable without any check?
- Is CORS limited to the origins that need it?

## A02 Security Misconfiguration
- Debug output, verbose errors or stack traces returned to the client
- Default credentials, sample data or admin routes left enabled
- Missing security headers (Content-Security-Policy, X-Content-Type-Options, frame-ancestors)

## A03 Software Supply Chain Failures
- Dependencies with known vulnerabilities (`npm audit`), unpinned or abandoned packages
- Install scripts or build plugins from unknown sources

## A04 Cryptographic Failures
- Secrets in source code or in the repository
- Sensitive data stored or sent in plain text, weak hashing for passwords

## A05 Injection
- SQL built with string concatenation or template literals instead of parameters
- User input rendered as HTML (`dangerouslySetInnerHTML`), reflected URL parameters
- `eval`, `new Function`, `child_process` with user-controlled values

## A06 Insecure Design
- Business rules enforced only in the UI (limits, allowed values, state transitions)
- No rate limiting on operations that are expensive or destructive

## A07 Authentication Failures
- Missing authentication where the data is personal or financial
- Weak session handling, tokens in URLs or local storage

## A08 Software or Data Integrity Failures
- Data accepted from the client without schema validation on the server
- Mass assignment: whole request objects written to the database

## A09 Security Logging and Alerting Failures
- Failed validations and destructive operations are not logged
- Logs contain secrets or personal data

## A10 Mishandling of Exceptional Conditions
- Errors that leave data half-written (missing transactions)
- Catch blocks that hide failures or fall back to an insecure default

## Output

For every finding give the category (for example `A05 Injection`), the file and line, the impact and a concrete fix.
