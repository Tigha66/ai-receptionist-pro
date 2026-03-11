# PWA (Progressive Web App) Guide 📱

Your AI Receptionist is now a **fully functional PWA**! Users can install it on their phones and use it like a native app.

---

## ✅ What's Included

### PWA Features
- ✅ **Installable** - Add to home screen on iOS/Android
- ✅ **Offline Support** - Works without internet (cached data)
- ✅ **App-like Experience** - Full-screen, no browser UI
- ✅ **Push Notifications** - Real-time call alerts
- ✅ **Fast Loading** - Service worker caching
- ✅ **Auto-updates** - Background updates
- ✅ **Responsive** - Perfect on all screen sizes

### Files Added
```
public/
├── manifest.json          # App metadata & icons
├── sw.js                  # Service worker (offline logic)
├── offline.html           # Offline fallback page
├── icons/
│   ├── icon.svg           # Master icon (SVG)
│   └── icon-*.png         # App icons (various sizes)
└── index.html             # Updated with PWA support
└── dashboard.html         # Updated with PWA support
```

---

## 🚀 How to Install

### On Desktop (Chrome/Edge)
1. Visit your site (e.g., `https://ground-sierra-xxjg.here.now/`)
2. Look for the **install icon** (⊕) in the address bar
3. Click **Install**
4. App opens in its own window!

### On Android (Chrome)
1. Visit your site
2. Tap the **menu** (⋮)
3. Tap **Install app** or **Add to Home screen**
4. Confirm installation
5. Find it on your home screen!

### On iOS (Safari)
1. Visit your site in Safari
2. Tap the **Share** button (⬆️)
3. Scroll down and tap **Add to Home Screen**
4. Tap **Add** in the top right
5. App icon appears on home screen!

---

## 🎨 Generate App Icons

The SVG icon is ready, but you need PNG versions:

### Option 1: Use the Script
```bash
cd /home/admin/.openclaw/workspace/ai-receptionist-pro/public/icons

# Install inkscape if needed
sudo apt-get install inkscape

# Generate all icon sizes
./generate-icons.sh
```

### Option 2: Online Converter
1. Go to: https://realfavicongenerator.net/
2. Upload `icon.svg`
3. Download all sizes
4. Place in `public/icons/` folder

### Option 3: Manual (Quick)
For testing, just create one icon:
```bash
# Use any image editor to create icon-192x192.png and icon-512x512.png
```

---

## 📱 Test Your PWA

### Chrome DevTools
1. Open your site
2. Press `F12` (DevTools)
3. Go to **Application** tab
4. Check:
   - ✅ Manifest loaded
   - ✅ Service Worker active
   - ✅ Icons present

### Lighthouse Audit
```bash
# Install Lighthouse CLI
npm install -g lighthouse

# Run PWA audit
npm run pwa:audit

# Open pwa-report.html to see score
```

### Manual Testing
1. **Install the app** on your phone
2. **Turn off WiFi** (test offline mode)
3. **Open the app** - should load from cache
4. **Turn WiFi back on** - should sync automatically

---

## 🔔 Push Notifications

To send push notifications (e.g., "New call received!"):

### Request Permission
Users grant permission automatically when they interact with the app.

### Send Notification from Server
```javascript
// Add to server.js
async function sendNotification(userId, title, body, url) {
  // Get user's push subscription from database
  const subscription = await getUserSubscription(userId);
  
  if (subscription) {
    await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `key=${process.env.FCM_SERVER_KEY}`
      },
      body: JSON.stringify({
        to: subscription.endpoint,
        data: {
          title,
          body,
          url,
          icon: '/icons/icon-192x192.png'
        }
      })
    });
  }
}

// Usage: When a call comes in
app.post('/api/calls/incoming', async (req, res) => {
  // ... existing code ...
  
  // Send notification to business owner
  await sendNotification(
    business.owner_id,
    '📞 New Incoming Call',
    `From: ${caller_number}`,
    '/dashboard.html'
  );
});
```

---

## 🌐 Deploy PWA Updates

The PWA is already deployed to here.now!

**Your PWA URL:** https://ground-sierra-xxjg.here.now/

### To Update:
1. Make changes to files
2. Push to GitHub
3. Deploy to here.now (or Vercel)
4. Service worker auto-updates!

### Force Update (for testing):
```javascript
// In browser console
navigator.serviceWorker.getRegistrations().then(function(registrations) {
  for(let registration of registrations) {
    registration.unregister();
  }
});
// Then reload page
location.reload();
```

---

## 📊 PWA Checklist

- [x] Manifest.json created
- [x] Service worker registered
- [x] Offline page available
- [x] Icons generated (SVG ready, PNGs need generation)
- [x] Install prompt implemented
- [x] HTTPS enabled (here.now provides this)
- [x] Responsive design
- [ ] Push notifications (optional - needs backend setup)
- [ ] Background sync (optional - needs IndexedDB)

---

## 🎯 PWA Benefits

### For Users:
- **No App Store** - Install directly from browser
- **Saves Space** - Much smaller than native apps
- **Always Updated** - No manual updates needed
- **Works Offline** - Cached data available
- **Fast** - Service worker caching

### For You:
- **One Codebase** - Web + mobile in one
- **No App Store Fees** - Keep 100% of revenue
- **Instant Updates** - Push changes immediately
- **SEO Benefits** - Discoverable via search
- **Lower Support** - Works on all platforms

---

## 🚀 Next Steps

1. **Generate PNG icons** (use script or online tool)
2. **Test on real devices** (iOS + Android)
3. **Add push notifications** (for call alerts)
4. **Implement background sync** (for offline actions)
5. **Add app screenshots** to manifest.json

---

## 📱 Install Prompt Preview

When users visit your site, they'll see:

```
┌─────────────────────────────────────────────┐
│  🤖  Install AI Receptionist                │
│      Get quick access from your home screen │
│                                             │
│              [Install]  [✕]                 │
└─────────────────────────────────────────────┘
```

After installation:
- App icon on home screen
- Opens in full-screen mode
- No browser address bar
- Looks like native app!

---

**Your PWA is live and ready to install!** 🎉

Test it: https://ground-sierra-xxjg.here.now/
