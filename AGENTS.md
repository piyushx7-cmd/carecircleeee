## CareCircle application conventions
- Keep shared dashboard UI in reusable screen components and expose each content section through its own TanStack route, so navigation and page metadata remain distinct.
- Store roles only in the protected roles table; use database functions for atomic volunteer assignment and status progression to prevent competing acceptances and unauthorized updates.
- Public screens may show explicitly labeled example content; authenticated data is loaded through a protected server function and mutations use the user's RLS-scoped client.
