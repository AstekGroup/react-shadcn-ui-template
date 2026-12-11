---
'@astekgroup/react-shadcn-ui-template': patch
---

Accessibility and robustness fixes that a consumer can notice:

- The account menu trigger of `SidebarLayout` and `TopbarLayout` is now named "Open account menu for JD" (it was "Open account menu"): update tests that query it by name. The mobile menu button of `TopbarLayout` is named "Open navigation menu".
- Icon-only buttons and controls of the kits have accessible names (cart quantity and removal, product gallery thumbnails, onboarding progress, usage meter); gallery thumbnails expose `aria-pressed`.
- The footer links of `LandingLayout` point to `#privacy`, `#terms` and `#contact` instead of `#`.
- `useIsMobile` reads the viewport with `useSyncExternalStore`: it returns `false` on the server and during hydration, and the real value on the first client render instead of one render later.
- `PaginationLink` renders its `children` explicitly.
- The `exports` of `package.json` gain a `default` condition next to `import` and `types`, so tools that do not know the `import` condition still resolve the entry points.
