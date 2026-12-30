# Bechedaw Marketplace - Frontend

A role-based online marketplace frontend built with Next.js, React, TypeScript and Tailwind CSS. Buyers can browse listings and manage orders, sellers can manage products and sales, and administrators can oversee marketplace operations.

## Live Application

- **Frontend:** https://bechedaw-client-one.vercel.app/
- **Backend API:** https://bechedaw-server-iv2i.onrender.com
- **API health check:** https://bechedaw-server-iv2i.onrender.com/api/health

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Better Auth
- Sonner notifications

## Features

### Public marketplace
- Marketplace homepage
- Browse available listings
- View individual listing details
- User registration and login

### Buyer
- Buyer dashboard and profile
- View orders
- Stripe payment success and cancellation pages

### Seller
- Seller application workflow
- Seller dashboard
- Create, view and edit listings
- View sales

### Administrator
- Admin dashboard for marketplace administration

## Application Routes

| Route | Description |
|---|---|
| `/` | Marketplace homepage |
| `/listings` | Browse listings |
| `/listings/[id]` | Listing details |
| `/login` | Login |
| `/register` | Create an account |
| `/dashboard` | Role-based dashboard redirect |
| `/buyer/dashboard` | Buyer dashboard |
| `/buyer/orders` | Buyer orders |
| `/buyer/profile` | Buyer profile |
| `/seller/apply` | Apply to become a seller |
| `/seller/dashboard` | Seller dashboard |
| `/seller/listings` | Manage seller listings |
| `/seller/listings/create` | Create a listing |
| `/seller/listings/edit/[id]` | Edit a listing |
| `/seller/sales` | Seller sales |
| `/admin/dashboard` | Admin dashboard |
| `/payment/success` | Payment success |
| `/payment/cancel` | Payment cancellation |

## Getting Started

### Requirements

- Node.js 20 or later
- npm
- The Bechedaw backend API running locally or remotely

### 1. Clone the repository

```bash
git clone https://github.com/hafizul1997/bechedaw-client.git
cd bechedaw-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file to create your local configuration:

```bash
cp .env.example .env.local
```

The example contains the local backend API URL. Change it only if needed:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

For the deployed backend:

```env
NEXT_PUBLIC_API_URL=https://bechedaw-server-iv2i.onrender.com
```

`NEXT_PUBLIC_API_URL` is intentionally public because it contains the API base URL, not a secret. Never put private API keys or passwords in a `NEXT_PUBLIC_` variable.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |

### Production build

```bash
npm run build
npm run start
```

## Backend Repository

The frontend uses the Bechedaw Express API:

https://github.com/hafizul1997/bechedaw-server

The backend handles authentication, role authorization, categories, listings, buyer and seller workflows, orders, Stripe payments, reviews, AI assistant requests and administration.

## Deployment

The frontend is deployed with Vercel.

Configure the following production environment variable in the Vercel project:

- `NEXT_PUBLIC_API_URL` - `https://bechedaw-server-iv2i.onrender.com`

Redeploy the application after changing production environment variables.

## Security Notes

- Do not commit `.env.local`.
- Do not expose private keys, tokens or passwords in browser-side code.
- Use backend authorization for protected operations; hiding a frontend page is not an authorization boundary.

## Repository

https://github.com/hafizul1997/bechedaw-client

## Demo Test Accounts

Use these accounts to test the marketplace:

| Role | Email | Password |
|---|---|---|
| Buyer | buyer.test@example.com | Provided separately to evaluator |
| Seller | seller.test@example.com | Provided separately to evaluator |

Passwords are not published in this public repository. Obtain the test passwords separately before evaluation.