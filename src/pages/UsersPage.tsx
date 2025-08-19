 import Layout from '../components/Layout'
import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, User, Lock, Eye, EyeOff, Info } from 'lucide-react'

// Oturum süresi bileşeni
const SessionTimer = ({ sessionStart, isOnline }: { sessionStart: string; isOnline?: boolean }) => {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    // Kullanıcı çevrimdışıysa timer'ı durdur
    if (!isOnline) {
      setElapsed(0)
      return
    }

    const timer = setInterval(() => {
      const now = Date.now()
      const start = new Date(sessionStart).getTime()
      setElapsed(Math.floor((now - start) / 1000))
    }, 1000)

    return () => clearInterval(timer)
  }, [sessionStart, isOnline])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}s ${minutes}d ${secs}sn`
    } else if (minutes > 0) {
      return `${minutes}d ${secs}sn`
    } else {
      return `${secs}sn`
    }
  }

  // Oturum süresi çok uzunsa uyarı göster
  const isLongSession = elapsed > 3600 * 8 // 8 saat

  return (
    <span className={isLongSession ? 'text-red-600 font-bold' : ''}>
      {formatTime(elapsed)}
      {isLongSession && ' ⚠️'}
    </span>
  )
}

interface User {
  id: number
  name: string
  username: string
  password: string
  role: string
  lastLogin?: string | null
  isOnline?: boolean
  currentPage?: string | null
  sessionStart?: string | null
  ipAddress?: string
  passwordHistory?: string[]
  lastPasswordChange?: string
}

const UsersPage = () => {
  // localStorage'dan kullanıcıları al, yoksa varsayılan kullanıcıları kullan
  const defaultUsers: User[] = [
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
      lastPasswordChange: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() // 30 gün önce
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
       lastPasswordChange: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() // 15 gün önce
     }
  ]

  const [users, setUsers] = useState<User[]>(() => {
    const savedUsers = localStorage.getItem('users')
    if (savedUsers) {
      return JSON.parse(savedUsers)
    } else {
      // İlk kez çalıştırıldığında varsayılan kullanıcıları kaydet
      localStorage.setItem('users', JSON.stringify(defaultUsers))
      return defaultUsers
    }
  })

  // Gerçek zamanlı online durumu ve sayfa takibi güncelleme
  useEffect(() => {
    const updateOnlineStatus = () => {
      const currentUsername = localStorage.getItem('currentUsername')
      const currentUserId = localStorage.getItem('currentUserId')
      
      if (currentUsername && currentUserId) {
        setUsers(prevUsers => {
          const updatedUsers = prevUsers.map(user => {
            if (user.username === currentUsername) {
              return { 
                ...user, 
                isOnline: true, 
                currentPage: window.location.pathname,
                sessionStart: user.sessionStart || new Date().toISOString()
              }
            } else {
              // Diğer kullanıcılar için oturum süresini kontrol et
              if (user.isOnline && user.sessionStart) {
                const sessionDuration = Date.now() - new Date(user.sessionStart).getTime()
                const maxSessionDuration = 30 * 60 * 1000 // 30 dakika
                
                if (sessionDuration > maxSessionDuration) {
                  return { 
                    ...user, 
                    isOnline: false, 
                    currentPage: null,
                    sessionStart: null
                  }
                }
              }
              return { ...user, isOnline: false }
            }
          })
          localStorage.setItem('users', JSON.stringify(updatedUsers))
          return updatedUsers
        })
      }
    }

    // Sayfa yüklendiğinde ve her 10 saniyede bir güncelle
    updateOnlineStatus()
    const interval = setInterval(updateOnlineStatus, 10000)

    return () => clearInterval(interval)
  }, [])

  // Sayfa değişikliklerini dinle
  useEffect(() => {
    const handlePageChange = () => {
      const currentUsername = localStorage.getItem('currentUsername')
      if (currentUsername) {
        setUsers(prevUsers => {
          const updatedUsers = prevUsers.map(user => {
            if (user.username === currentUsername) {
              return { ...user, currentPage: window.location.pathname }
            }
            return user
          })
          localStorage.setItem('users', JSON.stringify(updatedUsers))
          return updatedUsers
        })
      }
    }

    // Sayfa yüklendiğinde ve popstate event'inde güncelle
    handlePageChange()
    window.addEventListener('popstate', handlePageChange)
    
    return () => window.removeEventListener('popstate', handlePageChange)
  }, [])

  // Sayfa kapatıldığında ve çıkış yapıldığında oturum süresini sıfırla
  useEffect(() => {
    const handleBeforeUnload = () => {
      const currentUsername = localStorage.getItem('currentUsername')
      if (currentUsername) {
        // Kullanıcıyı çevrimdışı yap ve oturum süresini sıfırla
        setUsers(prevUsers => {
          const updatedUsers = prevUsers.map(user => {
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
          return updatedUsers
        })
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const currentUsername = localStorage.getItem('currentUsername')
        if (currentUsername) {
          // Sayfa gizlendiğinde kullanıcıyı çevrimdışı yap
          setUsers(prevUsers => {
            const updatedUsers = prevUsers.map(user => {
              if (user.username === currentUsername) {
                return { 
                  ...user, 
                  isOnline: false, 
                  currentPage: null
                }
              }
              return user
            })
            localStorage.setItem('users', JSON.stringify(updatedUsers))
            return updatedUsers
          })
        }
      } else if (document.visibilityState === 'visible') {
        const currentUsername = localStorage.getItem('currentUsername')
        if (currentUsername) {
          // Sayfa tekrar görünür olduğunda kullanıcıyı çevrimiçi yap
          setUsers(prevUsers => {
            const updatedUsers = prevUsers.map(user => {
              if (user.username === currentUsername) {
                return { 
                  ...user, 
                  isOnline: true, 
                  currentPage: window.location.pathname,
                  sessionStart: user.sessionStart || new Date().toISOString()
                }
              }
              return user
            })
            localStorage.setItem('users', JSON.stringify(updatedUsers))
            return updatedUsers
          })
        }
      }
    }

    // Event listener'ları ekle
    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // Sayfa yüklendiğinde tüm kullanıcıların şifrelerini gizli yap
  useEffect(() => {
    const ensureAllPasswordsHidden = () => {
      setHiddenPasswords(prev => {
        const newState = { ...prev }
        let hasChanges = false
        
        users.forEach(user => {
          if (!(user.id in newState) || newState[user.id] === false) {
            newState[user.id] = true // Yeni kullanıcıların şifrelerini gizli yap
            hasChanges = true
          }
        })
        
        if (hasChanges) {
          localStorage.setItem('hiddenPasswords', JSON.stringify(newState))
        }
        
        return newState
      })
    }
    
    ensureAllPasswordsHidden()
  }, [users])

  // Sayfa ilk yüklendiğinde tüm şifreleri gizli yap
  useEffect(() => {
    const initializeHiddenPasswords = () => {
      const currentUsers = JSON.parse(localStorage.getItem('users') || '[]')
      const allHidden: { [key: number]: boolean } = {}
      
      currentUsers.forEach((user: User) => {
        allHidden[user.id] = true
      })
      
      setHiddenPasswords(allHidden)
      localStorage.setItem('hiddenPasswords', JSON.stringify(allHidden))
    }
    
    initializeHiddenPasswords()
  }, [])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [hiddenPasswords, setHiddenPasswords] = useState<{ [key: number]: boolean }>(() => {
    // localStorage'dan kayıtlı şifre gizleme durumlarını al
    const savedHiddenPasswords = localStorage.getItem('hiddenPasswords')
    if (savedHiddenPasswords) {
      const parsed = JSON.parse(savedHiddenPasswords)
      
      // Mevcut kullanıcılar için şifre gizleme durumunu kontrol et
      const currentUsers = JSON.parse(localStorage.getItem('users') || '[]')
      const updatedHidden = { ...parsed }
      
      // Yeni eklenen kullanıcılar için şifre gizli olsun
      currentUsers.forEach((user: User) => {
        if (!(user.id in updatedHidden)) {
          updatedHidden[user.id] = true
        }
      })
      
      // localStorage'ı güncelle
      localStorage.setItem('hiddenPasswords', JSON.stringify(updatedHidden))
      return updatedHidden
    } else {
      // İlk kez çalıştırıldığında tüm kullanıcıların şifrelerini gizli yap
      const currentUsers = JSON.parse(localStorage.getItem('users') || '[]')
      const defaultHidden: { [key: number]: boolean } = {}
      
      currentUsers.forEach((user: User) => {
        defaultHidden[user.id] = true
      })
      
      localStorage.setItem('hiddenPasswords', JSON.stringify(defaultHidden))
      return defaultHidden
    }
  })
     const [formData, setFormData] = useState({
   name: '',
   username: '',
   password: '',
   role: 'Personel'
 })

 // Kullanıcı yetkileri - gelecekte kullanılabilir
 // const userPermissions = {
 //   'Yönetici': ['dashboard', 'products', 'sales', 'notes', 'accounting', 'profit', 'users'],
 //   'Personel': ['dashboard', 'products', 'sales', 'notes', 'profit']
 // }
  const [showPassword, setShowPassword] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddUser = () => {
    if (formData.name && formData.username && formData.password) {
      const newUser: User = {
        id: users.length + 1,
        ...formData,
        lastLogin: null, // Yeni kullanıcı henüz giriş yapmamış
        isOnline: false,
        currentPage: null,
        sessionStart: null,
        ipAddress: '192.168.1.100', // Varsayılan IP
        passwordHistory: [formData.password],
        lastPasswordChange: new Date().toISOString()
      }
      const updatedUsers = [...users, newUser]
      setUsers(updatedUsers)
      
      // localStorage'ı güncelle
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      
      // Yeni kullanıcının şifresi gizli olsun
      setHiddenPasswords(prev => {
        const newState = {
          ...prev,
          [newUser.id]: true
        }
        // localStorage'da güncelle
        localStorage.setItem('hiddenPasswords', JSON.stringify(newState))
        return newState
      })
      
             // Başarı mesajı göster
       // alert('Kullanıcı başarıyla eklendi!')
      
             setFormData({ name: '', username: '', password: '', role: 'Personel' })
       setShowAddForm(false)
       setShowPassword(false)
    }
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setFormData({ name: user.name, username: user.username, password: user.password, role: user.role })
    setShowAddForm(true)
  }

  const handleUpdateUser = () => {
    if (editingUser && formData.name && formData.username && formData.password) {
      const updatedUsers = users.map(user => 
        user.id === editingUser.id 
          ? { 
              ...user, 
              ...formData,
              // Şifre değiştiyse geçmişe ekle
              passwordHistory: formData.password !== editingUser.password 
                ? [...(user.passwordHistory || []), formData.password].slice(-5) // Son 5 şifreyi tut
                : user.passwordHistory,
              lastPasswordChange: formData.password !== editingUser.password 
                ? new Date().toISOString() 
                : user.lastPasswordChange,
              // Şifre değiştiyse oturum süresini sıfırla
              sessionStart: formData.password !== editingUser.password 
                ? new Date().toISOString() 
                : user.sessionStart
            }
          : user
      )
      setUsers(updatedUsers)
      
      // localStorage'ı güncelle
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      
             // Başarı mesajı göster
       // alert('Kullanıcı başarıyla güncellendi!')
      
             setFormData({ name: '', username: '', password: '', role: 'Personel' })
       setEditingUser(null)
       setShowAddForm(false)
       setShowPassword(false)
    }
  }

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = () => {
    if (userToDelete) {
      const updatedUsers = users.filter(user => user.id !== userToDelete.id)
      setUsers(updatedUsers)
      
      // localStorage'ı güncelle
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      
      // Silinen kullanıcının şifre gizleme durumunu temizle
      setHiddenPasswords(prev => {
        const newState = { ...prev }
        delete newState[userToDelete.id]
        localStorage.setItem('hiddenPasswords', JSON.stringify(newState))
        return newState
      })
      
      // Modal'ı kapat
      setShowDeleteConfirm(false)
      setUserToDelete(null)
    }
  }

  const cancelDelete = () => {
    setShowDeleteConfirm(false)
    setUserToDelete(null)
  }

  const getRoleColor = () => {
    return 'text-blue-600 font-semibold'
  }

  // Gelecekte kullanılabilir
  // const getRoleIcon = (role: string) => {
  //   return role === 'Yönetici' ? <Crown className="h-4 w-4" /> : <Users className="h-4 w-4" />
  // }

  const togglePasswordVisibility = (userId: number) => {
    setHiddenPasswords(prev => {
      const newState = {
        ...prev,
        [userId]: !prev[userId]
      }
      // localStorage'da güncelle
      localStorage.setItem('hiddenPasswords', JSON.stringify(newState))
      return newState
    })
  }

  const handleShowInfo = (user: User) => {
    setSelectedUser(user)
    setShowInfoModal(true)
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            
          </div>
          
                     <button
                           onClick={() => {
                setShowAddForm(true)
                setEditingUser(null)
                setFormData({ name: '', username: '', password: '', role: 'Personel' })
              }}
                           className="flex items-center text-white bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl group border border-blue-600 hover:border-blue-700 hover:shadow-blue-200/50"
           >
             <Plus className="h-5 w-5 mr-3 group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" />
             <span className="text-sm font-semibold">Kullanıcı Ekle</span>
           </button>
        </div>

        {/* Add/Edit User Form - Minimal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">
                                         {editingUser ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı Ekle'}
                  </h3>
                                     <button
                     onClick={() => {
                       setShowAddForm(false)
                       setEditingUser(null)
                       setFormData({ name: '', username: '', password: '', role: 'Personel' })
                       setShowPassword(false)
                     }}
                     className="text-gray-400 hover:text-gray-600 transition-colors"
                   >
                    <span className="text-xl">×</span>
                  </button>
                </div>
              </div>

              {/* Form Content */}
              <div className="p-6 space-y-4">
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                         Adı Soyadı
                  </label>
                                     <input
                     type="text"
                     name="name"
                     value={formData.name}
                     onChange={handleInputChange}
                     autoComplete="off"
                     autoCorrect="off"
                     spellCheck="false"
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                          placeholder="Adı Soyadı Girin"
                   />
                </div>

                {/* Username Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kullanıcı Adı
                  </label>
                                     <input
                     type="text"
                     name="username"
                     value={formData.username}
                     onChange={handleInputChange}
                     autoComplete="off"
                     autoCorrect="off"
                     spellCheck="false"
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                          placeholder="Kullanıcı Adı Girin"
                   />
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Şifre
                  </label>
                  <div className="relative">
                                         <input
                       type={showPassword ? "text" : "password"}
                       name="password"
                       value={formData.password}
                       onChange={handleInputChange}
                       autoComplete="new-password"
                       autoCorrect="off"
                       spellCheck="false"
                       className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                              placeholder="Şifre Girin"
                     />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Role Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yetki Seviyesi
                  </label>
                                                                           <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      autoComplete="off"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                    >
                     <option value="Personel">Personel</option>
                     <option value="Yönetici">Yönetici</option>
                   </select>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4">
                                     <button
                     onClick={() => {
                       setShowAddForm(false)
                       setEditingUser(null)
                       setFormData({ name: '', username: '', password: '', role: 'Personel' })
                       setShowPassword(false)
                     }}
                     className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                   >
                    İptal
                  </button>
                  <button
                    onClick={editingUser ? handleUpdateUser : handleAddUser}
                    className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    {editingUser ? 'Güncelle' : 'Ekle'}
                  </button>
                </div>
              </div>
            </div>
          </div>
                 )}

                   {/* Delete Confirmation Modal */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      Kullanıcı Silme Onayı
                    </h3>
                    <button
                      onClick={cancelDelete}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <span className="text-xl">×</span>
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                      <Trash2 className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">
                        <span className="font-semibold text-gray-900">{userToDelete?.name}</span> kullanıcısını silmek istediğinizden emin misiniz?
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Bu işlem geri alınamaz.
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={cancelDelete}
                      className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={confirmDelete}
                      className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info Modal */}
          {showInfoModal && selectedUser && (
            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {selectedUser.name} - Detay Bilgileri
                        </h3>
                        <p className="text-sm text-gray-500">{selectedUser.role}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowInfoModal(false)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <span className="text-xl">×</span>
                    </button>
                  </div>
                </div>

                                 {/* Content */}
                 <div className="p-6 space-y-4">
                                      {/* Son Aktivite */}
                   <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-xl">
                     <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                       <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                       </svg>
                     </div>
                     <div className="flex-1">
                       <p className="text-sm text-gray-500 font-medium">Son Aktivite</p>
                       <p className="text-base text-gray-900 font-semibold">
                         {selectedUser.currentPage ? (
                           <span className="text-blue-600">
                             {selectedUser.currentPage === '/dashboard' && 'Ana Sayfa'}
                             {selectedUser.currentPage === '/products' && 'Ürünler'}
                             {selectedUser.currentPage === '/sales' && 'Satışlar'}
                             {selectedUser.currentPage === '/notes' && 'Notlar'}
                             {selectedUser.currentPage === '/accounting' && 'Muhasebe'}
                             {selectedUser.currentPage === '/profit' && 'Kâr Analizi'}
                             {selectedUser.currentPage === '/users' && 'Kullanıcılar'}
                             {selectedUser.currentPage === '/employee' && 'Çalışan Dashboard'}
                             {!['/dashboard', '/products', '/sales', '/notes', '/accounting', '/profit', '/users', '/employee'].includes(selectedUser.currentPage) && selectedUser.currentPage}
                           </span>
                         ) : (
                           <span className="text-gray-400">Aktivite yok</span>
                         )}
                       </p>
                     </div>
                   </div>

                                     {/* Oturum Süresi */}
                   <div className="flex items-center space-x-3 p-4 bg-orange-50 rounded-xl">
                     <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                       <svg className="h-5 w-5 text-orange-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                       </svg>
                     </div>
                     <div className="flex-1">
                       <p className="text-sm text-gray-500 font-medium">Oturum Süresi</p>
                                               <p className="text-base text-gray-900 font-semibold">
                          {selectedUser.sessionStart ? (
                            <span className="text-orange-600">
                              <SessionTimer sessionStart={selectedUser.sessionStart} isOnline={selectedUser.isOnline} />
                            </span>
                          ) : (
                            <span className="text-gray-400">Oturum yok</span>
                          )}
                        </p>
                     </div>
                   </div>

                                     {/* IP Adresi */}
                   <div className="flex items-center space-x-3 p-4 bg-indigo-50 rounded-xl">
                     <div className="h-10 w-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                       <svg className="h-5 w-5 text-indigo-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
                       </svg>
                     </div>
                     <div className="flex-1">
                       <p className="text-sm text-gray-500 font-medium">IP Adresi</p>
                       <p className="text-base font-mono text-gray-900 font-semibold">
                         {selectedUser.username === localStorage.getItem('currentUsername') ? (
                           <span className="text-indigo-600">Gerçek zamanlı: {selectedUser.ipAddress}</span>
                         ) : (
                           selectedUser.ipAddress || 'Bilinmiyor'
                         )}
                       </p>
                     </div>
                   </div>

                                     {/* Şifre Değişiklik Geçmişi */}
                   <div className="flex items-center space-x-3 p-4 bg-pink-50 rounded-xl">
                     <div className="h-10 w-10 bg-pink-100 rounded-lg flex items-center justify-center">
                       <svg className="h-5 w-5 text-pink-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                       </svg>
                     </div>
                     <div className="flex-1">
                       <p className="text-sm text-gray-500 font-medium">Şifre Değişikliği</p>
                       <p className="text-base text-gray-900 font-semibold">
                         {selectedUser.lastPasswordChange ? (
                           <span className="text-pink-600">
                             {new Date(selectedUser.lastPasswordChange).toLocaleDateString('tr-TR')} 
                             ({Math.floor((Date.now() - new Date(selectedUser.lastPasswordChange).getTime()) / (1000 * 60 * 60 * 24))} gün önce)
                           </span>
                         ) : (
                           <span className="text-gray-400">Bilinmiyor</span>
                         )}
                       </p>
                     </div>
                   </div>

                  {/* Şifre Geçmişi */}
                  {selectedUser.passwordHistory && selectedUser.passwordHistory.length > 1 && (
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Şifre Geçmişi</h4>
                      <div className="space-y-2">
                        {selectedUser.passwordHistory.slice(-3).reverse().map((password, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                            <span className="text-sm font-mono text-gray-600">
                              {index === 0 ? 'Mevcut' : `${index === 1 ? 'Önceki' : 'Eski'}`}: {password}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                  <div className="flex justify-end">
                    <button
                      onClick={() => setShowInfoModal(false)}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                    >
                      Kapat
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

         {/* Users Cards */}
        <div className="space-y-4">

          <div className="grid grid-cols-3 gap-6">
            {users.map((user) => (
              <div key={user.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] group">
                                 {/* User Header */}
                 <div className="flex items-center space-x-4 mb-4">
                   <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                     <User className="h-6 w-6 text-white" />
                   </div>
                                       <div className="flex-1 relative">
                      <button
                        onClick={() => handleShowInfo(user)}
                        className="absolute -top-1 -right-1 p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Detay Bilgileri"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                      <h4 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                        {user.name}
                      </h4>
                      <div className="mt-1">
                        <span className={`text-sm ${getRoleColor()} font-medium`}>
                          {user.role}
                        </span>
                      </div>
                    </div>
                 </div>

                {/* User Details */}
                <div className="space-y-3 mb-6">
                  {/* Kullanıcı Adı */}
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                    <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium">Kullanıcı Adı</p>
                      <p className="text-sm font-mono text-gray-900 font-semibold">{user.username}</p>
                    </div>
                  </div>

                  {/* Şifre */}
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                    <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <Lock className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 font-medium">Şifre</p>
                      <p className="text-sm font-mono text-gray-900 font-semibold">
                        {hiddenPasswords[user.id] ? '••••••••' : user.password}
                      </p>
                    </div>
                    <button
                      onClick={() => togglePasswordVisibility(user.id)}
                      className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200"
                      title={hiddenPasswords[user.id] ? 'Şifreyi Göster' : 'Şifreyi Gizle'}
                    >
                      {hiddenPasswords[user.id] ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                                     {/* Durum */}
                   <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                     <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center">
                       <div className={`w-3 h-3 rounded-full ${user.isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
                     </div>
                     <div className="flex-1">
                       <p className="text-xs text-gray-500 font-medium">Durum</p>
                       <p className="text-sm font-semibold">
                         <span className={user.isOnline ? 'text-green-600' : 'text-red-600'}>
                           {user.isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
                         </span>
                       </p>
                     </div>
                   </div>

                                       {/* Son Giriş Bilgisi */}
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                      <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <svg className="h-4 w-4 text-purple-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 font-medium">Son Giriş</p>
                        <p className="text-sm text-gray-900 font-semibold">
                          {user.lastLogin ? (
                            new Date(user.lastLogin).toLocaleString('tr-TR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          ) : (
                            <span className="text-gray-400">Henüz giriş yapılmamış</span>
                          )}
                        </p>
                      </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => handleEditUser(user)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2.5 rounded-xl transition-all duration-300 transform hover:scale-105 group/btn"
                  >
                    <Edit className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
                    <span className="text-sm font-medium">Düzenle</span>
                  </button>
                                     <button
                     onClick={() => handleDeleteUser(user)}
                     className="flex-1 flex items-center justify-center space-x-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2.5 rounded-xl transition-all duration-300 transform hover:scale-105 group/btn"
                   >
                     <Trash2 className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
                     <span className="text-sm font-medium">Sil</span>
                   </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default UsersPage
