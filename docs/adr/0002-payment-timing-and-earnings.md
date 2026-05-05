# ADR 0002 - Payment Timing And Driver Earnings

## Context

The ride lifecycle section says completion creates a Stripe PaymentIntent and the payment section says driver earnings are updated after Stripe marks payment completed.

## Decision

Create or return a PaymentIntent when a ride enters `COMPLETED`, emit payment requirements to the rider, and update payment status plus driver earnings only after a verified `payment_intent.succeeded` webhook.

## Consequences

Driver earnings represent settled payments instead of unpaid completed rides, which keeps accounting coherent with the Stripe webhook flow in the specification.
