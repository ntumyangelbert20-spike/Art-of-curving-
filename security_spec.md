# Security Specification - Ancient Echoes

## Data Invariants
1. **User Identity Isolation**: A user can only write to their own profile document (`/users/{uid}`).
2. **Artifact Ownership**: Only the creator of an artifact (`artistId`) can update or delete it.
3. **Immutability of History**: `createdAt` timestamps and `artistId` fields cannot be changed after creation.
4. **Order Privacy**: Orders are only visible to the buyer and the artist of the artifact.
5. **Authentic Curvature**: All `price` values must be >= 0.
6. **Interaction Integrity**: Users can only like an artifact (likes count increment) but not arbitrarily change the count.

## The Dirty Dozen Payloads (Target: DENY)

1. **Identity Theft**: Attempting to create a user profile with a different UID than the authenticated user.
2. **Shadow Artifact**: Creating an artifact where `artistId` does not match the requester.
3. **Price Manipulation**: Updating an existing artifact's price to $0 by a non-owner.
4. **Likes Inflation**: Updating an artifact's `likes` field from 10 to 1,000,000.
5. **Orphaned Comment**: Posting a comment to a non-existent artifact path.
6. **Order Scraping**: Listing all orders in the system without being an admin.
7. **Identity Spoofing**: Setting `isAdmin: true` in the user profile.
8. **Temporal Fraud**: Setting `createdAt` to a future date instead of `request.time`.
9. **Cross-User Deletion**: Attempting to delete another artist's artifact.
10. **Malicious ID Injection**: Using a 2MB string as a document ID to crash queries.
11. **Shadow Order**: Creating an order where `buyerId` is someone else's UID.
12. **Comment Hijacking**: Modifying someone else's comment text.

## Test Runner logic
The rules will be validated via ESLint and manual logic check against these invariants.
