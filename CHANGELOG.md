# Changelog

## [1.2.0] - 2026-12-??

- add download archive-time to live setting to cli as `--archives-ttl`
- improve item selection options for desktop (ctrl+click to unselect target)
- add mobile frontend
- fixed double-encoding issue in API requests for GET-`/api/v1/items`
- fixed low file upload limit
- fixed bad error code when trying to escape upload dir

## [1.1.0] - 2026-12-06

- implement file upload

## [1.0.0] - 2026-12-05

- full remake with plain Python and HTML/CSS/JS

## [0.6.1] - 2025-10-11

### Fixed

- fixed missing conditional for call to DELETE-endpoint for cleanup

## [0.6.0] - 2025-10-11

### Changed

- added show-animation for modals

### Added

- added cli-argument '-h/--help'
- added confirm-dialog when closing the archive-build/download modal before download has started

### Fixed

- fixed archive-build/download modal not calling the DELETE-endpoint for cleanup

## [0.5.0] - 2025-10-09

### Changed

- refactored file-download to supported streamed data
- refactored archive-creation into an asynchronous job and implement proper progress-feedback in client

### Added

- added alternative auth via session-cookie

### Fixed

- removed unused dependencies

## [0.3.0] - 2025-06-26

### Added

- added loading state for downloads

## [0.2.1] - 2025-06-16

### Fixed

- fixed python-package metadata

## [0.2.0] - 2025-06-15

### Added

- added 'Refresh'-button to toolbar
- added Toaster-messaging system

## [0.1.0] - 2025-06-15

### Changed

- initial release
