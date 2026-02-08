cat > AI_NOTES.md <<'EOF'
# AI Usage Notes (Limited)

## Summary
AI was used in a limited capacity as a helper for small snippets and documentation wording. Core implementation, wiring, and debugging decisions were done manually.

## Where AI was used (limited)
- Small guidance on input validation patterns (required/email/phone/allowed states)
- Quick structure suggestions for Edge Function response/CORS handling (then manually adapted)
- Drafting the README / setup commands formatting

## What was done manually
- Implementing the final form flow (Step pages + router wiring)
- Matching frontend payload with backend schema and migrations
- Debugging build issues (TypeScript config, file conflicts) and fixing the project to compile
- End-to-end testing locally and verifying DB writes

## Example prompts (high level)
1) "Suggest a simple validation approach for required fields, email, phone, and allowed states."
2) "What is a minimal CORS pattern for a Supabase Edge Function?"
3) "Help format concise local setup steps for README."

## Verification
- Verified field names/types match DB schema.
- Confirmed server-side validation is enforced (not only client-side).
- Tested using curl and verified inserts via Supabase Studio.
EOF
