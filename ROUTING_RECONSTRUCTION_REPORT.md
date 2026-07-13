# TYS Routing Graph Reconstruction

## Source Screenshots Reviewed

- `reference/tys-map-screenshots/upper-level/upper.png`
- `reference/tys-map-screenshots/upper-level/ruby-tuesday.png`
- `reference/tys-map-screenshots/upper-level/starbucks.png`
- `reference/tys-map-screenshots/upper-level/smoky-mountain-travel-mart.png`
- `reference/tys-map-screenshots/upper-level/tennessee-marketplace.png`
- `reference/tys-map-screenshots/lower-level/lower.png`

## Reconstruction Plan

- Replace the old landmark-to-junction draft graph with a corridor-first graph.
- Model broad walkable corridors as `main` paths.
- Model short exact-location connectors as `branch` paths.
- Keep same-floor `main` paths on corridor centerline nodes only.
- Connect every gate, shop, restaurant, restroom, and amenity using `branch` paths from the nearest centerline node.
- Place branch entrance nodes off the main spine as turnoffs before connecting to the exact location point.
- Keep every reconstructed edge marked with `requiresVerification`.
- Preserve existing landmark coordinates and grouped selectable locations.

## Upper Level Main Structure

- Parking garage entrance branch to the ticketing corridor.
- Ticketing corridor through stairs/escalators, ticket counters, elevator, restrooms, and Smoky Mountain Travel Mart branches.
- Security entry, TSA checkpoint branch, and security exit.
- Concourse split after security.
- Left concourse central spine from the concourse split to the left concourse end.
- Right concourse central spine from the concourse split to the right concourse end.
- Gates 1 through 12, Ruby Tuesday, Tennessee Marketplace, food court, Mamava, service animal relief, and restrooms branch off from those central spines.

## Lower Level Main Structure

- Central lower-level public hall spine from the west curb through baggage claim to the east curb.
- Pickup/drop-off doors, service animal relief, baggage claim, stairs/escalators, information booth, elevator, and rental counter branch off from that lower spine.

## Verified Floor Transitions Kept

- Upper ticketing elevator to lower baggage claim elevator.
- Upper center stairs/escalators to lower west stairs/escalators.
- Upper center stairs/escalators to lower east stairs/escalators.

## Branch Checkpoint Behavior

- Route calculation still uses the full graph for shortest-path traversal.
- Traveler-facing checkpoints are generated from selected start/destination points, branch entrances used by branch edges, security boundaries, main named checkpoints, and floor-transition nodes.
- A route to a branch destination should follow the main corridor spine, leave at the branch entrance, then continue on branch-only edges toward the selected landmark.
- Unrelated landmark points are not used as corridor shortcuts.
- Unrelated branch entrances are not part of the main corridor route.

## Uncertain Sections

- Rental car counter position remains low confidence because the lower-level screenshot does not clearly isolate the counter marker.
- Pickup/drop-off doors remain medium confidence because the lower-level overview shows curb/door markers but not separate highlighted screenshots.
- Several restroom, elevator, and stairs/escalator positions remain medium confidence because they come from overview icons rather than individual highlighted screenshots.
- Main corridor centerlines are approximate because the reference screenshots identify landmark markers, not exact walkable path centerlines.
