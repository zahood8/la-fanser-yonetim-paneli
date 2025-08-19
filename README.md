# La Fanser Yönetim Paneli

Modern, profesyonel ve estetik tasarımlı web tabanlı yönetim paneli.

## 🚀 Özellikler

- **Modern UI/UX**: Tailwind CSS ile tasarlanmış responsive arayüz
- **TypeScript**: Tip güvenliği ve kod kalitesi
- **React 18**: En güncel React özellikleri
- **Vite**: Hızlı geliştirme ve build süreci
- **Responsive Design**: Tüm cihazlarda mükemmel görünüm
- **Component-Based**: Modüler ve yeniden kullanılabilir bileşenler

## 🛠️ Teknolojiler

- React 18.2.0
- TypeScript 5.0.2
- Tailwind CSS 3.3.3
- Vite 4.4.5
- React Router DOM 6.8.0
- Lucide React (İkonlar)

## 📁 Proje Yapısı

```
src/
├── components/          # Yeniden kullanılabilir bileşenler
├── pages/              # Sayfa bileşenleri
│   ├── LoginPage.tsx   # Giriş sayfası
│   └── DashboardPage.tsx # Dashboard sayfası
├── utils/              # Utility fonksiyonları
├── App.tsx             # Ana uygulama bileşeni
├── main.tsx            # Uygulama giriş noktası
└── index.css           # Ana CSS dosyası
```

## 🚀 Kurulum

1. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

2. **Geliştirme sunucusunu başlatın:**
   ```bash
   npm run dev
   ```

3. **Tarayıcıda açın:**
   ```
   http://localhost:3000
   ```

## 📦 Build

```bash
npm run build
```

## 🔧 Geliştirme

### Yeni Sayfa Ekleme

1. `src/pages/` klasörüne yeni sayfa bileşenini ekleyin
2. `src/App.tsx` dosyasına route ekleyin
3. Gerekli navigation linklerini ekleyin

### Yeni Bileşen Ekleme

1. `src/components/` klasörüne yeni bileşeni ekleyin
2. TypeScript interface'lerini tanımlayın
3. Tailwind CSS ile stillendirin

### Stil Değişiklikleri

- `src/index.css` dosyasında global stiller
- `tailwind.config.js` dosyasında tema özelleştirmeleri
- Component'lerde Tailwind utility class'ları

## 🎨 Tasarım Sistemi

### Renkler
- **Primary**: Gray scale (50-900)
- **Background**: White, Gray-50
- **Text**: Gray-900, Gray-600, Gray-500

### Tipografi
- **Font**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700

### Spacing
- **Container**: max-w-7xl, px-4, py-6
- **Cards**: p-5, p-6, p-8
- **Gaps**: space-y-6, gap-6

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## 🔒 Güvenlik

- Form validation
- Input sanitization
- Secure routing

## 🚀 Gelecek Özellikler

- [ ] Kullanıcı yönetimi
- [ ] Rol tabanlı yetkilendirme
- [ ] API entegrasyonu
- [ ] Dark mode
- [ ] Çoklu dil desteği
- [ ] Dashboard widget'ları
- [ ] Grafik ve chart'lar
- [ ] Export/Import özellikleri

## 📄 Lisans

Bu proje özel kullanım için geliştirilmiştir.

## 👥 Geliştirici

La Fanser Development Team

---

**Not**: Bu proje sürekli geliştirilmektedir. Yeni özellikler ve iyileştirmeler düzenli olarak eklenmektedir.
