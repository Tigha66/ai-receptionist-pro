# Deploy to Vercel 🚀

## Quick Deploy (Recommended)

### Option 1: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Tigha66/ai-receptionist-pro)

1. Click the button above
2. Connect your GitHub account
3. Deploy!

### Option 2: Vercel CLI

```bash
# Navigate to project
cd /home/admin/.openclaw/workspace/ai-receptionist-pro

# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

### Option 3: Run Deploy Script

```bash
cd /home/admin/.openclaw/workspace/ai-receptionist-pro
./deploy.sh
```

## After Deployment

### 1. Set Environment Variables

Go to your Vercel project dashboard → Settings → Environment Variables

Add these:

```
OPENCLAW_API_URL=https://your-openclaw-instance.com
OPENCLAW_API_KEY=your-api-key
DATABASE_PATH=/tmp/db.json
JWT_SECRET=your-random-secret-key
```

### 2. Configure OpenClaw

Make sure your OpenClaw instance is:
- Publicly accessible (or use ngrok for testing)
- Has CORS enabled for your Vercel domain

### 3. Test the Deployment

Visit your Vercel URL:
- Landing page: `https://your-project.vercel.app`
- Dashboard: `https://your-project.vercel.app/dashboard`
- API: `https://your-project.vercel.app/api/health`

## Troubleshooting

### Build Fails

```bash
# Check build logs
vercel logs

# Test locally first
vercel dev
```

### API Not Working

- Ensure `OPENCLAW_API_URL` is publicly accessible
- Check CORS settings on OpenClaw
- Review function logs in Vercel dashboard

### Database Issues

Vercel uses ephemeral storage (`/tmp`). For production:
- Use an external database (Supabase, PlanetScale, MongoDB Atlas)
- Or accept that data resets on each deployment

## Custom Domain

1. Go to Vercel dashboard → Your Project → Settings → Domains
2. Add your domain
3. Update DNS records as shown
4. SSL is automatic!

## Continuous Deployment

Connect your GitHub repo for automatic deployments:

1. Vercel Dashboard → New Project
2. Import your GitHub repository
3. Every push to `main` deploys automatically

## Pricing

- **Hobby**: Free (perfect for testing)
- **Pro**: $20/month (production, custom domains)
- **Enterprise**: Custom

Your usage will likely fit on the free tier initially!

---

**Need help?** Check [Vercel Docs](https://vercel.com/docs) or the project README.
