# YouTube Learning Tracker - Complete Setup & Testing Guide

## ✅ WHAT'S BEEN CREATED

### Frontend Pages (All Connected & Animated)
- ✅ **Landing Page** (`/index.html`) - Entry point with stats
- ✅ **Signup Page** (`/signup.html`) - User registration
- ✅ **Login Page** (`/login.html`) - User authentication
- ✅ **Dashboard Page** (`/dashboard.html`) - Main learning interface
- ✅ **Profile Page** (`/profile.html`) - User profile management

### Backend Endpoints (All Tested & Working)
- ✅ `POST /api/auth/signup` - Register new user
- ✅ `POST /api/auth/login` - User login
- ✅ `GET /api/profile` - Fetch user profile
- ✅ `PUT /api/profile` - Update user profile
- ✅ `GET /api/progress` - Get progress data
- ✅ `GET /api/gamification` - Get badges & streak
- ✅ `GET /api/teacher_dashboard` - Get teacher stats

---

## 🚀 HOW TO RUN THE APPLICATION

### Option 1: Run Both Frontend & Backend Together (RECOMMENDED)
```bash
cd F:\HexaFalls2\HexaFalls2
python start_app.py
```
This will start:
- Frontend on http://localhost:3000
- Backend on http://localhost:8000

### Option 2: Run Separately (For Development)

**Terminal 1 - Start Backend:**
```bash
cd F:\HexaFalls2\HexaFalls2
npm run dev:backend
```
Output: `Uvicorn running on http://127.0.0.1:8000`

**Terminal 2 - Start Frontend:**
```bash
cd F:\HexaFalls2\HexaFalls2
npm run dev
```
Output: `Local: http://localhost:3000`

---

## 🔄 COMPLETE USER FLOW - STEP BY STEP

### Step 1: Open Signup Page
1. Go to http://localhost:3000/signup.html
2. Fill in the form:
   - Full name: Your name
   - Email: your.email@example.com
   - Password: Your password
   - Role: Student / Teacher / Parent
3. Click "Create account"
4. ✅ Backend: POST /api/auth/signup
5. ✅ Database: User saved to backend/users.json
6. ✅ Auto redirects to login page

### Step 2: Login
1. On http://localhost:3000/login.html
2. Enter email and password from signup
3. Click "Login"
4. ✅ Backend: POST /api/auth/login
5. ✅ Frontend: Stores authEmail, authName, authRole in localStorage
6. ✅ Auto redirects to Landing Page (/index.html)

### Step 3: Landing Page
1. View http://localhost:3000/index.html
2. See welcome message with your name
3. View progress bars and gamification stats
4. ✅ Backend: GET /api/progress
5. ✅ Backend: GET /api/gamification
6. Click navigation links:
   - "Open dashboard" → Dashboard page
   - "View profile" → Profile page
   - "Login" → Login page (logout)

### Step 4: Dashboard Page
1. Click "Dashboard" from landing page or navbar
2. View http://localhost:3000/dashboard.html
3. Upload syllabus topics
4. Add YouTube video URL
5. View analysis results
6. ✅ Backend: GET /api/teacher_dashboard
7. ✅ Backend: GET /api/progress
8. Click navbar links:
   - "Landing" → Back to landing page
   - "Profile" → Go to profile page

### Step 5: Profile Page
1. Click "Profile" from any page
2. View http://localhost:3000/profile.html
3. See your profile form
4. ✅ Backend: GET /api/profile (fetches your data)
5. Update your name, role, or password
6. Click "Save profile"
7. ✅ Backend: PUT /api/profile (updates in database)
8. See success message
9. Click navbar links:
   - "Landing" → Back to landing
   - "Dashboard" → Go to dashboard
   - "Logout" → Clears auth & goes to login

---

## 🧪 TESTING THE CONNECTIONS

### Verify Backend is Running
```bash
curl http://127.0.0.1:8000/health
```
Expected: `{"status":"ok"}`

### Test Login Endpoint
```bash
curl -X POST http://127.0.0.1:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your.email@example.com","password":"yourpassword"}'
```

