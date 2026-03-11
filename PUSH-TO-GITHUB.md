# Push to GitHub - Quick Guide

Your code is committed and ready! Just need to authenticate.

## Option 1: Using GitHub CLI (Easiest)

```bash
# Install GitHub CLI
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh -y

# Login
gh auth login

# Push
cd /home/admin/.openclaw/workspace/ai-receptionist-pro
git push -u origin main
```

## Option 2: Using Personal Access Token

1. Go to: https://github.com/settings/tokens
2. Create token with `repo` scope
3. Run:

```bash
cd /home/admin/.openclaw/workspace/ai-receptionist-pro
git remote set-url origin https://YOUR_TOKEN@github.com/Tigha66/ai-receptionist-pro.git
git push -u origin main
```

## Option 3: Manual Push via GitHub Desktop

1. Download: https://desktop.github.com
2. Clone: https://github.com/Tigha66/ai-receptionist-pro
3. Copy files from `/home/admin/.openclaw/workspace/ai-receptionist-pro/`
4. Commit and push!

## Option 4: Create Repo & Push Manually

```bash
# First, create the repo on GitHub:
# Visit: https://github.com/new
# Name: ai-receptionist-pro
# Keep it Public

# Then push:
cd /home/admin/.openclaw/workspace/ai-receptionist-pro
git remote set-url origin https://github.com/Tigha66/ai-receptionist-pro.git
git push -u origin main

# You'll be prompted for username/password
# Username: tigha66
# Password: Use personal access token (not your GitHub password)
```

---

## After Pushing to GitHub

### Deploy to Vercel:

1. Go to https://vercel.com/new
2. Import your GitHub repository: `Tigha66/ai-receptionist-pro`
3. Click Deploy
4. Add environment variables in Vercel dashboard

### Your Vercel Dashboard:
https://vercel.com/tigha66s-projects

---

**Repo URL:** https://github.com/Tigha66/ai-receptionist-pro
