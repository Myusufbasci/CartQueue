# Fair Shopping List

A web-based shopping list management application that ensures fair distribution of shopping responsibilities among users using a coefficient-based rotation system.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Vanilla JS](https://img.shields.io/badge/vanilla-JS-yellow.svg)
![Supabase](https://img.shields.io/badge/powered%20by-Supabase-green.svg)

## Features

- **Fair Distribution System**: Uses customizable coefficients to fairly rotate shopping duties
- **Multiple Lists**: Create and manage multiple shopping lists simultaneously
- **Real-time Sync**: Powered by Supabase for real-time updates across devices
- **Manual Turn Override**: Ability to manually change whose turn it is
- **Undo Functionality**: Easily undo the last purchase entry
- **Responsive Design**: Works on desktop and mobile devices
- **User Management**: Add and remove users dynamically
- **Per-List Coefficients**: Set different coefficient weights for each user on each list

## How It Works

The application uses a coefficient-based fair distribution algorithm:
- Each user has a coefficient (weight) for each list
- The system automatically calculates whose turn it is based on:
  - How many times each user has shopped
  - Each user's coefficient (e.g., if someone has a coefficient of 2, they shop twice as often)
  - Current cycle progress

This ensures that if someone shops more frequently (higher coefficient), they won't be unfairly burdened, and everyone contributes proportionally.

## 🚀 Setup and Run

### Quick Start

1.  **Clone the repository.**
2.  **Create a Supabase Project** and get your **URL** and **anon key**.
3.  **Run the Database SQL** from the detailed guide below in your Supabase SQL Editor.
4.  **Enable Realtime** for the new tables in the Supabase dashboard.
5.  **Add Credentials** to `index.html` (`SUPABASE_URL` and `SUPABASE_ANON_KEY`).
6.  **Open `index.html`** in your browser.

<details>
<summary>📖 Click here for the full, detailed step-by-step setup guide</summary>

---
# Detailed Setup Guide

This guide will walk you through setting up the Fair Shopping List application step by step.

## Step 1: Get the Code

You've already done this if you're reading this file! 

If you want to share it with others:
```bash
git clone <your-repository-url>
```

## Step 2: Create a Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with your GitHub account or email
4. Create a new organization (or use an existing one)

## Step 3: Create a New Supabase Project

1. Click "New Project"
2. Choose your organization
3. Enter:
   - **Project name**: Choose any name (e.g., "fair-shopping-list")
   - **Database password**: Create a strong password (save it somewhere safe!)
   - **Region**: Choose the region closest to you
   - **Pricing plan**: Free tier is sufficient
4. Click "Create new project"
5. Wait 2-3 minutes for the project to be created

## Step 4: Set Up Database Tables

1. In your Supabase dashboard, click on "SQL Editor" in the left sidebar
2. Click "New query"
3. Copy and paste the following SQL code:

```sql
-- Create users table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create lists table
CREATE TABLE lists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  manual_next_user UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create coefficients table
CREATE TABLE coefficients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(list_id, user_id)
);

-- Create purchase_history table
CREATE TABLE purchase_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE coefficients ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_history ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on lists" ON lists FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on coefficients" ON coefficients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on purchase_history" ON purchase_history FOR ALL USING (true) WITH CHECK (true);
```

4. Click "Run" (or press Ctrl/Cmd + Enter)
5. You should see "Success. No rows returned" - this is correct!

## Step 5: Enable Real-time Updates

1. In your Supabase dashboard, go to "Database" → "Replication"
2. Find these tables and toggle them ON:
   - `users`
   - `lists`
   - `coefficients`
   - `purchase_history`
3. The toggle should turn green when enabled

## Step 6: Get Your Supabase Credentials

1. In your Supabase dashboard, click on "Settings" (gear icon in the left sidebar)
2. Click on "API" under Project Settings
3. You'll see two important values:
   - **Project URL**: Something like `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public** key: A long string starting with `eyJ...`
4. Keep this page open - you'll need these values in the next step

## Step 7: Configure the Application

1. Open the `index.html` file in a text editor (Notepad, VS Code, etc.)
2. Find these lines (around line 48-52):
   ```javascript
   const SUPABASE_URL = 'YOUR_SUPABASE_URL_HERE';
   const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY_HERE';
   ```
3. Replace them with your actual values:
   ```javascript
   const SUPABASE_URL = 'https://xxxxxxxxxxxxx.supabase.co';  // Your Project URL
   const SUPABASE_ANON_KEY = 'eyJhbGci...';  // Your anon public key
   ```
4. Save the file

## Step 8: Add Your Icon (Optional)

If you have a custom icon for your app:
1. Create or find a PNG image (32x32 or 64x64 pixels recommended)
2. Name it `icon.png`
3. Place it in the same folder as `index.html`
4. The browser will automatically use it as a favicon

## Step 9: Test the Application

1. Open `index.html` in your web browser (just double-click it)
2. You should see the Fair Shopping List interface
3. Try adding a user:
   - Click "Manage Users"
   - Type a name
   - Click "Add User"
4. If it works, you're all set! 🎉

## Step 10: Deploy (Optional)

To share your app with others, you can deploy it to:

### GitHub Pages (Free)
1. Create a GitHub repository
2. Push your code (make sure your Supabase keys are in index.html)
3. Go to Settings → Pages
4. Select your branch and save
5. Your site will be live at `https://yourusername.github.io/repository-name`

### Netlify (Free)
1. Go to [netlify.com](https://netlify.com)
2. Drag and drop your project folder
3. Your site will be live in seconds!

### Vercel (Free)
1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Deploy!

## Troubleshooting

### "Failed to initialize Supabase!"
- Check that you copied the URL and key correctly
- Make sure there are no extra spaces or quotes
- Verify your Supabase project is running (not paused)

### "Failed to load database"
- Make sure you ran all the SQL commands from Step 4
- Check that Row Level Security policies were created
- Verify that realtime is enabled for all tables

### "No users added yet" but I added users
- Check the browser console (F12) for errors
- Verify realtime is enabled
- Try refreshing the page

### Data not syncing in real-time
- Go to Database → Replication
- Make sure all 4 tables have replication enabled (green toggle)

## Security Notes for Public Deployment

⚠️ **Warning**: The default setup allows anyone with your app's URL to use it.

For production/public use:
1. Implement Supabase Authentication
2. Update RLS policies to check `auth.uid()`
3. Consider rate limiting
4. Never commit credentials to public repositories

## Need Help?

- Check the browser console (F12 → Console tab) for error messages
- Review the Supabase documentation: [https://supabase.com/docs](https://supabase.com/docs)
- Make sure all steps were completed in order

## Next Steps

Once everything is working:
- Customize the colors in `style.css`
- Add more users and lists
- Share the URL with your roommates/family!

Enjoy your fair shopping list! 🛒

---
</details>

## Usage

### Adding Users
1. Click "Manage Users"
2. Enter a name and click "Add User"

### Creating a Shopping List
1. Click "Add New List"
2. Enter a list name
3. Set coefficients for each user (higher number = more shopping responsibility)
4. Click "Add List"

### Recording Purchases
- Click the "[User Name] Purchased" button when someone completes a shopping trip
- The system will automatically calculate whose turn it is next
- Only users whose turn it is can record a purchase (prevents getting ahead)

### Manual Override
- Use the "Change Turn" dropdown to manually select whose turn it is
- Returns to automatic calculation after the next purchase

### Undo
- Click "Undo" to remove the most recent purchase entry

## File Structure

```
.
├── index.html      # Main HTML file with Supabase configuration
├── app.js          # Application logic and database operations
├── style.css       # Styles and responsive design
├── icon.png        # Custom favicon (replace with your own)
└── README.md       # This file
```

## Technology Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Backend**: Supabase (PostgreSQL database with real-time subscriptions)
- **No Build Tools**: Works directly in the browser

## Browser Compatibility

Works with all modern browsers that support:
- ES6+ JavaScript
- CSS Grid
- Fetch API
- Async/await

## Security Notes

⚠️ **Important**: The default setup allows anyone with the URL to read and write data. For production use:

1. Implement proper authentication (Supabase Auth)
2. Update Row Level Security (RLS) policies to restrict access
3. Consider adding user roles and permissions
4. Never commit your Supabase keys to version control

## Contributing

Feel free to fork this project and submit pull requests for improvements!

## License

This project is open source and available under the MIT License.

## Support

If you encounter any issues:
1. Check that your Supabase credentials are correct
2. Verify that all tables and realtime replication are set up
3. Check the browser console for error messages
4. Ensure Row Level Security policies are configured correctly

## Acknowledgments

Built with [Supabase](https://supabase.com) - The open source Firebase alternative.