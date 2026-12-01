# Travel Mate Admin Panel setup

The admin console lives at `/admin` and uses the existing shared `/login` screen. The login page offers Traveller Login and Admin Login. Admin mode does not grant privileges; the backend verifies the signed-in user's protected Supabase `app_metadata.role`.

## 1. Apply the database migration

In the Supabase SQL Editor for the existing Travel Mate project, run the contents of:

`supabase/migrations/013_admin_reports.sql`

This creates the user reports table with row-level security. Users can submit and view only their own reports; the admin API uses the backend service key after checking the administrator role.

## 2. Configure the backend secret

Add this environment variable to your local `backend/.env` and your Render backend service:

```env
SUPABASE_SERVICE_ROLE_KEY=your_project_service_role_key
```

Use the service-role key from Supabase Project Settings → API Keys (legacy service_role secret if using the legacy key view). Keep it only in the backend environment. Never add it to a `VITE_...` variable or commit it to GitHub. The regular publishable key remains in the frontend.

Restart/redeploy the backend after adding the variable.

## 3. Promote your administrator account

First create a normal Travel Mate account using the shared login/register flow. Then run this SQL in Supabase SQL Editor, replacing the email with the exact email of that account:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) ||
  jsonb_build_object('role', 'admin')
where email = 'your-admin-email@example.com';
```

This writes the role to protected app metadata. Do not use `user_metadata`, because users can edit that themselves. Sign out and sign back in after promotion so the new role is available in the session.

## 4. Open the admin console

1. Open the existing Travel Mate login page.
2. Select **Admin Login**.
3. Sign in with the promoted administrator account.
4. The backend validates the role and routes the account to `/admin`.

## Included admin features

- Overview cards and recent platform activity from Supabase.
- User list with email/profile details, search, block/unblock and delete.
- Trip list with search, status changes and delete.
- Analytics for registrations, trip creation, destinations, trip/request status and matching events.
- Reports inbox with review, resolve and dismiss status plus admin notes.

## Security notes

- The admin API checks `app_metadata.role === 'admin'` on every request.
- The service-role key is backend-only and bypasses RLS only after the admin middleware has authorized the request.
- Suspended accounts are rejected by the shared backend authentication middleware.
- Deleting a user cascades through profile-owned records according to the existing foreign-key relationships. Use this action carefully.
- The reports table has RLS enabled; ordinary users can insert and read only their own reports.
