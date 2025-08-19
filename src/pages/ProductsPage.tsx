import Layout from '../components/Layout'
import { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, Filter, Package, ArrowUpDown, Clock, Calendar, Type, Hash, DollarSign, FolderOpen, Target, ZoomIn, Download, RotateCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Product {
  id: string
  name: string
  code: string
  category: string
  status: 'satışta' | 'satışa-hazır' | 'satışta-değil'
  images?: string[]
  color?: string
  sizes?: string[]
  supplier1?: string
  supplier2?: string
  supplierCode1?: string
  supplierCode2?: string
  purchasePrice?: number
  volumePrice?: string
  vatRate?: number
  trendyolPrice?: number
  hepsiburadaPrice?: number
  amazonPrice?: number
  dolapPrice?: number
  instagramPrice?: number
  description?: string
  createdAt: string
  updatedAt: string
}

const ProductsPage = () => {
  // State'ler
  const [products, setProducts] = useState<Product[]>(() => {
    const savedProducts = localStorage.getItem('products')
    if (savedProducts) {
      try {
        const parsed = JSON.parse(savedProducts)
        // Veri bütünlüğünü kontrol et ve düzelt
        return parsed.map((product: any) => ({
          ...product,
          sizes: Array.isArray(product.sizes) ? product.sizes : [],
          images: Array.isArray(product.images) ? product.images : [],
          purchasePrice: typeof product.purchasePrice === 'number' ? product.purchasePrice : 0,
          vatRate: typeof product.vatRate === 'number' ? product.vatRate : 18,
          trendyolPrice: typeof product.trendyolPrice === 'number' ? product.trendyolPrice : 0,
          hepsiburadaPrice: typeof product.hepsiburadaPrice === 'number' ? product.hepsiburadaPrice : 0,
          amazonPrice: typeof product.amazonPrice === 'number' ? product.amazonPrice : 0,
          dolapPrice: typeof product.dolapPrice === 'number' ? product.dolapPrice : 0,
          instagramPrice: typeof product.instagramPrice === 'number' ? product.instagramPrice : 0
        }))
      } catch (error) {
        console.error('Error parsing saved products:', error)
        // Hata durumunda varsayılan ürünleri döndür
      }
    }
    // Varsayılan ürünler
    return [
      {
        id: '1',
        name: 'Kadın Topuklu Ayakkabı',
        code: 'LF00001',
        category: 'Ayakkabı',
        status: 'satışta',
        color: 'Siyah',
        sizes: ['36', '37', '38', '39'],
        supplier1: 'ABC Tedarikçi',
        supplierCode1: 'ABC001',
        purchasePrice: 150,
        volumePrice: '1-5 Desi',
        vatRate: 18,
        trendyolPrice: 299,
        hepsiburadaPrice: 289,
        amazonPrice: 319,
        dolapPrice: 279,
        instagramPrice: 269,
        createdAt: '2025-01-15',
        updatedAt: '2025-01-20'
      },
      {
        id: '2',
        name: 'Uzun Elbise',
        code: 'LF00002',
        category: 'Elbise',
        status: 'satışa-hazır',
        color: 'Mavi',
        sizes: ['S', 'M', 'L', 'XL'],
        supplier1: 'XYZ Moda',
        supplierCode1: 'XYZ002',
        purchasePrice: 200,
        volumePrice: '2-8 Desi',
        vatRate: 18,
        trendyolPrice: 399,
        hepsiburadaPrice: 389,
        amazonPrice: 419,
        dolapPrice: 379,
        instagramPrice: 369,
        createdAt: '2025-01-10',
        updatedAt: '2025-01-18'
      },
      {
        id: '3',
        name: 'Düğmeli Etek',
        code: 'LF00003',
        category: 'Etek',
        status: 'satışta-değil',
        color: 'Kırmızı',
        sizes: ['36', '38', '40', '42'],
        supplier1: 'DEF Tekstil',
        supplierCode1: 'DEF003',
        purchasePrice: 120,
        volumePrice: '1-3 Desi',
        vatRate: 18,
        trendyolPrice: 249,
        hepsiburadaPrice: 239,
        amazonPrice: 259,
        dolapPrice: 229,
        instagramPrice: 219,
        createdAt: '2025-01-05',
        updatedAt: '2025-01-12'
      }
    ]
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedSupplier, setSelectedSupplier] = useState('all')
  const [sortBy, setSortBy] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [showSortDropdown, setShowSortDropdown] = useState(false)
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false)
  const [showStatusDropdown, setShowStatusDropdown] = useState(false)
  const [showSupplierDropdown, setShowSupplierDropdown] = useState(false)
  const [showLightbox, setShowLightbox] = useState(false)
  const [lightboxImage, setLightboxImage] = useState<string>('')
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxImages, setLightboxImages] = useState<string[]>([])

  // Ürünler değiştiğinde localStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products))
  }, [products])

  // Klavye kısayolları
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showLightbox) return
      
      switch (e.key) {
        case 'Escape':
          setShowLightbox(false)
          break
        case 'ArrowLeft':
          navigateLightbox('prev')
          break
        case 'ArrowRight':
          navigateLightbox('next')
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showLightbox, lightboxImages.length, lightboxIndex])

  // Filtrelenmiş ve sıralanmış ürünler
  const filteredAndSortedProducts = products
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
      const matchesStatus = selectedStatus === 'all' || product.status === selectedStatus
      const matchesSupplier = selectedSupplier === 'all' || product.supplier1 === selectedSupplier
      
      return matchesSearch && matchesCategory && matchesStatus && matchesSupplier
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'name-asc':
          return a.name.localeCompare(b.name, 'tr')
        case 'name-desc':
          return b.name.localeCompare(a.name, 'tr')
        case 'code-asc':
          return a.code.localeCompare(b.code, 'tr')
        case 'code-desc':
          return b.code.localeCompare(a.code, 'tr')
        case 'price-high':
          return (b.trendyolPrice || 0) - (a.trendyolPrice || 0)
        case 'price-low':
          return (a.trendyolPrice || 0) - (b.trendyolPrice || 0)
        case '':
        default:
          return 0
      }
    })

     // Kategori listesi
   const categories = ['Ayakkabı', 'Takım', 'Elbise', 'Bluz', 'Crop', 'T-Shirt', 'Gömlek', 'Atlet', 'BodySuit', 'Paraeo', 'Swearshirt', 'Pantolon', 'Etek', 'Eşofman', 'Şort', 'Mont', 'Ceket', 'Kürk', 'Hırka', 'Yelek', 'Panço', 'Tulum']

   // Tedarikçi listesi
   const suppliers = ['Trendella', 'Reyon', 'Lustrin', 'Black', 'BigDart', 'Moda Yakamoz']

               // Sıralama seçenekleri
     const sortOptions = [
       { value: '', label: 'Sırala', icon: <ArrowUpDown className="w-4 h-4" /> },
       { value: 'newest', label: 'En Yeni', icon: <Clock className="w-4 h-4" /> },
       { value: 'oldest', label: 'En Eski', icon: <Clock className="w-4 h-4" /> },
       { value: 'name-asc', label: 'İsim A-Z', icon: <Type className="w-4 h-4" /> },
       { value: 'name-desc', label: 'İsim Z-A', icon: <Type className="w-4 h-4" /> },
       { value: 'code-asc', label: 'Kod Azdan Çoğa', icon: <Hash className="w-4 h-4" /> },
       { value: 'code-desc', label: 'Kod Çoktan Aza', icon: <Hash className="w-4 h-4" /> },
       { value: 'price-high', label: 'Fiyat Yüksekten Düşüğe', icon: <DollarSign className="w-4 h-4" /> },
       { value: 'price-low', label: 'Fiyat Düşükten Yükseğe', icon: <DollarSign className="w-4 h-4" /> }
     ]

     // Durum renkleri
   const getStatusColor = (status: string) => {
     switch (status) {
       case 'satışta':
         return 'bg-green-100 text-green-800 border-2 border-green-300 shadow-sm'
       case 'satışa-hazır':
         return 'bg-amber-100 text-amber-800 border-2 border-amber-300 shadow-sm'
       case 'satışta-değil':
         return 'bg-red-100 text-red-800 border-2 border-red-300 shadow-sm'
       default:
         return 'bg-gray-100 text-gray-800 border-2 border-gray-300 shadow-sm'
     }
   }

   // Durum nokta renkleri
   const getStatusDotColor = (status: string) => {
     switch (status) {
       case 'satışta':
         return 'bg-green-600'
       case 'satışa-hazır':
         return 'bg-amber-600'
       case 'satışta-değil':
         return 'bg-red-600'
       default:
         return 'bg-gray-600'
     }
   }

  // Durum metni
  const getStatusText = (status: string) => {
    switch (status) {
      case 'satışta':
        return 'Satışta'
      case 'satışa-hazır':
        return 'Satışa Hazır'
      case 'satışta-değil':
        return 'Satışta Değil'
      default:
        return status
    }
  }

  // Görsel optimizasyon fonksiyonları
  const optimizeImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!
      const img = new Image()
      
      img.onload = () => {
        // Maksimum boyutları belirle
        const maxWidth = 1200
        const maxHeight = 1200
        
        let { width, height } = img
        
        // Boyutları orantılı olarak küçült
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height
            height = maxHeight
          }
        }
        
        canvas.width = width
        canvas.height = height
        
        // Görseli çiz ve kaliteyi ayarla
        ctx.drawImage(img, 0, 0, width, height)
        
        // JPEG formatında sıkıştır (0.8 kalite) - base64 olarak döndür
        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.8)
        resolve(optimizedDataUrl)
      }
      
      img.src = URL.createObjectURL(file)
    })
  }

  // Görsel boyutlandırma ve sıkıştırma - base64 formatında sakla
  const processImage = async (file: File): Promise<string> => {
    // Dosya boyutu kontrolü (5MB'dan büyükse optimize et)
    if (file.size > 5 * 1024 * 1024) {
      return await optimizeImage(file)
    }
    
    // Küçük dosyalar için base64 formatında döndür
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        resolve(result)
      }
      reader.readAsDataURL(file)
    })
  }

  // Lightbox galeri açma
  const openLightbox = (images: string[], startIndex: number = 0) => {
    setLightboxImages(images)
    setLightboxIndex(startIndex)
    setLightboxImage(images[startIndex])
    setShowLightbox(true)
  }

  // ProductForm içindeki lightbox için ayrı fonksiyon
  const openFormLightbox = (images: string[], startIndex: number = 0) => {
    setLightboxImages(images)
    setLightboxIndex(startIndex)
    setLightboxImage(images[startIndex])
    setShowLightbox(true)
  }

  // Form modal'ı kapatıldığında lightbox'ı da kapat
  const closeFormModal = () => {
    setShowAddForm(false)
    setEditingProduct(null)
    if (showLightbox) {
      setShowLightbox(false)
    }
  }

  // Lightbox navigasyon
  const navigateLightbox = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      const newIndex = lightboxIndex > 0 ? lightboxIndex - 1 : lightboxImages.length - 1
      setLightboxIndex(newIndex)
      setLightboxImage(lightboxImages[newIndex])
    } else {
      const newIndex = lightboxIndex < lightboxImages.length - 1 ? lightboxIndex + 1 : 0
      setLightboxIndex(newIndex)
      setLightboxImage(lightboxImages[newIndex])
    }
  }

  // Ürün silme
  const handleDeleteProduct = (product: Product) => {
    setProducts(prev => {
      const updatedProducts = prev.filter(p => p.id !== product.id)
      // Silme sonrası localStorage'a kaydet
      localStorage.setItem('products', JSON.stringify(updatedProducts))
      return updatedProducts
    })
    setDeletingProduct(null)
    
    // Ürün silindiğinde bildirim gönder
    if ((window as any).addNotification) {
      (window as any).addNotification('products', `Ürün silindi: "${product.name}"`)
    }
  }

  // Ürün ekleme/düzenleme formu
  const ProductForm = ({ product, onSave, onCancel }: { 
    product?: Product, 
    onSave: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void, 
    onCancel: () => void 
  }) => {
    // Form içinde ayrı lightbox state'i
    const [formLightboxOpen, setFormLightboxOpen] = useState(false)
    const [formLightboxImage, setFormLightboxImage] = useState('')
    const [formLightboxIndex, setFormLightboxIndex] = useState(0)
    const [formLightboxImages, setFormLightboxImages] = useState<string[]>([])

    // Form içinde lightbox açma
    const openFormLightbox = (images: string[], startIndex: number = 0) => {
      setFormLightboxImages(images)
      setFormLightboxIndex(startIndex)
      setFormLightboxImage(images[startIndex])
      setFormLightboxOpen(true)
    }

    // Form içinde lightbox navigasyon
    const navigateFormLightbox = (direction: 'prev' | 'next') => {
      if (direction === 'prev') {
        const newIndex = formLightboxIndex > 0 ? formLightboxIndex - 1 : formLightboxImages.length - 1
        setFormLightboxIndex(newIndex)
        setFormLightboxImage(formLightboxImages[newIndex])
      } else {
        const newIndex = formLightboxIndex < formLightboxImages.length - 1 ? formLightboxIndex + 1 : 0
        setFormLightboxIndex(newIndex)
        setFormLightboxImage(formLightboxImages[newIndex])
      }
    }

    // Otomatik ürün kodu üretimi
    const generateProductCode = () => {
      const existingCodes = products.map(p => p.code)
      let counter = 1
      let newCode = `LF${counter.toString().padStart(5, '0')}`
      
      while (existingCodes.includes(newCode)) {
        counter++
        newCode = `LF${counter.toString().padStart(5, '0')}`
      }
      return newCode
    }

    const [formData, setFormData] = useState({
      name: product?.name || '',
      code: product?.code || generateProductCode(),
      category: product?.category || '',
      status: product?.status || 'satışa-hazır' as const,
      color: product?.color || '',
      sizes: product?.sizes || [],
      supplier1: product?.supplier1 || '',
      supplier2: product?.supplier2 || '',
      supplierCode1: product?.supplierCode1 || '',
      supplierCode2: product?.supplierCode2 || '',
      purchasePrice: product?.purchasePrice || 0,
      volumePrice: product?.volumePrice || '',
      vatRate: product?.vatRate || undefined,
      trendyolPrice: product?.trendyolPrice || 0,
      hepsiburadaPrice: product?.hepsiburadaPrice || 0,
      amazonPrice: product?.amazonPrice || 0,
      dolapPrice: product?.dolapPrice || 0,
      instagramPrice: product?.instagramPrice || 0,
      description: product?.description || '',
      images: product?.images || [],
      currentImageIndex: 0,
      showSizeDropdown: false,
      showStatusDropdown: false,
      showCategoryDropdown: false,
      showVatDropdown: false,
      showSupplier1Dropdown: false,
      showSupplier2Dropdown: false
    })

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      onSave(formData)
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto scrollbar-hide"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {product ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {product ? 'Mevcut ürün bilgilerini güncelleyin' : 'Yeni ürün bilgilerini girin'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (showLightbox) {
                    setShowLightbox(false)
                  } else {
                    onCancel()
                  }
                }}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6">
            {/* Ürün Görselleri Alanı */}
            <div className="mb-8">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600 text-sm font-bold">1</span>
                  </div>
                  Ürün Görselleri
                </h3>
                
                {/* Görsel Yükleme Alanı */}
                <div className="relative flex justify-center">
                  {/* Ana Görsel Alanı */}
                  <div className="w-64 h-80 border-2 border-dashed border-blue-200 rounded-2xl hover:border-blue-300 transition-all duration-300 cursor-pointer bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 relative overflow-hidden">
                    {formData.images && formData.images.length > 0 ? (
                      <div className="relative w-full h-full flex items-center justify-center bg-white rounded-xl m-0 shadow-inner">
                        <img
                          src={formData.images[formData.currentImageIndex]}
                          alt="Ürün görseli"
                          className="w-full h-full object-cover object-top rounded-lg mx-auto cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => openFormLightbox(formData.images || [], formData.currentImageIndex || 0)}
                        />
                        {/* Görsel sayısı badge */}
                        {formData.images.length > 1 && (
                          <div className="absolute top-3 right-3 bg-black bg-opacity-80 text-white text-xs px-3 py-1.5 rounded-full font-medium shadow-lg">
                            {formData.currentImageIndex + 1}/{formData.images.length}
                          </div>
                        )}
                        {/* Lightbox Açma Butonu */}
                        <button
                          type="button"
                          onClick={() => openFormLightbox(formData.images || [], formData.currentImageIndex || 0)}
                          className="absolute top-3 left-3 w-8 h-8 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                          title="Galeriyi Aç"
                        >
                          <ZoomIn className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6">
                        <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mb-4">
                          <Package className="w-10 h-10 text-blue-600" />
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 text-center">Görsel Ekle</h4>
                        <p className="text-sm text-gray-600 mb-4 text-center">PNG, JPG, WEBP</p>
                        <button
                          type="button"
                          onClick={() => document.getElementById('imageInput')?.click()}
                          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-xl transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                        >
                          Görsel Seç
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Kontrol Butonları - Görsel Alanının Dışında */}
                  {formData.images && formData.images.length > 0 && (
                    <>
                      {/* Üst Kontrol Butonları */}
                      <div className="absolute -top-2 -right-2 flex space-x-2">
                        {/* Silme Butonu */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            const newImages = formData.images?.filter((_, index) => index !== formData.currentImageIndex) || []
                            setFormData(prev => ({
                              ...prev,
                              images: newImages,
                              currentImageIndex: newImages.length > 0 ? Math.min(formData.currentImageIndex, newImages.length - 1) : 0
                            }))
                          }}
                          className="w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 transform"
                          title="Görseli Sil"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>

                        {/* Görsel Ekleme Butonu */}
                        <button
                          type="button"
                          onClick={() => document.getElementById('imageInput')?.click()}
                          className="w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 transform"
                          title="Görsel Ekle"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                        </button>
                      </div>

                      {/* Alt Navigasyon Butonları - Sadece birden fazla görsel varsa */}
                      {formData.images.length > 1 && (
                        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-2">
                          {/* Sol Ok - Önceki Görsel */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setFormData(prev => ({
                                ...prev,
                                currentImageIndex: Math.max(0, (prev.currentImageIndex || 0) - 1)
                              }))
                            }}
                            className="w-10 h-10 bg-gray-800 hover:bg-gray-900 text-white rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 transform"
                            title="Önceki Görsel"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                          </button>

                          {/* Sağ Ok - Sonraki Görsel */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setFormData(prev => ({
                                ...prev,
                                currentImageIndex: Math.min((prev.images?.length || 1) - 1, (prev.currentImageIndex || 0) + 1)
                              }))
                            }}
                            className="w-10 h-10 bg-gray-800 hover:bg-gray-900 text-white rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 transform"
                            title="Sonraki Görsel"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {/* Gizli Dosya Input */}
                  <input
                    id="imageInput"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || [])
                      const newImages = await Promise.all(files.map(file => processImage(file)))
                      setFormData(prev => ({
                        ...prev,
                        images: [...(prev.images || []), ...newImages],
                        currentImageIndex: (prev.images?.length || 0) + newImages.length - 1
                      }))
                    }}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* Form Bölümleri */}
            <div className="space-y-8">
              {/* Genel Bilgiler */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600 text-sm font-bold">2</span>
                  </div>
                  Genel Bilgiler
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Adı *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white"
                      placeholder=""
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Kodu *</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white font-mono"
                        placeholder=""
                        required
                      />
                      {!product && (
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, code: generateProductCode() }))}
                          className="px-3 py-3 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-xl transition-all duration-200 flex items-center justify-center"
                          title="Yeni kod üret"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Durum</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showStatusDropdown: !prev.showStatusDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showStatusDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.status ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.status ? getStatusText(formData.status) : 'Durum seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showStatusDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showStatusDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {['satışa-hazır', 'satışta', 'satışta-değil'].map(status => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, status: status as any, showStatusDropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.status === status
                                    ? 'bg-blue-100 border-blue-300 text-blue-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {getStatusText(status)}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ürün Özellikleri */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-emerald-600 text-sm font-bold">3</span>
                  </div>
                  Ürün Özellikleri
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Kategori *</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showCategoryDropdown: !prev.showCategoryDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showCategoryDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.category ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.category || 'Kategori Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showCategoryDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showCategoryDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {categories.map(cat => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, category: cat, showCategoryDropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.category === cat
                                    ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Renk</label>
                    <input
                      type="text"
                      value={formData.color}
                      onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all duration-200 bg-white"
                      placeholder=""
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Bedenler</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showSizeDropdown: !prev.showSizeDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showSizeDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={Array.isArray(formData.sizes) && formData.sizes.length > 0 ? 'text-gray-900' : 'text-gray-500'}>
                          {Array.isArray(formData.sizes) && formData.sizes.length > 0 ? formData.sizes.join(', ') : 'Beden Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showSizeDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showSizeDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {['36', '37', '38', '39', '40', '41', '42', '43', 'XS', 'S', 'M', 'L', 'XL'].map(size => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({
                                    ...prev,
                                    sizes: Array.isArray(prev.sizes) && prev.sizes.includes(size)
                                      ? prev.sizes.filter(s => s !== size)
                                      : [...(Array.isArray(prev.sizes) ? prev.sizes : []), size]
                                  }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  Array.isArray(formData.sizes) && formData.sizes.includes(size)
                                    ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tedarikçi Bilgileri */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-amber-600 text-sm font-bold">4</span>
                  </div>
                  Tedarikçi Bilgileri
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi 1</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showSupplier1Dropdown: !prev.showSupplier1Dropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showSupplier1Dropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.supplier1 ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.supplier1 || 'Tedarikçi Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showSupplier1Dropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showSupplier1Dropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {['Trendella', 'Reyon', 'Lustrin', 'Black', 'BigDart'].map(supplier => (
                              <button
                                key={supplier}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, supplier1: supplier, showSupplier1Dropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.supplier1 === supplier
                                    ? 'bg-amber-100 border-amber-300 text-amber-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {supplier}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi 2</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showSupplier2Dropdown: !prev.showSupplier2Dropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showSupplier2Dropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.supplier2 ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.supplier2 || 'Tedarikçi Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showSupplier2Dropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showSupplier2Dropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {['Moda Yakamoz'].map(supplier => (
                              <button
                                key={supplier}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, supplier2: supplier, showSupplier2Dropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.supplier2 === supplier
                                    ? 'bg-amber-100 border-amber-300 text-amber-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {supplier}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi Kodu 1</label>
                    <input
                      type="text"
                      value={formData.supplierCode1}
                      onChange={(e) => setFormData(prev => ({ ...prev, supplierCode1: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white font-mono"
                      placeholder=""
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi Kodu 2</label>
                    <input
                      type="text"
                      value={formData.supplierCode2}
                      onChange={(e) => setFormData(prev => ({ ...prev, supplierCode2: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white font-mono"
                      placeholder=""
                    />
                  </div>
                </div>
              </div>

              {/* Maliyet ve Fiyat Bilgileri */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-purple-600 text-sm font-bold">5</span>
                  </div>
                  Maliyet ve Fiyat Bilgileri
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Alış Fiyatı (₺)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.purchasePrice}
                      onChange={(e) => setFormData(prev => ({ ...prev, purchasePrice: parseFloat(e.target.value) }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white"
                      placeholder=""
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Desi/Fiyat</label>
                    <input
                      type="text"
                      value={formData.volumePrice}
                      onChange={(e) => setFormData(prev => ({ ...prev, volumePrice: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white"
                      placeholder=""
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">KDV Oranı (%)</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showVatDropdown: !prev.showVatDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showVatDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.vatRate !== undefined ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.vatRate !== undefined ? `%${formData.vatRate}` : 'KDV Oranı Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showVatDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showVatDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {[0, 1, 10, 20].map(vat => (
                              <button
                                key={vat}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, vatRate: vat, showVatDropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.vatRate === vat
                                    ? 'bg-purple-100 border-purple-300 text-purple-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                %{vat}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Satış Fiyatları */}
                <div>
                  <h4 className="text-md font-semibold text-gray-800 mb-4">Satış Fiyatları (₺)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Trendyol</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.trendyolPrice}
                        onChange={(e) => setFormData(prev => ({ ...prev, trendyolPrice: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white"
                        placeholder=""
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Hepsiburada</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.hepsiburadaPrice}
                        onChange={(e) => setFormData(prev => ({ ...prev, hepsiburadaPrice: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white"
                        placeholder=""
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Amazon</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.amazonPrice}
                        onChange={(e) => setFormData(prev => ({ ...prev, amazonPrice: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white"
                        placeholder=""
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Dolap-Gardrop</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.dolapPrice}
                        onChange={(e) => setFormData(prev => ({ ...prev, dolapPrice: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white"
                        placeholder=""
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Instagram-Shopier</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.instagramPrice}
                        onChange={(e) => setFormData(prev => ({ ...prev, instagramPrice: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white"
                        placeholder=""
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Açıklama */}
              <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-slate-600 text-sm font-bold">6</span>
                  </div>
                  Açıklama
                </h3>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Açıklaması</label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-300 transition-all duration-200 bg-white resize-none"
                    placeholder="Ürün hakkında detaylı bilgi, özellikler, notlar..."
                  />
                </div>
              </div>
            </div>

            {/* Butonlar */}
            <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                İptal
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
              >
                {product ? 'Ürünü Güncelle' : 'Ürünü Ekle'}
              </button>
            </div>
          </form>

          {/* Form Lightbox Modal */}
          {formLightboxOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[60]"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative max-w-4xl max-h-[90vh] mx-4"
              >
                {/* Ana Görsel */}
                <img
                  src={formLightboxImage}
                  alt="Ürün görseli"
                  className="w-full h-auto max-h-[80vh] object-contain rounded-lg shadow-2xl"
                />
                
                {/* Navigasyon Butonları */}
                {formLightboxImages.length > 1 && (
                  <>
                    {/* Sol Ok - Önceki Görsel */}
                    <button
                      onClick={() => navigateFormLightbox('prev')}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    
                    {/* Sağ Ok - Sonraki Görsel */}
                    <button
                      onClick={() => navigateFormLightbox('next')}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}
                
                {/* Kapatma Butonu */}
                <button
                  onClick={() => setFormLightboxOpen(false)}
                  className="absolute top-4 right-4 w-10 h-10 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                
                {/* Görsel Sayısı */}
                {formLightboxImages.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-80 text-white px-4 py-2 rounded-full text-sm font-medium">
                    {formLightboxIndex + 1} / {formLightboxImages.length}
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    )
  }

  // Ürün detay görünümü - Ürün ekleme formu ile aynı tasarım
  const ProductDetail = ({ product, onClose }: { product: Product, onClose: () => void }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0)

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto scrollbar-hide"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Ürün Detayları</h2>
                  <p className="text-gray-600 text-sm">Ürün bilgilerini görüntüleyin</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Ürün Görselleri Alanı */}
            <div className="mb-8">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600 text-sm font-bold">1</span>
                  </div>
                  Ürün Görselleri
                </h3>
                
                                 {/* Görsel Yükleme Alanı */}
                 <div className="relative flex justify-center">
                   {/* Ana Görsel Alanı */}
                   <div className="w-64 h-80 border-2 border-dashed border-blue-200 rounded-2xl hover:border-blue-300 transition-all duration-300 cursor-pointer bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 relative overflow-hidden">
                     {product.images && product.images.length > 0 ? (
                       <div className="relative w-full h-full flex items-center justify-center bg-white rounded-xl m-0 shadow-inner">
                                                 <img
                          src={product.images[currentImageIndex]}
                          alt="Ürün görseli"
                          className="w-full h-full object-cover object-top rounded-lg mx-auto cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => openLightbox(product.images || [], currentImageIndex)}
                        />
                                                 {/* Görsel sayısı badge */}
                        {product.images.length > 1 && (
                          <div className="absolute top-3 right-3 bg-black bg-opacity-80 text-white text-xs px-3 py-1.5 rounded-full font-medium shadow-lg">
                            {currentImageIndex + 1}/{product.images.length}
                          </div>
                        )}
                        {/* Lightbox Açma Butonu */}
                        <button
                          onClick={() => openLightbox(product.images || [], currentImageIndex)}
                          className="absolute top-3 left-3 w-8 h-8 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                          title="Galeriyi Aç"
                        >
                          <ZoomIn className="w-4 h-4" />
                        </button>
                       </div>
                     ) : (
                       <div className="w-full h-full flex flex-col items-center justify-center p-6">
                         <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mb-4">
                           <Package className="w-10 h-10 text-blue-600" />
                         </div>
                         <h4 className="text-lg font-semibold text-gray-900 mb-3 text-center">Görsel Yok</h4>
                         <p className="text-sm text-gray-600 mb-4 text-center">PNG, JPG, WEBP</p>
                       </div>
                     )}
                   </div>

                   {/* Navigasyon Butonları - Birden fazla görsel varsa */}
                   {product.images && product.images.length > 1 && (
                     <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-2">
                       {/* Sol Ok - Önceki Görsel */}
                       <button
                         type="button"
                         onClick={() => setCurrentImageIndex(Math.max(0, currentImageIndex - 1))}
                         className="w-10 h-10 bg-gray-800 hover:bg-gray-900 text-white rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 transform"
                         title="Önceki Görsel"
                       >
                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                         </svg>
                       </button>

                       {/* Sağ Ok - Sonraki Görsel */}
                       <button
                         type="button"
                         onClick={() => setCurrentImageIndex(Math.min((product.images?.length || 1) - 1, currentImageIndex + 1))}
                         className="w-10 h-10 bg-gray-800 hover:bg-gray-900 text-white rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 transform"
                         title="Sonraki Görsel"
                       >
                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                         </svg>
                       </button>
                     </div>
                   )}
                 </div>
              </div>
            </div>

            {/* Form Bölümleri */}
            <div className="space-y-8">


              <div className="space-y-8">
                {/* Genel Bilgiler */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-blue-600 text-sm font-bold">2</span>
                    </div>
                    Genel Bilgiler
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Adı *</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.name}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Kodu *</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-mono font-medium">
                        {product.code}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Durum</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.status === 'satışta' ? 'Satışta' : 
                         product.status === 'satışa-hazır' ? 'Satışa Hazır' : 
                         product.status === 'satışta-değil' ? 'Satışta Değil' : product.status}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ürün Özellikleri */}
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <div className="w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-emerald-600 text-sm font-bold">3</span>
                    </div>
                    Ürün Özellikleri
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Kategori *</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.category}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Renk</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.color || '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Bedenler</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes.join(', ') : '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tedarikçi Bilgileri */}
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-amber-600 text-sm font-bold">4</span>
                    </div>
                    Tedarikçi Bilgileri
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi 1</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.supplier1 || '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi 2</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.supplier2 || '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi Kodu 1</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-mono font-medium">
                        {product.supplierCode1 || '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tedarikçi Kodu 2</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-mono font-medium">
                        {product.supplierCode2 || '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Maliyet ve Fiyat Bilgileri */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-purple-600 text-sm font-bold">5</span>
                    </div>
                    Maliyet ve Fiyat Bilgileri
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Alış Fiyatı (₺)</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.purchasePrice ? `${product.purchasePrice} ₺` : '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Desi/Fiyat</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.volumePrice || '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">KDV Oranı (%)</label>
                      <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium">
                        {product.vatRate !== undefined ? `%${product.vatRate}` : '-'}
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-md font-semibold text-gray-800 mb-4">Satış Fiyatları (₺)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Trendyol</label>
                        <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-gray-900 font-medium">
                          {product.trendyolPrice ? `${product.trendyolPrice} ₺` : '-'}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Hepsiburada</label>
                        <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-gray-900 font-medium">
                          {product.hepsiburadaPrice ? `${product.hepsiburadaPrice} ₺` : '-'}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Amazon</label>
                        <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-gray-900 font-medium">
                          {product.amazonPrice ? `${product.amazonPrice} ₺` : '-'}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Dolap-Gardrop</label>
                        <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-gray-900 font-medium">
                          {product.dolapPrice ? `${product.dolapPrice} ₺` : '-'}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Instagram-Shopier</label>
                        <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-gray-900 font-medium">
                          {product.instagramPrice ? `${product.instagramPrice} ₺` : '-'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Açıklama */}
                <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-slate-600 text-sm font-bold">6</span>
                    </div>
                    Açıklama
                  </h3>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Açıklaması</label>
                    <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium min-h-[100px]">
                      {product.description || '-'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )
  }




  return (
    <Layout>
      <div className="p-6">
                          {/* Header */}
         <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
           {/* Arama - Mobilde tam genişlik */}
           <div className="relative w-full lg:w-auto">
             <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
             <input
               type="text"
               placeholder="Ürün Ara..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               autoComplete="off"
               autoCorrect="off"
               spellCheck="false"
               className="pl-12 pr-6 py-3.5 lg:py-3 border-0 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:from-white focus:to-white shadow-lg focus:shadow-xl transition-all duration-300 w-full lg:w-[400px] xl:w-[640px] text-base lg:text-sm font-medium placeholder-gray-500"
             />
           </div>

           {/* Butonlar - Mobilde alt alta */}
           <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                           {/* Sıralama Dropdown - Modern Tasarım */}
              <div className="relative group">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  onBlur={() => setTimeout(() => setShowSortDropdown(false), 150)}
                  className="flex items-center justify-between bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 border-0 px-6 py-3.5 rounded-2xl text-gray-700 font-medium shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:from-white focus:to-white min-w-[200px] group-hover:shadow-2xl"
                >
                  <div className="flex items-center space-x-3">
                    {sortOptions.find(opt => opt.value === sortBy)?.icon || <ArrowUpDown className="w-4 h-4" />}
                    <span>{sortOptions.find(opt => opt.value === sortBy)?.label || 'Sırala'}</span>
                  </div>
                  <svg className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${showSortDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                
                {showSortDropdown && (
                  <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl max-h-80 overflow-y-auto backdrop-blur-sm">
                    <div className="p-2">
                      {sortOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setSortBy(option.value)
                            setShowSortDropdown(false)
                          }}
                          className={`w-full px-4 py-3 text-sm rounded-xl border transition-all duration-200 text-left flex items-center space-x-3 ${
                            sortBy === option.value
                              ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm'
                              : 'bg-white border-gray-100 text-gray-700 hover:bg-gray-50 hover:border-gray-200'
                          }`}
                        >
                          <span className="text-gray-600">{option.icon}</span>
                          <span className="font-medium">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

             {/* Filtrele Butonu - Gelişmiş Tasarım */}
             <button
               onClick={() => setShowFilterModal(true)}
               className="flex items-center px-6 py-3.5 rounded-2xl transition-all duration-300 hover:scale-102 hover:shadow-xl group border-0 text-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 shadow-lg hover:shadow-2xl"
             >
               <Filter className="h-5 w-5 mr-3 group-hover:scale-110 transition-all duration-300 text-gray-600" />
               <span className="text-sm font-bold">Filtrele</span>
             </button>

             {/* Ürün Ekle Butonu - Gelişmiş Tasarım */}
             <motion.button
               onClick={() => setShowAddForm(true)}
               whileHover={{ scale: 1.02, y: -1 }}
               whileTap={{ scale: 0.95 }}
               className="flex items-center text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 px-6 py-3.5 rounded-2xl transition-all duration-300 group border-0 shadow-lg hover:shadow-2xl"
             >
               <Plus className="h-5 w-5 mr-3 group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" />
               <span className="text-sm font-bold">Ürün Ekle</span>
             </motion.button>
           </div>
         </div>

        

        {/* Ürünler Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredAndSortedProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/50 rounded-2xl border border-blue-100 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-[1.03] group overflow-hidden backdrop-blur-sm w-full h-[500px] flex flex-col cursor-pointer"
                onClick={() => setViewingProduct(product)}
                title="Detayları görüntüle"
              >
                                                   {/* Ürün Görseli */}
                  <div 
                    className="h-64 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center relative cursor-pointer group-hover:from-blue-100 group-hover:via-indigo-100 group-hover:to-purple-100 transition-all duration-500 overflow-hidden flex-shrink-0"
                  >
                                       {/* Ürün Durumu - Sol Alt Köşede */}
                    <div className="absolute bottom-3 left-3 z-10">
                      <span className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-full shadow-sm ${getStatusColor(product.status)}`}>
                        <div className={`w-2 h-2 rounded-full mr-2 ${getStatusDotColor(product.status)}`}></div>
                        {getStatusText(product.status)}
                      </span>
                    </div>
                   
                   {/* Ürün Görseli veya Varsayılan İkon */}
                   {product.images && product.images.length > 0 ? (
                     <div className="relative w-full h-full">
                       <img
                         src={product.images[0]}
                         alt={product.name}
                         className="w-full h-full object-cover object-top group-hover:scale-110 transition-all duration-500 cursor-pointer"
                         onClick={(e) => {
                           e.stopPropagation()
                           openLightbox(product.images || [], 0)
                         }}
                       />
                       {/* Lightbox Açma Butonu */}
                       <button
                         onClick={(e) => {
                           e.stopPropagation()
                           openLightbox(product.images || [], 0)
                         }}
                         className="absolute top-3 right-3 w-8 h-8 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110"
                         title="Galeriyi Aç"
                       >
                         <ZoomIn className="w-4 h-4" />
                       </button>
                       {/* Görsel Sayısı Badge */}
                       {product.images.length > 1 && (
                         <div className="absolute top-3 left-3 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded-full font-medium">
                           +{product.images.length - 1}
                         </div>
                       )}
                     </div>
                   ) : (
                     <Package className="w-24 h-24 text-blue-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all duration-500 drop-shadow-lg" />
                   )}
                 </div>

                {/* Ürün Bilgileri */}
                <div 
                  className="p-4 flex-1 flex flex-col overflow-hidden cursor-pointer hover:bg-blue-50/30 transition-colors duration-200 rounded-lg"
                  onClick={(e) => {
                    e.stopPropagation()
                    setViewingProduct(product)
                  }}
                  title="Detayları görüntüle"
                >
                  {/* Ürün Adı */}
                                     <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2 group-hover:text-indigo-600 transition-colors h-14 overflow-hidden">
                     {product.name}
                   </h3>
                  
                  {/* Ürün Kodu ve Kategori */}
                  <div className="flex items-center justify-between mb-3">
                                         <span className="text-xs font-mono text-gray-600 bg-gradient-to-r from-gray-100 to-gray-200 px-3 py-1.5 rounded-full border border-gray-300">
                       {product.code}
                     </span>
                     <span className="text-sm font-medium text-gray-700 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 px-3 py-1.5 rounded-full border border-indigo-300">
                       {product.category}
                     </span>
                  </div>

                  {/* Ürün Bedenleri */}
                  {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                    <div className="mb-4 flex-shrink-0">
                      <p className="text-xs text-gray-500 mb-2 font-medium">Bedenler:</p>
                      <div className="flex flex-wrap gap-1">
                        {product.sizes.slice(0, 4).map((size, idx) => (
                                                   <span
                           key={idx}
                           className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1.5 rounded-lg border border-gray-200 font-medium"
                         >
                           {size}
                         </span>
                        ))}
                                                 {product.sizes.length > 4 && (
                           <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1.5 rounded-lg border border-gray-200 font-medium">
                             +{product.sizes.length - 4}
                           </span>
                         )}
                      </div>
                    </div>
                  )}

                                     {/* Aksiyon Butonları */}
                   <div className="flex items-center justify-end pt-4 border-t border-gradient-to-r from-blue-100 to-indigo-100 flex-shrink-0 mt-auto">
                     <div className="flex items-center space-x-2">
                       <button
                         onClick={(e) => {
                           e.stopPropagation()
                           setEditingProduct(product)
                           setShowAddForm(true)
                         }}
                         className="p-2.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-xl transition-all duration-300 transform hover:scale-102 hover:shadow-md"
                         title="Düzenle"
                       >
                         <Edit className="h-4 w-4" />
                       </button>
                       <button
                         onClick={(e) => {
                           e.stopPropagation()
                           setDeletingProduct(product)
                         }}
                         className="p-2.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-xl transition-all duration-300 transform hover:scale-102 hover:shadow-md"
                         title="Sil"
                       >
                         <Trash2 className="h-4 w-4" />
                       </button>
                     </div>
                   </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

                 {/* Boş Durum */}
         {filteredAndSortedProducts.length === 0 && (
           <div className="text-center py-16 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border border-indigo-200 shadow-lg">
             <Package className="w-20 h-20 text-indigo-400 mx-auto mb-4 drop-shadow-lg" />
             <h3 className="text-xl font-medium text-indigo-900 mb-2">Ürün bulunamadı</h3>
             <p className="text-indigo-600 mb-6">Arama kriterlerinize uygun ürün bulunamadı.</p>
             <button
               onClick={() => setShowAddForm(true)}
               className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
             >
               <Plus className="w-4 h-4 mr-2" />
               İlk Ürünü Ekle
             </button>
           </div>
         )}

                 {/* Filtre Modal */}
         {showFilterModal && (
           <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
           >
             <motion.div
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
             >
               <div className="p-6 border-b border-gray-200">
                 <h3 className="text-lg font-bold text-gray-900">Filtreleme</h3>
               </div>

               <div className="p-6 space-y-4">
                                   <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                    <div className="relative">
                      <button
                        onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                        onBlur={() => setTimeout(() => setShowCategoryDropdown(false), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white text-left flex items-center justify-between hover:border-gray-300"
                      >
                        <span className={selectedCategory === 'all' ? 'text-gray-500' : 'text-gray-900'}>
                          {selectedCategory === 'all' ? 'Tüm Kategoriler' : selectedCategory}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showCategoryDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                      
                      {showCategoryDropdown && (
                        <div className="absolute z-30 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            <button
                              onClick={() => {
                                setSelectedCategory('all')
                                setShowCategoryDropdown(false)
                              }}
                              className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                selectedCategory === 'all'
                                  ? 'bg-blue-100 border-blue-300 text-blue-700'
                                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              Tüm Kategoriler
                            </button>
                            {categories.map(cat => (
                              <button
                                key={cat}
                                onClick={() => {
                                  setSelectedCategory(cat)
                                  setShowCategoryDropdown(false)
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  selectedCategory === cat
                                    ? 'bg-blue-100 border-blue-300 text-blue-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Durum</label>
                    <div className="relative">
                      <button
                        onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                        onBlur={() => setTimeout(() => setShowStatusDropdown(false), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white text-left flex items-center justify-between hover:border-gray-300"
                      >
                        <span className={selectedStatus === 'all' ? 'text-gray-500' : 'text-gray-900'}>
                          {selectedStatus === 'all' ? 'Tüm Durumlar' : getStatusText(selectedStatus)}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showStatusDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                      
                      {showStatusDropdown && (
                        <div className="absolute z-30 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            <button
                              onClick={() => {
                                setSelectedStatus('all')
                                setShowStatusDropdown(false)
                              }}
                              className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                selectedStatus === 'all'
                                  ? 'bg-blue-100 border-blue-300 text-blue-700'
                                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              Tüm Durumlar
                            </button>
                            {['satışta', 'satışa-hazır', 'satışta-değil'].map(status => (
                              <button
                                key={status}
                                onClick={() => {
                                  setSelectedStatus(status)
                                  setShowStatusDropdown(false)
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  selectedStatus === status
                                    ? 'bg-blue-100 border-blue-300 text-blue-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {getStatusText(status)}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tedarikçi</label>
                    <div className="relative">
                      <button
                        onClick={() => setShowSupplierDropdown(!showSupplierDropdown)}
                        onBlur={() => setTimeout(() => setShowSupplierDropdown(false), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white text-left flex items-center justify-between hover:border-gray-300"
                      >
                        <span className={selectedSupplier === 'all' ? 'text-gray-500' : 'text-gray-900'}>
                          {selectedSupplier === 'all' ? 'Tüm Tedarikçiler' : selectedSupplier}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showSupplierDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                      
                      {showSupplierDropdown && (
                        <div className="absolute z-30 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            <button
                              onClick={() => {
                                setSelectedSupplier('all')
                                setShowSupplierDropdown(false)
                              }}
                              className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                selectedSupplier === 'all'
                                  ? 'bg-blue-100 border-blue-300 text-blue-700'
                                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              Tüm Tedarikçiler
                            </button>
                            {suppliers.map(supplier => (
                              <button
                                key={supplier}
                                onClick={() => {
                                  setSelectedSupplier(supplier)
                                  setShowSupplierDropdown(false)
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  selectedSupplier === supplier
                                    ? 'bg-blue-100 border-blue-300 text-blue-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {supplier}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
               </div>

               <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
                 <button
                   onClick={() => {
                     setSelectedCategory('all')
                     setSelectedStatus('all')
                     setSelectedSupplier('all')
                   }}
                   className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                 >
                   Temizle
                 </button>
                 <button
                   onClick={() => setShowFilterModal(false)}
                   className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                 >
                   Uygula
                 </button>
               </div>
             </motion.div>
           </motion.div>
         )}

        {/* Ürün Ekleme/Düzenleme Formu */}
        {showAddForm && (
          <ProductForm
            product={editingProduct || undefined}
            onSave={(formData) => {
              if (editingProduct) {
                setProducts(prev => {
                  const updatedProducts = prev.map(p => 
                    p.id === editingProduct.id 
                      ? { ...p, ...formData, updatedAt: new Date().toISOString() }
                      : p
                  )
                  // Düzenleme sonrası localStorage'a kaydet
                  localStorage.setItem('products', JSON.stringify(updatedProducts))
                  return updatedProducts
                })
                setEditingProduct(null)
                
                // Ürün düzenlendiğinde bildirim gönder
                if ((window as any).addNotification) {
                  (window as any).addNotification('products', `Ürün güncellendi: "${formData.name}"`)
                }
              } else {
                const newProduct: Product = {
                  ...formData,
                  id: Date.now().toString(),
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString()
                }
                setProducts(prev => {
                  const updatedProducts = [newProduct, ...prev]
                  // localStorage'a kaydet
                  localStorage.setItem('products', JSON.stringify(updatedProducts))
                  return updatedProducts
                })
                
                // Yeni ürün eklendiğinde bildirim gönder
                if ((window as any).addNotification) {
                  (window as any).addNotification('products', `Yeni ürün eklendi: "${formData.name}"`)
                }
              }
              setShowAddForm(false)
            }}
            onCancel={() => {
              closeFormModal()
            }}
          />
        )}

        {/* Ürün Detay Görünümü */}
        {viewingProduct && (
          <ProductDetail
            product={viewingProduct}
            onClose={() => setViewingProduct(null)}
          />
        )}

                 {/* Silme Onay Modal */}
         {deletingProduct && (
           <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
           >
             <motion.div
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
             >
               {/* Header */}
               <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-red-50 to-red-100 rounded-t-2xl">
                 <div className="flex items-center space-x-3">
                   <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                     <Trash2 className="w-5 h-5 text-red-600" />
                   </div>
                   <div>
                     <h2 className="text-xl font-bold text-gray-900">Ürünü Sil</h2>
                     <p className="text-gray-600 text-sm">Bu işlem geri alınamaz</p>
                   </div>
                 </div>
               </div>

               {/* Content */}
               <div className="p-6">
                 <div className="flex items-start space-x-4">
                   <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                     <Package className="w-6 h-6 text-red-600" />
                   </div>
                   <div className="flex-1">
                     <h3 className="text-lg font-semibold text-gray-900 mb-2">
                       {deletingProduct.name}
                     </h3>
                     <p className="text-gray-600 text-sm mb-1">
                       <span className="font-medium">Kod:</span> {deletingProduct.code}
                     </p>
                     <p className="text-gray-600 text-sm mb-1">
                       <span className="font-medium">Kategori:</span> {deletingProduct.category}
                     </p>
                     <p className="text-gray-600 text-sm">
                       <span className="font-medium">Durum:</span> {getStatusText(deletingProduct.status)}
                     </p>
                   </div>
                 </div>
                 
                 <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                   <div className="flex items-start space-x-3">
                     <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                       <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                         <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                       </svg>
                     </div>
                     <div>
                       <p className="text-sm font-medium text-red-800 mb-1">Dikkat!</p>
                       <p className="text-sm text-red-700">
                         Bu ürün kalıcı olarak silinecek ve tüm bilgileri kaybolacak. Bu işlem geri alınamaz.
                       </p>
                     </div>
                   </div>
                 </div>
               </div>

               {/* Buttons */}
               <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
                 <button
                   onClick={() => setDeletingProduct(null)}
                   className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-200 font-medium"
                 >
                   İptal
                 </button>
                 <button
                   onClick={() => handleDeleteProduct(deletingProduct)}
                   className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                 >
                   Ürünü Sil
                 </button>
               </div>
             </motion.div>
           </motion.div>
                   )}

          {/* Lightbox Galeri Modal */}
          {showLightbox && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-[60] p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                {/* Ana Görsel */}
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={lightboxImage}
                    alt="Ürün görseli"
                    className="max-w-[95vw] max-h-[95vh] w-auto h-auto object-contain rounded-lg shadow-2xl"
                  />
                  
                  {/* Görsel Bilgileri */}
                  <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-2 rounded-lg text-sm">
                    {lightboxIndex + 1} / {lightboxImages.length}
                  </div>
                </div>

                {/* Navigasyon Butonları */}
                {lightboxImages.length > 1 && (
                  <>
                    {/* Sol Ok - Önceki Görsel */}
                    <button
                      onClick={() => navigateLightbox('prev')}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                      title="Önceki Görsel"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    {/* Sağ Ok - Sonraki Görsel */}
                    <button
                      onClick={() => navigateLightbox('next')}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                      title="Sonraki Görsel"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}

                {/* Kontrol Butonları */}
                <div className="absolute top-4 right-4 flex space-x-2">
                  {/* İndirme Butonu */}
                  <button
                    onClick={() => {
                      const link = document.createElement('a')
                      link.href = lightboxImage
                      link.download = `urun-gorseli-${lightboxIndex + 1}.jpg`
                      link.click()
                    }}
                    className="w-10 h-10 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                    title="Görseli İndir"
                  >
                    <Download className="w-5 h-5" />
                  </button>

                  {/* Kapatma Butonu */}
                  <button
                    onClick={() => setShowLightbox(false)}
                    className="w-10 h-10 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                    title="Kapat"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Klavye Kısayolları Bilgisi */}
                <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 text-white px-3 py-2 rounded-lg text-xs">
                  <div>← → Navigasyon</div>
                  <div>ESC Kapat</div>
                </div>
              </motion.div>
            </motion.div>
          )}
       </div>
     </Layout>
   )
 }

export default ProductsPage
