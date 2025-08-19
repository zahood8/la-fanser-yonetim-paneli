import { useNavigate, useLocation } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { 
  Home, 
  Package, 
  ShoppingBag, 
  FileText, 
  Wallet, 
  Calculator, 
  Users,
  LogOut,
  Settings,
  Bell
} from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
  userRole?: string
}

const Layout = ({ children, userRole }: LayoutProps) => {
  // localStorage'dan kullanıcı bilgilerini al
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
  const userRoleFromStorage = userRole || currentUser.role || 'Yönetici'
  const navigate = useNavigate()
  const location = useLocation()
  const [showSettings, setShowSettings] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  
  // Global bildirim anahtarları
  const getGlobalNotificationsKey = () => 'globalNotifications'
  const getDeletedNotificationsKey = () => `deletedNotifications_${currentUser.username || 'default'}`
  const getSettingsKey = () => `notificationSettings_${currentUser.username || 'default'}`
  
  // Global bildirimleri yükle
  const [globalNotifications, setGlobalNotifications] = useState(() => {
    const saved = localStorage.getItem(getGlobalNotificationsKey())
    if (saved) {
      return JSON.parse(saved)
    }
    return []
  })
  
  // Kullanıcının silinen bildirimlerini yükle
  const [deletedNotifications, setDeletedNotifications] = useState(() => {
    const saved = localStorage.getItem(getDeletedNotificationsKey())
    if (saved) {
      return JSON.parse(saved)
    }
    return []
  })
  
  // Kullanıcının görünecek bildirimleri (global - silinen)
  const [notifications, setNotifications] = useState(() => {
    return globalNotifications.filter(notif => !deletedNotifications.includes(notif.id))
  })
  
  const [notificationSettings, setNotificationSettings] = useState(() => {
    const savedSettings = localStorage.getItem(getSettingsKey())
    if (savedSettings) {
      return JSON.parse(savedSettings)
    }
    return {
      products: true,
      notes: true,
      sales: false
    }
  })

  // Ref'ler ekle
  const settingsRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false)
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Global bildirimler, silinen bildirimler veya ayarlar değiştiğinde notifications'ı güncelle
  useEffect(() => {
    const filteredNotifications = globalNotifications.filter(notif => 
      !deletedNotifications.includes(notif.id) && 
      notificationSettings[notif.type as keyof typeof notificationSettings]
    )
    setNotifications(filteredNotifications)
  }, [globalNotifications, deletedNotifications, notificationSettings])

  // Kullanıcı değiştiğinde silinen bildirimleri yeniden yükle
  useEffect(() => {
    const savedDeleted = localStorage.getItem(getDeletedNotificationsKey())
    if (savedDeleted) {
      setDeletedNotifications(JSON.parse(savedDeleted))
    }
    
    const savedSettings = localStorage.getItem(getSettingsKey())
    if (savedSettings) {
      setNotificationSettings(JSON.parse(savedSettings))
    }
  }, [currentUser.username])

     // Kullanıcı yetkileri
   const userPermissions = {
     'Yönetici': ['dashboard', 'products', 'sales', 'notes', 'accounting', 'profit', 'users'],
     'Personel': ['dashboard', 'products', 'sales', 'notes', 'profit']
   }

  const allMenuItems = [
    { icon: Home, label: 'Ana Sayfa', path: '/dashboard', key: 'dashboard' },
    { icon: Package, label: 'Ürünler', path: '/products', key: 'products' },
    { icon: ShoppingBag, label: 'Satışlar', path: '/sales', key: 'sales' },
    { icon: FileText, label: 'Notlar', path: '/notes', key: 'notes' },
    { icon: Wallet, label: 'Muhasebe', path: '/accounting', key: 'accounting' },
    { icon: Calculator, label: 'Kar Hesaplama', path: '/profit', key: 'profit' },
    { icon: Users, label: 'Kullanıcılar', path: '/users', key: 'users' },
  ]

  // Kullanıcı rolüne göre menü öğelerini filtrele
  const menuItems = allMenuItems.filter(item => 
    userPermissions[userRoleFromStorage as keyof typeof userPermissions]?.includes(item.key)
  )

  const handleLogout = () => {
    // Kullanıcıyı offline yap
    const currentUsername = localStorage.getItem('currentUsername')
    if (currentUsername) {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const updatedUsers = users.map((user: any) => {
        if (user.username === currentUsername) {
          return { 
            ...user, 
            isOnline: false, 
            currentPage: null, 
            sessionStart: null 
          }
        }
        return user
      })
      localStorage.setItem('users', JSON.stringify(updatedUsers))
    }
    
    // Global bildirim fonksiyonunu temizle
    if ((window as any).addNotification) {
      delete (window as any).addNotification
    }
    
    // Kullanıcı bilgilerini temizle
    localStorage.removeItem('currentUser')
    localStorage.removeItem('currentUsername')
    localStorage.removeItem('currentUserId')
    navigate('/login')
  }

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const handleNotificationClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowNotifications(!showNotifications)
    setShowSettings(false)
  }

  const handleSettingsClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowSettings(!showSettings)
    setShowNotifications(false)
  }

  const toggleNotificationSetting = (type: string) => {
    setNotificationSettings(prev => {
      const newSettings = {
        ...prev,
        [type]: !prev[type as keyof typeof prev]
      }
      // localStorage'a kaydet
      localStorage.setItem(getSettingsKey(), JSON.stringify(newSettings))
      return newSettings
    })
  }

  const markNotificationAsRead = (id: number) => {
    setNotifications(prev => {
      const updatedNotifications = prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
      // localStorage'a kaydet
      localStorage.setItem(getGlobalNotificationsKey(), JSON.stringify(updatedNotifications))
      return updatedNotifications
    })
  }

  const deleteNotification = (id: number) => {
    setDeletedNotifications(prev => {
      const updatedDeleted = [...prev, id]
      // localStorage'a kaydet
      localStorage.setItem(getDeletedNotificationsKey(), JSON.stringify(updatedDeleted))
      return updatedDeleted
    })
  }

  // Yeni bildirim ekleme fonksiyonu
  const addNotification = (type: string, message: string) => {
    const newNotification = {
      id: Date.now(),
      type,
      message,
      time: 'Şimdi',
      read: false
    }

    setGlobalNotifications(prev => {
      const updatedGlobal = [newNotification, ...prev]
      // localStorage'a kaydet
      localStorage.setItem(getGlobalNotificationsKey(), JSON.stringify(updatedGlobal))
      return updatedGlobal
    })
  }

  // Global olarak erişilebilir hale getir - tüm kullanıcılara bildirim ekle
  useEffect(() => {
    (window as any).addNotification = (type: string, message: string) => {
      // Tüm kullanıcılara global bildirim ekle (ayarlar daha sonra kontrol edilecek)
      addNotification(type, message)
    }
  }, [])

  return (
    <div className="flex h-screen bg-white scrollbar-hide">
      {/* Left Sidebar */}
      <div className="w-56 bg-white border-r border-gray-200 shadow-lg scrollbar-hide">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-black mb-1">
              La Fanser
            </h1>
            <p className="text-base font-medium text-gray-600 uppercase">
              YÖNETİM PANELİ
            </p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 scrollbar-hide">
          <ul className="space-y-2">
            {menuItems.map((item, index) => {
              const Icon = item.icon
              const active = isActive(item.path)
              return (
                <li key={index}>
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center px-4 py-3 text-left rounded-2xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-md ${
                      active
                        ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 border border-blue-200 shadow-sm'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className={`h-5 w-5 mr-3 transition-colors duration-300 ${
                      active ? 'text-blue-600' : 'text-gray-600'
                    }`} />
                    <span className={`font-medium transition-colors duration-300 ${
                      active ? 'text-blue-800' : 'text-gray-700'
                    }`}>
                      {item.label}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col scrollbar-hide">
        {/* Top Bar */}
        <header className="h-16 bg-gradient-to-r from-[#EDEEF0] to-blue-50 flex items-center justify-between px-6 shadow-md border-b border-gray-100 relative">
          <div className="flex items-center">
            <h2 className="text-2xl font-bold text-gray-800">
              {(() => {
                const currentPath = location.pathname
                const currentMenuItem = menuItems.find(item => item.path === currentPath)
                return currentMenuItem ? currentMenuItem.label : 'Ana Sayfa'
              })()}
            </h2>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Notifications Button */}
            <div className="relative" ref={notificationsRef}>
              <button 
                onClick={handleNotificationClick}
                className="relative flex items-center text-gray-600 hover:text-gray-800 hover:bg-white/50 p-2.5 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg group"
              >
                <Bell className="h-5 w-5 group-hover:scale-110 transition-all duration-300" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg ring-2 ring-white">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div 
                  className="absolute top-16 right-0 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-blue-600 rounded-t-xl">
                    <h3 className="text-lg font-semibold text-white">Bildirimler</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto scrollbar-hide">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-b border-gray-100 ${
                            !notification.read ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${
                              notification.type === 'product' ? 'bg-green-500' : 'bg-blue-500'
                            }`}></div>
                            <div 
                              className="flex-1 cursor-pointer"
                              onClick={() => markNotificationAsRead(notification.id)}
                            >
                              <p className="text-sm text-gray-800">{notification.message}</p>
                              <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteNotification(notification.id)
                              }}
                              className="text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-colors duration-200"
                              title="Bildirimi sil"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-gray-500">
                        Bildirim bulunamadı
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Settings Button */}
            <div className="relative" ref={settingsRef}>
              <button 
                onClick={handleSettingsClick}
                className="flex items-center text-gray-600 hover:text-gray-800 hover:bg-white/50 p-2.5 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg group"
              >
                <Settings className="h-5 w-5 group-hover:rotate-90 transition-all duration-300" />
              </button>

              {/* Settings Dropdown */}
              {showSettings && (
                <div 
                  className="absolute top-16 right-0 w-72 bg-white rounded-xl shadow-2xl border border-gray-200 z-50"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-green-500 to-green-600 rounded-t-xl">
                    <h3 className="text-lg font-semibold text-white">Bildirim Ayarları</h3>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-800">Yeni Ürünler</p>
                        <p className="text-xs text-gray-500">Ürün eklendiğinde bildirim al</p>
                      </div>
                      <button
                        onClick={() => toggleNotificationSetting('products')}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          notificationSettings.products ? 'bg-blue-500' : 'bg-gray-300'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                          notificationSettings.products ? 'translate-x-6' : 'translate-x-0.5'
                        }`}></div>
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-800">Yeni Notlar</p>
                        <p className="text-xs text-gray-500">Not eklendiğinde bildirim al</p>
                      </div>
                      <button
                        onClick={() => toggleNotificationSetting('notes')}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          notificationSettings.notes ? 'bg-blue-500' : 'bg-gray-300'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                          notificationSettings.notes ? 'translate-x-6' : 'translate-x-0.5'
                        }`}></div>
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-800">Yeni Satışlar</p>
                        <p className="text-xs text-gray-500">Satış yapıldığında bildirim al</p>
                      </div>
                      <button
                        onClick={() => toggleNotificationSetting('sales')}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          notificationSettings.sales ? 'bg-blue-500' : 'bg-gray-300'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                          notificationSettings.sales ? 'translate-x-6' : 'translate-x-0.5'
                        }`}></div>
                      </button>
                    </div>
                    

                  </div>
                </div>
              )}
            </div>

                         {/* User Profile */}
             <div className="flex items-center space-x-3 p-2">
               <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                 {currentUser.name ? currentUser.name.charAt(0) : 'LF'}
               </div>
               <div className="hidden md:block">
                 <div className="text-sm font-medium text-gray-800">{currentUser.name || 'La Fanser'}</div>
                 <div className="text-xs text-gray-500">{currentUser.role || 'Admin'}</div>
               </div>
             </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center text-gray-800 bg-white hover:bg-gray-50 px-5 py-3 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl group border border-gray-200 hover:border-gray-300 hover:shadow-gray-200/50"
            >
              <LogOut className="h-5 w-5 mr-3 group-hover:rotate-12 group-hover:scale-110 transition-all duration-300" />
              <span className="text-sm font-semibold">Çıkış Yap</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 bg-[#EDEEF0] overflow-auto scrollbar-hide">
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout
