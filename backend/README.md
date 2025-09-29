# MomentumApp Backend

This is the backend service for MomentumApp, built with Convex.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Convex CLI

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up Convex (if not already done):
```bash
npx convex dev
```

3. Start development server:
```bash
npm run dev
```

## 📁 Project Structure

```
backend/
├── convex/
│   ├── _generated/     # Auto-generated Convex files
│   ├── functions/      # Convex functions (queries, mutations, actions)
│   ├── schema.ts       # Database schema
│   └── tsconfig.json   # TypeScript config
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start Convex development server
- `npm run deploy` - Deploy to production
- `npm run build` - Build the project

### Adding New Features

1. **Database Schema**: Update `convex/schema.ts`
2. **Queries**: Create query functions in `convex/functions/`
3. **Mutations**: Create mutation functions in `convex/functions/`
4. **Actions**: Create action functions in `convex/functions/`

### Example Function Structure

```typescript
// convex/functions/users.ts
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getUsers = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});

export const createUser = mutation({
  args: { name: v.string(), email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.insert("users", args);
  },
});
```

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file with:
```
CONVEX_DEPLOYMENT=your-deployment-url
```

### Convex Configuration
The project uses Convex for:
- Real-time database
- Serverless functions
- Real-time subscriptions
- File storage

## 📚 Resources

- [Convex Documentation](https://docs.convex.dev/)
- [Convex TypeScript Guide](https://docs.convex.dev/typescript)
- [Convex Functions](https://docs.convex.dev/functions)

## 🤝 Team Guidelines

1. **Code Style**: Follow TypeScript best practices
2. **Function Naming**: Use descriptive names (e.g., `getUserById`, `createPost`)
3. **Error Handling**: Always handle errors gracefully
4. **Testing**: Test functions before deploying
5. **Documentation**: Comment complex logic

## 🚀 Deployment

1. **Development**: `npm run dev` (auto-deploys to dev environment)
2. **Production**: `npm run deploy` (deploys to production)

## 📞 Support

If you need help:
1. Check the [Convex Documentation](https://docs.convex.dev/)
2. Ask in the team chat
3. Create an issue in the project repository