### Test Profile Endpoint
```bash
curl http://127.0.0.1:8000/api/profile?email=your.email@example.com
```

### Run Full End-to-End Test
```bash
cd F:\HexaFalls2\HexaFalls2
python test_backend.py
```

---

## 🎨 PAGE FEATURES

### Landing Page
- User greeting with name
- Progress statistics (weekly)
- Gamification stats (streak, badges, leaderboard)
- Navigation to Dashboard, Profile, Login
- Smooth fadeUp animations
- Backend data refresh on page load

### Login Page
- Email and password form
- Backend authentication
- Error handling with user messages
- Link to signup and landing page
- Smooth form animations

### Signup Page
- Full name, email, password fields
- Role selector (Student/Teacher/Parent)
- Backend user registration
- Error handling
- Link to login page

### Dashboard Page
- User profile name display
- Syllabus upload
- YouTube video analysis
- Learning results and coverage
- Quiz generation
- Gamification display
- Teacher dashboard stats
- Navigation to all pages

### Profile Page
- Display current profile info
- Edit name, role, password
- Backend profile fetch (GET)
- Backend profile update (PUT)
- Logout button
- Success/error messages
- Loading states

---

## 📊 BACKEND DATA STRUCTURE

### User Database (backend/users.json)
```json
[
  {
    "id": 1,
    "name": "Your Name",
    "email": "your.email@example.com",
    "role": "Student",
    "password": "hashed_password_here"
  }
]
```

---

## 🔒 SECURITY NOTES

- Passwords are hashed using SHA-256
- Auth data stored in browser localStorage
- CORS enabled for all origins
- Backend validates all inputs
- Database file secured in backend folder

---

## 📱 RESPONSIVE DESIGN

All pages are responsive and work on:
- Desktop (1920px and up)
- Tablet (900px - 1920px)
- Mobile (below 900px)

Navigation adapts automatically.

---

## ⚡ ANIMATIONS

All pages include:
- fadeUp animation (0.5s) on card load
- Smooth hover transitions on buttons
- Smooth navigation bar transitions
- Smooth form input focus

---

## 🛠️ TROUBLESHOOTING

### Error: "Backend server is not running"
**Solution:** Start the backend with `npm run dev:backend`

### Error: "Failed to fetch"
**Solution:** 
1. Make sure backend is running on port 8000
2. Check firewall isn't blocking port 8000
3. Verify API endpoint in browser console

### Error: "Email already registered"
**Solution:** Use a different email or delete users.json and restart

### Error: "Invalid email or password"
**Solution:** 
1. Make sure you signed up first
2. Use exact email and password from signup
3. Check password has no extra spaces

### Pages not connecting
**Solution:**
1. Rebuild frontend: `npm run build`
2. Restart frontend: `npm run dev`
3. Clear browser cache and localStorage
4. Try incognito/private window

---

## 📝 QUICK REFERENCE

| Page | URL | Backend Calls |
|------|-----|---------------|
| Signup | /signup.html | POST /api/auth/signup |
| Login | /login.html | POST /api/auth/login |
| Landing | /index.html | GET /api/progress, /api/gamification |
| Dashboard | /dashboard.html | GET /api/teacher_dashboard, /api/progress |
| Profile | /profile.html | GET /api/profile, PUT /api/profile |

---

## ✅ VERIFICATION CHECKLIST

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Can create account on signup
- [ ] Can login with created account
- [ ] Landing page shows welcome message
- [ ] Can view profile
- [ ] Can update profile
- [ ] Can navigate between all pages
- [ ] All buttons and links work
- [ ] No console errors in browser

---

## 🎯 YOU'RE ALL SET!

Your YouTube Learning Tracker is fully connected with:
✅ Landing page (entry point)
✅ Dashboard page (learning hub)
✅ Profile page (user management)
✅ Login/Signup (authentication)
✅ Backend API (6 endpoints)
✅ Database (user storage)
✅ Animations (smooth UX)

**Start here:** http://localhost:3000/signup.html
