This is a custom frontend implementation of Maximilian Schwarzmüller's [React Meals](https://www.udemy.com/course/react-the-complete-guide-incl-redux/) project (as of 2023), built with **React**, **Vite**, and **TypeScript**.

## Enhancements & Features

This version extends the original project with additional functionality:

- **New Backend Integration**  
  A backend service is available here: [ReactMealsTS_BackEnd](https://github.com/kar-dim/ReactMealsTS_BackEnd)  
  It provides API endpoints for managing orders, dishes, and users.

- **Authentication & Authorization**  
  - Integrated with **Auth0** for secure login.
  - **Role-based access control** is implemented:
    - Regular users can place orders.
    - Users with the `"admin:admin"` permission can also edit the menu and manage users via backend services.

- **Runs on your own computer**  
  This is a showcase project. It isn't hosted anywhere.
  - `npm run dev` starts it on `http://localhost:3000`.
  - `npm run build` makes a production build. It stops if one of the `VITE_*` variables below is missing.

- **Safe orders**  
  Every order has its own `Idempotency-Key`. If something goes wrong you can try again, and the backend won't save it twice. You need the latest backend for this.

- **Content Security Policy**  
  The app can only talk to your backend and to Auth0. The addresses come from the `VITE_*` variables, and the rules are in `vite.config.ts`.

- **Tests**  
  `npm test` runs the tests. They need no backend and no Auth0 account. GitHub runs them too on every push to `master` and on every pull request, together with lint, build and `npm audit`.

## Environment Setup

Create your local environment file by copying the template:

```bash
cp .env.example .env.development
```

Configure the following variables in your `.env.development` (or `.env.local`):

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_FRONTEND_URL` | The URL where the frontend is hosted (used for Auth0 redirects) | `http://localhost:3000` |
| `VITE_BACKEND_URL` | Base URL of the backend API (local server or tunnel) | `http://localhost:5179` or `https://<tunnel>.ngrok-free.app` |
| `VITE_AUTH0_DOMAIN` | Your Auth0 tenant domain | `dev-xxxxxx.us.auth0.com` |
| `VITE_AUTH0_CLIENT_ID` | Auth0 SPA Application Client ID | `lUYQ4bVv...` |
| `VITE_AUTH0_AUDIENCE` | API Identifier configured in Auth0 | `https://jimmys/api` |

> [!NOTE]
> Do not commit actual `.env`, `.env.development`, or `.env.production` files containing credentials or tunnel URLs to git (obviously). They are ignored via `.gitignore`.

### Auth0 Configuration Details
1. **Application Type**: Create a **Single Page Application** (SPA) in Auth0.
2. **Allowed Callback URLs & Logout URLs**: Add your `VITE_FRONTEND_URL` (e.g. `http://localhost:3000/`).
3. **API & Roles**:
   - Create an API matching `VITE_AUTH0_AUDIENCE`.
   - Add the `admin:admin` permission under the API scopes for admin users.
4. **Post-Login Action**:
   - Ensure an Auth0 Post-Login Action maps custom user metadata (`name`, `last_name`, `address`) into the ID Token using the API audience namespace (e.g., `https://jimmys/api/user_metadata.name`).

## Tech Stack

- React 19
- TypeScript
- Vite
- Auth0
- SASS Modules
- REST API (via custom ASP.NET Core backend)

# UI
![1](https://github.com/user-attachments/assets/d319d7ba-7b57-42b4-9a76-652dd0e5984b)

<p align="center">
  <img src="https://github.com/user-attachments/assets/b4b02663-dc55-4a06-938e-8949710e89a3">
</p>

![3](https://github.com/user-attachments/assets/1ca81f81-0c45-41ad-a0c1-d627abc48957)
![4](https://github.com/user-attachments/assets/05499ee2-b374-425b-a8a9-d34bbec0aed6)
![5](https://github.com/user-attachments/assets/75d9a995-5792-4f10-a63f-035b1b82d099)
