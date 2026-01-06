# 🇲🇳 Монголын Нислэгийн Хянагч | Mongolia Flight Tracker

Чингис Хаан Олон Улсын Нисэх Буудлын бүх нислэгийг шууд хянах вэбсайт.

Real-time flight tracking for Chinggis Khaan International Airport (UBN).

![Flight Tracker Preview](https://via.placeholder.com/800x400?text=Mongolia+Flight+Tracker)

## ✨ Features | Онцлогуу|

- 🛫 Real-time arrivals and departures | Шууд ирэх, явах нислэгүүд
- 🗺️ Interactive map with live aircraft positions | Интерактив газрын зураг
- 🌙 Dark/Light mode | Харанхуй/Гэрэл горим
- 🇲🇳 Mongolian & English languages | Монгол, Англи хэл
- 📍 Live coordinates & country info | Шууд координат, улсын мэдээлэл
- 📱 Mobile responsive | Гар утасны хувилбар

## 🚀 Deploy to Vercel | Vercel-д байршуулах

### Option 1: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/mongolia-flight-tracker)

### Option 2: Manual Deploy

1. **Push to GitHub | GitHub-д оруулах**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/mongolia-flight-tracker.git
   git push -u origin main
   ```

2. **Connect to Vercel | Vercel-тэй холбох**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Click "Deploy"

3. **Done! | Дууссан!** 🎉
   Your site will be live at `https://your-project.vercel.app`

## 💻 Local Development | Локал хөгжүүлэлт

```bash
# Install dependencies | Хамаарлуудыг суулгах
npm install

# Start dev server | Хөгжүүлэлтийн сервер эхлүүлэх
npm run dev

# Build for production | Үйлдвэрлэлд бэлтгэх
npm run build
```

## 🔑 API Key | API түлхүүр

The app uses [AviationStack API](https://aviationstack.com/) for flight data.

- Free tier: 100 requests/month
- The API key is included for demo purposes
- Get your own key at [aviationstack.com](https://aviationstack.com/)

## 📁 Project Structure | Төслийн бүтэц

```
mongolia-flights/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # Entry point
│   └── index.css        # Tailwind CSS
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🛠️ Tech Stack | Технологи

- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Leaflet** - Interactive maps
- **Lucide React** - Icons
- **AviationStack API** - Flight data
- **BigDataCloud API** - Reverse geocoding

## 📄 License | Лиценз

MIT License - feel free to use for any purpose!

---

Made with ❤️ for Mongolia | Монголд зориулж хийсэн 🇲🇳
