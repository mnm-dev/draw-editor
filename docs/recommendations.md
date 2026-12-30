# Recommendations to pass to the @mlsmart/whiteboard

1. Expose a clean capture/presentation mode or deterministic stage bounds.

- The desktop program feed must capture only the 16:9 slide stage, not toolbars, slide rail, menus, or selection chrome.
- Either provide a captureMode / presentationMode that hides UI, or guarantee a fixed 16:9 stage element with reported bounds that we can crop in the compositor while tools stay outside that rectangle.
- Keep it usable on 1366×768 screens where space is tight.

2. Provide a clean host API for desktop integration.

- Mount with an initial snapshot, expose editor on mount, onChange/document-change callback, getSnapshot(), load/save snapshot, readOnly, and an assetStore hook for image/video upload/resolve.
- Keep package code browser/Electron-renderer-safe: no Next.js server actions or Node-only APIs in the client bundle.

3. Keep offline/CSP compatibility.

- Bundle fonts, icons, styles and assets locally; no CDN fonts or remote runtime dependencies.
- Electron production CSP is strict, so avoid eval/unsafe patterns and document required CSP exceptions if any.

4. Pen-first input quality for XP-Pen.

- Use pointer events with getCoalescedEvents() and pressure where supported.
- Treat pointerType === 'pen' correctly, disable touch/pen scrolling/panning during drawing, and avoid React state updates per pointer move.
- Test tldraw custom tools/shapes for stationary/high-rate pen strokes so drawing stays smooth while canvas capture runs at 30 fps.

5. Document schema compatibility and migration.

- Existing Mary Learn whiteboards are saved tldraw/canvas-slides snapshots with custom shapes (formulas, plots, geometry instruments, embeds, etc.).
- Either preserve those shape types in @mlsmart/whiteboard or provide a documented migration path/graceful fallback. Don’t silently lose existing study material when we swap packages.
- Keep snapshot schema versioned and stable for Payload document storage.

6. Preserve study-material features and export.

- Keep/port PDF and PNG export (ideally per slide and whole deck), assets and embeds, and ensure saved documents can be reopened read-only in the web overview.
- Make sure rich content still renders properly when the whiteboard window is captured as video (images, embeds/iframes, formulas, plots).

7. Performance discipline for 8 GB Windows 10.

- Keep chrome and overlays light: avoid permanent backdrop blur, heavy shadows, large animations, or unnecessary re-renders while idle/drawing.
- Load slides/assets lazily where possible; fixed 1920×1080 pages are good.
- Make sure selection handles/cursors/laser can be shown or hidden as appropriate for capture.
- Default content sizes/fonts should remain readable when scaled to 1280×720 program video.

8. Distribution/versioning.

- Decide how Mary Learn consumes the package: published release tarball/npm package or another repeatable workflow. @mlsmart/whiteboard is currently private: true at 0.1.0 in the dev repo, while Mary Learn consumes @mnm-dev/canvas-slides from npm.
- Provide a known-good version/API contract that the desktop app can integrate against.
