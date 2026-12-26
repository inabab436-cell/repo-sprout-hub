# Roadmap
- [ ] Chat: guest matching and live chat verified on the real backend. Still unverified: report and block in the app.
- [ ] Google sign-in (the only way to save an account or sign in): built, waiting on the user to enable the Google provider and manual linking in their Supabase project and list the app URLs under Redirect URLs; then test saving a guest and signing in.
- [ ] User must add .env to the platform-managed .gitignore; .dev.vars is already ignored.
- [ ] Owner's panel (/admin, five taps on the logo): built; sign-in screen checked. Waiting on the user to run db/fanly_admin.sql in their Supabase; then verify sign-in with the real password, chats, reports, restrict/ban/delete, accounts and the online count.
- [ ] Copied from GitHub into this project: the backend keys (FANLY_APP_SB_URL, FANLY_APP_SB_ANON, FANLY_APP_SB_SERVICE, FANLY_ADMIN_PASSWORD) are not set here yet; waiting on the user. Then add this project's URLs under Redirect URLs in their Supabase and verify matching, chat, sign-in and /admin.
- [ ] Typing, read ticks, edit, delete for me / for everyone: built; SQL passes db/fanly_chat.test.sql on a throwaway Postgres, UI pieces checked with sample messages. Waiting on the user to run the updated db/fanly_chat.sql in their Supabase (until then these four do nothing and the rest of chat works as before); then verify live between two fans.
