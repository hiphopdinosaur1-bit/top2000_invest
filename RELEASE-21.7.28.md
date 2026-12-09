# Release 21.7.28

## Community chat UX
- The chat now opens at the latest message after the initial message page has loaded.
- While the reader is already near the bottom, incoming messages smoothly keep the view pinned to the latest message.
- When the reader scrolls up, incoming messages no longer pull the view away from older messages.
- A small “new messages” control appears while the reader is away from the bottom and jumps smoothly to the latest message when selected.
- Sending a message returns the view to the latest message.
- Added restrained popup/message entrance transitions and a `prefers-reduced-motion` fallback.

## Performance
- Uses native scrolling and CSS opacity/transform transitions; no animation library or additional runtime dependency was added.
