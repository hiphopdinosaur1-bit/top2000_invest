# Release 21.7.5

- Added an administrator-only `Belangrijke melding` option to the private test chat.
- Important test messages are visually highlighted and carry an `isImportant` flag for the later public chat launcher.
- Firestore rules permit this flag only when set by an administrator; test players can only send ordinary messages.
- The public bottom-left chat launcher and popup are intentionally not enabled in this release. They will be introduced only after the private test is approved for public launch.
