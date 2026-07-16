# 🎉 KAKITU - E-Commerce Platform

**KAKITU** is a modern, feature-rich e-commerce platform with supplier and consumer accounts, real-time location pinning, kapoints digital currency, advanced reels/feed system, and intelligent recommendation engine.

## 🚀 Project Structure

```
kakitu/
├── backend/              # Node.js + Express backend
├── frontend/             # React + TypeScript frontend  
├── database/             # PostgreSQL schemas
├── docs/                 # API documentation
└── README.md
```

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Redux Toolkit
- **Backend**: Node.js, Express.js, PostgreSQL, Socket.io
- **Authentication**: JWT, bcrypt
- **Payment**: Stripe, PayPal
- **Real-time**: Socket.io for live updates
- **Hosting**: Docker ready

## ✨ Core Features

### Account Types
- 🏪 **Supplier Accounts** - Create products, posts, reels, and broadcasts
- 👥 **Consumer Accounts** - Browse, purchase, create purchase-verified reels

### Products & Sales
- ✅ Real-time location pinning engine
- 📦 Product catalog with tags
- 🎬 Reels linked to products
- 🛒 Shopping cart and orders
- 📍 Real-time delivery tracking
- 🔒 Private purchase option

### Kapoints System
- 💰 Digital currency (P.E, S.R, P.R, I.C.R kapoints)
- 📊 Real-time market valuation
- 🎁 Rewards & referral system
- 🔐 6-digit PIN security
- 💳 Buy, withdraw, transfer kapoints

### Social Features
- 📱 Reels with comments, likes, shares
- 🎯 Follow/unfollow suppliers
- 💬 Reel comments (talks)
- 📥 Save to bag feature
- 👤 Public/private profiles

### Search & Discovery
- 🔍 Smart search with algorithm
- 🏷️ Product tags & filtering
- 🔥 Trending tags
- 📊 Personalized recommendations

### Account Center
- ⚙️ Settings (language, theme, info)
- 🌍 Multi-language support
- 🎨 Light/Dark theme toggle
- 💳 Payment methods (region-specific)
- 🔒 Account security
- 📦 Order history & tracking
- 🎬 Publications management

## 📋 Prerequisites

- Node.js v16+
- PostgreSQL 12+
- npm or yarn
- Git

## ⚙️ Installation

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

Backend runs on: `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

### Database Setup

```bash
psql -U postgres
CREATE DATABASE kakitu_db;
\c kakitu_db
\i database/schema.sql
```

## 📚 API Documentation

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout
- `POST /api/auth/change-password` - Change password

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/profile/:userId` - Get public profile

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (supplier only)
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Reels
- `GET /api/reels` - Get all reels
- `POST /api/reels` - Create reel
- `POST /api/reels/:id/like` - Like a reel
- `POST /api/reels/:id/comment` - Add comment
- `POST /api/reels/:id/save` - Save to bag

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id/tracking` - Get delivery status
- `POST /api/orders/:id/verify` - Verify purchase

### Kapoints
- `GET /api/kapoints/balance` - Get kapoint balance
- `POST /api/kapoints/buy` - Buy kapoints
- `POST /api/kapoints/transfer` - Transfer to user
- `POST /api/kapoints/set-pin` - Set 6-digit PIN

### Payments
- `POST /api/payments/stripe/create-intent` - Create Stripe payment
- `POST /api/payments/paypal/create` - Create PayPal payment
- `GET /api/payments/methods/:country` - Get region-specific payment methods

### Search
- `GET /api/search?query=...` - Search products/reels/users
- `GET /api/search/tags` - Get all tags
- `GET /api/search/trending` - Get trending tags

### Location
- `POST /api/location/search` - Search location
- `POST /api/location/verify` - Verify location coordinates
- `POST /api/location/geocode` - Geocode address

## 🗄️ Database Schema

Key tables:
- `users` - User accounts (supplier/consumer)
- `products` - Products with tags
- `reels` - Video content
- `orders` - Customer orders
- `kapoint_balance` - Kapoint wallets
- `kapoint_transactions` - Kapoint history
- `payments` - Payment records
- `order_tracking` - Delivery updates
- `reel_likes` - Reel engagement
- `reel_comments` - Comments/talks
- `saved_reels` - Bag items

## 🔒 Security Features

- ✅ JWT authentication
- ✅ bcrypt password hashing
- ✅ 6-digit PIN for sensitive operations
- ✅ CORS protection
- ✅ Role-based access control
- ✅ Input validation
- ✅ Payment webhook verification

## 🎨 UI/UX Components

### Pages
1. **Sign Up** - Account type selection, location pinning
2. **Login** - Email/password authentication
3. **Home Feed** - Product posts, filters
4. **Reels Page** - Scrollable reels, engagement
5. **Account Center** - Profile, settings, kapoints
6. **Order History** - Orders, tracking, status
7. **Product Detail** - Full product info, reviews
8. **User Profile** - Seller/buyer profiles

### Components
- Navigation bar
- Search bar with filters
- Product cards
- Reel player
- Comment section
- Payment form
- Settings panels
- Footer

## 🌐 Multi-Language & Theme Support

- Light Mode: White & Black
- Dark Mode: Charcoal Black & Gold
- 190+ languages supported
- Automatic system language detection

## 📱 Responsive Design

- Mobile-first approach
- Tablet optimized
- Desktop optimized
- PWA ready (installable)

## 🚀 Deployment

### Docker
```bash
docker-compose up
```

### Environment Variables
See `.env.example` for all required variables

## 📊 Future Enhancements

- [ ] Live streaming broadcasts
- [ ] Advanced analytics dashboard
- [ ] AI-powered recommendations
- [ ] Video compression optimization
- [ ] Blockchain integration for transactions
- [ ] Mobile app (React Native)
- [ ] AR product preview

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 📧 Support

For issues or questions, please create a GitHub issue or contact: support@kakitu.app

---

**Made with ❤️ by KAKITU Team**
