# DigiStore - Digital Products E-Commerce Platform

A modern, full-featured e-commerce application for selling digital products (ebooks, courses, and downloads) built with Next.js 14, Firebase, and Stripe.

## Features

- **User Authentication** - Email/password, Google OAuth, GitHub OAuth via Firebase Auth
- **Product Catalog** - Browse and search digital products with categories
- **Shopping Cart** - Persistent cart synced with Firestore
- **Checkout** - Secure payment processing (MVP demo mode)
- **User Dashboard** - View profile and manage purchases
- **Responsive Design** - Mobile-friendly interface with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Storage**: Firebase Storage
- **Payments**: Stripe (configured for production integration)
- **State Management**: React Context API

## Project Structure

```
├── app/                    # Next.js app router pages
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Home page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── products/          # Product listing and detail pages
│   ├── cart/              # Shopping cart page
│   ├── checkout/          # Checkout flow
│   └── dashboard/         # User dashboard
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── layout/           # Layout components (Header, Footer)
│   ├── auth/             # Authentication forms
│   ├── products/         # Product components
│   └── cart/             # Cart components
├── contexts/             # React contexts
│   ├── AuthContext.tsx   # Authentication state
│   └── CartContext.tsx   # Cart state
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
│   ├── firebase/        # Firebase configuration and helpers
│   └── stripe/          # Stripe configuration
├── types/               # TypeScript type definitions
└── middleware.ts        # Next.js middleware for route protection
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Firebase project created
- Stripe account (for payment processing)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd Abhinandasn251515
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file based on `.env.local.example`:
```bash
cp .env.local.example .env.local
```

4. Add your Firebase configuration:
   - Go to Firebase Console → Project Settings → General
   - Copy your Firebase config values to `.env.local`

5. Add your Stripe keys:
   - Go to Stripe Dashboard → Developers → API keys
   - Copy publishable and secret keys to `.env.local`

### Firebase Setup

1. **Enable Authentication**:
   - Firebase Console → Authentication → Sign-in method
   - Enable Email/Password, Google, and GitHub providers

2. **Create Firestore Database**:
   - Firebase Console → Firestore Database → Create database
   - Start in production mode (we'll add security rules later)

3. **Create Storage Bucket**:
   - Firebase Console → Storage → Get started
   - Start in production mode

4. **Add Firestore Security Rules**:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null;
    }

    match /carts/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    match /orders/{orderId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
  }
}
```

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Development

### Building for Production

```bash
npm run build
npm start
```

### Code Quality

```bash
npm run lint
```

## Deployment

### Deploying to Vercel

1. Push your code to GitHub

2. Import project in Vercel:
   - Go to vercel.com
   - Click "New Project"
   - Import your GitHub repository

3. Add environment variables:
   - In Vercel project settings → Environment Variables
   - Add all variables from `.env.local`

4. Deploy:
   - Vercel will automatically deploy on push to main branch

### Post-Deployment

1. Update Firebase authorized domains:
   - Firebase Console → Authentication → Settings
   - Add your Vercel domain to authorized domains

2. Update Stripe webhook URL (for production):
   - Stripe Dashboard → Developers → Webhooks
   - Add your production URL + `/api/webhooks/stripe`

## MVP Notes

This is an MVP (Minimum Viable Product) version with the following characteristics:

- **Demo Checkout**: Payment processing is simulated. To integrate real Stripe payments, implement the API routes in `/app/api/checkout/`
- **No Admin Panel**: Admin features can be added as a next phase
- **Basic Features**: Core e-commerce functionality is complete and ready to extend

## Extending the Application

To add full Stripe integration:

1. Create API routes:
   - `/app/api/checkout/stripe-checkout/route.ts`
   - `/app/api/webhooks/stripe/route.ts`

2. Update checkout page to call API routes

3. Set up Stripe webhook endpoint

For admin features, create:
- `/app/admin/` directory with protected routes
- Admin components for product management
- API routes for CRUD operations

## Support

For issues or questions, please open an issue on GitHub.

## License

MIT License - feel free to use this project for learning or commercial purposes.

---

Built with ❤️ using Next.js, Firebase, and Stripe
