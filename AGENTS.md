# Music Player Agent Guide

## Project shape
- This is a small static music-player UI.
- `index.html` contains the page structure, navigation, profile, playlist sidebar, and current-track markup.
- `style.css` contains all layout, typography, colors, spacing, and responsive styling.
- box1.jpg, box2.jpg, box3.jpg, box4jpg, box5.webp, box6.jpg, box7.jpg, hero.png and user.png are local image assets referenced by the page.

## Working conventions
- Keep markup changes in `index.html` and presentation changes in `style.css`.
- Preserve the existing dark visual direction and music-player terminology unless the task explicitly requests a redesign.
- Use relative asset paths so the page remains runnable without a backend.
- Prefer semantic HTML and class-based selectors for new UI; avoid adding inline styles when extending existing UI.
- There is currently no JavaScript, package configuration, build step, or test suite. Do not introduce a framework or dependency for a small static change without a clear requirement.

## Validation
- Open `index.html` directly in a browser after changes and check the layout at desktop and narrow viewport widths.
- Verify that local images load and that navigation/search controls remain usable.
- Since no automated checks exist, inspect the browser console and use the HTML/CSS validators when markup or stylesheet behavior is substantially changed.
