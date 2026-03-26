# Changelog

All notable changes to this project following its initial `Spec.md` scaffolding will be documented in this file.

## [0.1.0] - 2026-03-26

### Added
- **TaskItem Component**: Standardized task UI to support inline CRUD of task attributes (Title, Description, Status, Priority, Due Date) across all list views.
- **Detailed Log Overlays**: Introduced smooth, interactive slide-over detail views for both RAID Logs and Communication Logs.
- **Inline Editing**: Enabled full inline CRUD editing of log-specific attributes (Summaries, Mitigation Plans, Dates, Types, and Severities) directly inside the overlays.
- **Task Spawning**: Added functionality to quickly spawn execution tasks directly from a Risk or Communication Log, complete with auto-assigned default `dueDate`s for immediate tracking.
- **Markdown Pipeline**: Automated the build pipeline to parse documentation straight into `guide-content.json` and default application seeds, utilizing `remark-gfm` for robust markdown table support.
- **Enhanced Urgent Tasks Widget**: Upgraded the standard dashboard widget to prominently display the `sourceType` (`PHASE`, `RAID`, `COMM`), perfectly-rounded Priority pills, and smart Due Date badges (indicating "Today" or explicitly tagging Overdue items).

### Changed
- **Styling Adjustments**: Upgraded to Tailwind CSS v4 features and updated global button styling to use solid, modern flat aesthetics rather than fade-to-blue gradients.
- **Dashboard Cleanup**: Removed the redundant `ActionItemsList` widget from the main dashboard, consolidating its function perfectly within the updated `UrgentTasksList`.

### Fixed
- **State Hydration Bug**: Resolved a critical initial-load issue in `phaseSlice.ts` to ensure the Dexie.js DB strictly loads all active Tasks, Risks, Decisions, and Communication Logs on app launch, rather than just the top-level project metadata.
- **Alert Interruptions**: Eliminated unpolished browser-native `alert()` calls across the log creation flows.
