# Product Requirements — SHIELDX AI

## Product promise
**Trust Before You Pay.** Help a person pause, inspect the available evidence, and choose a safer next action before sending money or sharing information.

## Problem
Digital scams commonly rely on impersonation, urgency, fear, social proof, isolation, fake rewards, payment requests, or requests to install remote-access tools. People often see one message at a time and lack a clear way to connect the signals or understand what an unfamiliar UPI QR code is asking them to do.

## Target users
- Everyday smartphone and UPI users.
- Family members helping less technically confident relatives.
- Students and first-time digital payment users.
- People who have received a suspicious message or may already have acted on one.

## Primary outcomes
1. User can submit a suspicious message and see an understandable, evidence-based assessment.
2. User can add multiple messages to one analysis and see possible links without invented facts.
3. User can decode a QR image and understand its embedded payment request fields.
4. User can select an incident type and receive clear immediate safety steps and official reporting routes.

## Product principles
- Safety before engagement: encourage independent verification using known official channels.
- Evidence before confidence: every warning should point to text or fields that support it.
- Calibrated uncertainty: “suspicious”, “needs verification”, and “not enough information” are valid outcomes.
- No false authority: AI output is assistance, not a law-enforcement, bank, or cybersecurity certification.
- Low-friction access: prioritize core flows without mandatory sign-in.
- Privacy by default: process content for the requested analysis and do not retain it unnecessarily.

## Success measures for an MVP
- Core routes return validated responses.
- A user can complete scanner, journey, QR, and emergency flows without dead buttons.
- At least one legitimate and one suspicious test example are manually checked.
- QR parsing is deterministic and has valid/invalid test coverage.
- The deployment health endpoint is reachable.
- Demo claims match working behavior.

## Out of scope
Bank account ownership checks, beneficiary reputation databases, payment initiation, transaction blocking, guaranteed money recovery, automatic government complaints, browser monitoring, autonomous messaging, and legal/financial advice.
