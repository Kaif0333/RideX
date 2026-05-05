# ADR 0001 - Ratings And Driver Registration Details

## Context

`RIDESHARE_CODEX_MASTER.md` requires two-way ratings and states that drivers register/login as drivers, but the provided Prisma excerpt has `Ride.rating Rating?` and the register schema only includes shared user fields.

## Decision

- Model ride ratings as `Ride.ratings Rating[]` with a unique `(rideId, raterId)` constraint so both rider-to-driver and driver-to-rider ratings can exist for one ride.
- Extend driver registration to require vehicle and license fields when `role` is `DRIVER`, then create the related `DriverProfile` transactionally.
- Keep new driver profiles unapproved by default except seeded local test drivers.

## Consequences

The implementation stays aligned with the spec's two-way rating and driver journey intent while preserving Prisma referential integrity and real driver onboarding data.
