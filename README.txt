ASHLI'S CHEESY ADVENTURE V5.1

This update is based on the files you uploaded (index 1.html, style 1.css, script 1.js).
It preserves the manual V5 publishing workflow and your CSS image fading.

CHANGES
- The Editor's Desk now contains seven collapsible editing cards in newsletter order.
- The editor's labels match the published section names.
- At a Glance is now fully editable: section heading, mission heading, body, and optional note.
- The hardcoded layout-demonstration notice is removed.
- Other section headings and selected subheadings are editable per issue.
- Existing fields, items, quest steps, visibility toggles, and publication manager are retained.

INSTALL
1. Back up your existing GitHub files and download a copy of your current issues.json.
2. Replace index.html, style.css, and script.js with these files, in the same directory.
3. Keep your current issues.json. DO NOT replace it with a blank file.
4. Commit to GitHub Pages. The HTML references ?v=5-1 for cache refreshing.
5. Open Editor's Desk, select an issue, and edit each card. Save, preview, export issues.json,
   then commit the exported file when ready to update the live site.

COMPATIBILITY
- New fields are additive and old issues remain readable. The new At a Glance body starts empty
  on existing issues until you edit it.
- Drafts still live only in local browser storage.
- The website still does not write directly to GitHub or send Discord announcements.
