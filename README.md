# Whazzonline Web Frontend

The administrator console is served by this frontend at `/admin` (for example,
`/admin/login`). It shares the main frontend deployment and uses the backend
URL configured by `VITE_API_URL`. Set `VITE_ADMIN_API_URL` only when the admin
API must use a different backend origin.

The admin console stores its authentication token separately from the customer
session.

## Development

Run `npm install`, then `npm run dev`. Build with `npm run build`.
