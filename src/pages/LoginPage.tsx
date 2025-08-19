import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Lock, Eye, EyeOff } from 'lucide-react'

const LoginPage = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Kullanıcı veritabanı (gerçek uygulamada API'den gelir)
  const defaultUsers = [
    { 
      id: 1, 
      name: 'Zahid Yıldırım', 
      username: 'zahidyyi', 
      password: 'hzy88', 
      role: 'Yönetici', 
      lastLogin: new Date().toISOString(),
      isOnline: true,
      currentPage: '/dashboard',
      sessionStart: new Date().toISOString(),
      ipAddress: '192.168.1.100',
      passwordHistory: ['hzy88', 'hzy87', 'hzy86'],
      lastPasswordChange: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
         { 
       id: 2, 
       name: 'Efe Yıldırım', 
       username: 'efeyyi', 
       password: 'yey88', 
       role: 'Personel', 
       lastLogin: new Date().toISOString(),
       isOnline: false,
       currentPage: null,
       sessionStart: null,
       ipAddress: '192.168.1.101',
       passwordHistory: ['yey88', 'yey87'],
       lastPasswordChange: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
     }
  ]

  // localStorage'dan güncel kullanıcı listesini al
  const getCurrentUsers = () => {
    const savedUsers = localStorage.getItem('users')
    if (savedUsers) {
      return JSON.parse(savedUsers)
    } else {
      // İlk kez çalıştırıldığında varsayılan kullanıcıları kaydet
      localStorage.setItem('users', JSON.stringify(defaultUsers))
      return defaultUsers
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('') // Hata mesajını temizle
    
    // Form validation
    if (!formData.username.trim() && !formData.password.trim()) {
      setErrorMessage('Lütfen kullanıcı adı ve şifre giriniz!')
      return
    }
    
    if (!formData.username.trim()) {
      setErrorMessage('Lütfen kullanıcı adı giriniz!')
      return
    }
    
    if (!formData.password.trim()) {
      setErrorMessage('Lütfen şifre giriniz!')
      return
    }
    
    setIsLoading(true)
    
          // Kullanıcı doğrulama
    setTimeout(() => {
      const currentUsers = getCurrentUsers()
      const user = currentUsers.find((u: any) => 
        u.username === formData.username && u.password === formData.password
      )
      
      if (user) {
        setIsLoading(false)
        // Kullanıcı bilgilerini localStorage'a kaydet
        localStorage.setItem('currentUser', JSON.stringify({
          id: user.id,
          name: user.name,
          username: user.username,
          role: user.role
        }))
        
        // Kullanıcıya özel bildirim sistemi başlat
        const userSettingsKey = `notificationSettings_${user.username}`
        const userDeletedKey = `deletedNotifications_${user.username}`
        
        // Eğer kullanıcının ayarları yoksa varsayılan olarak oluştur
        if (!localStorage.getItem(userSettingsKey)) {
          const defaultSettings = {
            products: true,
            notes: true,
            sales: false
          }
          localStorage.setItem(userSettingsKey, JSON.stringify(defaultSettings))
        }
        
        // Eğer kullanıcının silinen bildirimler listesi yoksa oluştur
        if (!localStorage.getItem(userDeletedKey)) {
          localStorage.setItem(userDeletedKey, JSON.stringify([]))
        }
        
        // Global bildirim sistemi başlat (eğer yoksa)
        if (!localStorage.getItem('globalNotifications')) {
          localStorage.setItem('globalNotifications', JSON.stringify([]))
        }

        // Son giriş bilgisini ve gerçek zamanlı verileri güncelle
        const currentUsers = getCurrentUsers()
        const updatedUsers = currentUsers.map((u: any) => 
          u.id === user.id 
            ? { 
                ...u, 
                lastLogin: new Date().toISOString(),
                isOnline: true,
                currentPage: user.role === 'Yönetici' ? '/dashboard' : '/employee',
                sessionStart: new Date().toISOString(),
                ipAddress: '192.168.1.100' // Gerçek uygulamada API'den alınır
              }
            : u
        )
        localStorage.setItem('users', JSON.stringify(updatedUsers))
        
        // Mevcut kullanıcı bilgilerini localStorage'a kaydet (gerçek zamanlı takip için)
        localStorage.setItem('currentUsername', user.username)
        localStorage.setItem('currentUserId', user.id.toString())
        
        // Success animation before navigation
        const button = document.querySelector('.btn-primary')
        if (button) {
          button.classList.add('animate-success-bounce')
          setTimeout(() => {
            // Rolüne göre yönlendir
            if (user.role === 'Yönetici') {
              navigate('/dashboard')
            } else {
              navigate('/employee')
            }
          }, 800)
        } else {
          // Rolüne göre yönlendir
          if (user.role === 'Yönetici') {
            navigate('/dashboard')
          } else {
            navigate('/employee')
          }
        }
      } else {
        setIsLoading(false)
        setErrorMessage('Kullanıcı adı veya şifre yanlış!')
      }
    }, 1000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 relative overflow-hidden">

      
      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-in">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            La Fanser
          </h1>
          <p className="text-lg text-gray-700 font-medium">
            YÖNETİM PANELİ
          </p>
        </div>

        {/* Login Form Card */}
        <div className="backdrop-blur-xl bg-white/80 rounded-2xl shadow-2xl p-8 border border-white/20 hover:bg-white/90 transition-all duration-500 hover:shadow-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-900 mb-2">
                Kullanıcı Adı
              </label>
                             <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                   <User className="h-5 w-5 text-gray-400" />
                 </div>
                                 <input
                   type="text"
                   id="username"
                   name="username"
                   value={formData.username}
                   onChange={handleInputChange}
                   autoComplete="off"
                   autoCorrect="off"
                   spellCheck="false"
                   placeholder="Kullanıcı Adını Giriniz"
                   className="input-field pl-10"
                 />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
                Şifre
              </label>
                             <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                   <Lock className="h-5 w-5 text-gray-400" />
                 </div>
                                 <input
                   type={showPassword ? 'text' : 'password'}
                   id="password"
                   name="password"
                   value={formData.password}
                   onChange={handleInputChange}
                   autoComplete="current-password"
                   autoCorrect="off"
                   spellCheck="false"
                   placeholder="Şifreyi Giriniz"
                   className="input-field pl-10 pr-10"
                 />
                                 <button
                   type="button"
                   onClick={() => setShowPassword(!showPassword)}
                   className="absolute inset-y-0 right-0 pr-3 flex items-center z-20"
                 >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

                                      {/* Remember Me */}
             <div className="flex items-center group">
               <div className="relative">
                 <input
                   type="checkbox"
                   id="rememberMe"
                   name="rememberMe"
                   checked={formData.rememberMe}
                   onChange={handleInputChange}
                   className="sr-only"
                 />
                                   <div 
                    onClick={() => setFormData(prev => ({ ...prev, rememberMe: !prev.rememberMe }))}
                    className={`w-5 h-5 border-2 rounded transition-all duration-200 cursor-pointer flex items-center justify-center ${
                      formData.rememberMe 
                        ? 'bg-gray-900 border-gray-900 shadow-md' 
                        : 'border-gray-300 hover:border-gray-400 group-hover:border-gray-400'
                    }`}
                  >
                                         {formData.rememberMe && (
                       <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                         <path d="M20 6L9 17l-5-5" />
                       </svg>
                     )}
                  </div>
               </div>
               <label 
                 htmlFor="rememberMe" 
                 onClick={() => setFormData(prev => ({ ...prev, rememberMe: !prev.rememberMe }))}
                 className="ml-3 text-base text-gray-700 cursor-pointer select-none font-medium hover:text-gray-900 transition-colors duration-200"
               >
                 Beni Hatırla
               </label>
             </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
                             {isLoading ? (
                 <div className="flex items-center justify-center">
                   <div className="relative">
                     <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                     <div className="absolute inset-0 rounded-full border-2 border-white/20"></div>
                   </div>
                   <span className="ml-3 font-medium">Giriş Yapılıyor...</span>
                 </div>
               ) : (
                 'Giriş Yap'
               )}
            </button>
          </form>
        </div>

        {/* Uyarı Alanı */}
        <div className="text-center mt-6 h-[60px] flex items-center justify-center">
          <div className={`bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 w-full max-w-sm capitalize ${
            errorMessage ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}>
            {errorMessage || ' '}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
