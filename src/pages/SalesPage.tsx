import React, { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Plus, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Package, 
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  X
} from 'lucide-react'

interface Sale {
  id: string
  customerName: string
  customerContact: string
  customerAddress: string
  productCode: string
  productName: string
  size: string
  category: string
  color: string
  saleCode: string
  saleDate: string
  salePrice: number
  cargoCompany: string
  cargoCode: string
  cargoPaymentOption: string
  cargoStatus: 'pending' | 'shipped' | 'delivered' | 'cancelled'
  notes: string
}

const SalesPage = () => {
  const [sales, setSales] = useState<Sale[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [editingSale, setEditingSale] = useState<Sale | null>(null)
  const [selectedCargoStatus, setSelectedCargoStatus] = useState('all')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  

  // Verileri localStorage'dan yükle
  useEffect(() => {
    // Ürünleri localStorage'dan yükle
    const savedProducts = localStorage.getItem('products')
    if (savedProducts) {
      try {
        const parsed = JSON.parse(savedProducts)
        setProducts(parsed)
      } catch (error) {
        console.error('Error parsing saved products:', error)
      }
    }

    // Satışları localStorage'dan yükle
    const savedSales = localStorage.getItem('sales')
    if (savedSales) {
      try {
        const parsed = JSON.parse(savedSales)
        setSales(parsed)
      } catch (error) {
        console.error('Error parsing saved sales:', error)
        // Hata durumunda örnek verileri yükle
        const sampleSales: Sale[] = [
          {
            id: '1',
            customerName: 'Yaren Esra Soysalan',
            customerContact: '+90 555 123 4567',
            customerAddress: 'İstanbul, Türkiye',
            productCode: 'LF00001',
            productName: 'Kadın Topuklu Ayakkabı',
            size: '37',
            category: 'Ayakkabı',
            color: 'Siyah',
            saleCode: 'LFS0001',
            saleDate: '25.07.2025',
            salePrice: 920,
            cargoCompany: 'MNG Kargo',
            cargoCode: 'MNG123456789',
            cargoPaymentOption: 'Gönderici Ödemeli',
            cargoStatus: 'delivered',
            notes: 'Özel paketleme istendi'
          },
          {
            id: '2',
            customerName: 'Ahmet Yılmaz',
            customerContact: 'ahmet.yilmaz@email.com',
            customerAddress: 'Ankara, Türkiye',
            productCode: 'LF00002',
            productName: 'Uzun Elbise',
            size: 'M',
            category: 'Elbise',
            color: 'Mavi',
            saleCode: 'LFS0002',
            saleDate: '24.07.2025',
            salePrice: 750,
            cargoCompany: 'PTT Kargo',
            cargoCode: 'PTT987654321',
            cargoPaymentOption: 'Alıcı Ödemeli',
            cargoStatus: 'shipped',
            notes: 'Hızlı teslimat'
          },
          {
            id: '3',
            customerName: 'Fatma Demir',
            customerContact: '+90 555 456 7890',
            customerAddress: 'İzmir, Türkiye',
            productCode: 'LF00003',
            productName: 'Kadın Gömlek',
            size: 'L',
            category: 'Gömlek',
            color: 'Beyaz',
            saleCode: 'LFS0003',
            saleDate: '23.07.2025',
            salePrice: 1200,
            cargoCompany: 'Aras Kargo',
            cargoCode: 'ARAS456789123',
            cargoPaymentOption: 'Gönderici Ödemeli',
            cargoStatus: 'pending',
            notes: ''
          }
        ]
        setSales(sampleSales)
        // Örnek verileri localStorage'a kaydet
        localStorage.setItem('sales', JSON.stringify(sampleSales))
      }
    } else {
      // İlk kez açılıyorsa örnek verileri yükle ve kaydet
      const sampleSales: Sale[] = [
        {
          id: '1',
          customerName: 'Yaren Esra Soysalan',
          customerContact: '+90 555 123 4567',
          customerAddress: 'İstanbul, Türkiye',
          productCode: 'LF00001',
          productName: 'Kadın Topuklu Ayakkabı',
          size: '37',
          category: 'Ayakkabı',
          color: 'Siyah',
          saleCode: 'LFS0001',
          saleDate: '25.07.2025',
          salePrice: 920,
          cargoCompany: 'MNG Kargo',
          cargoCode: 'MNG123456789',
          cargoPaymentOption: 'Gönderici Ödemeli',
          cargoStatus: 'delivered',
          notes: 'Özel paketleme istendi'
        },
        {
          id: '2',
          customerName: 'Ahmet Yılmaz',
          customerContact: 'ahmet.yilmaz@email.com',
          customerAddress: 'Ankara, Türkiye',
          productCode: 'LF00002',
          productName: 'Uzun Elbise',
          size: 'M',
          category: 'Elbise',
          color: 'Mavi',
          saleCode: 'LFS0002',
          saleDate: '24.07.2025',
          salePrice: 750,
          cargoCompany: 'PTT Kargo',
          cargoCode: 'PTT987654321',
          cargoPaymentOption: 'Alıcı Ödemeli',
          cargoStatus: 'shipped',
          notes: 'Hızlı teslimat'
        },
        {
          id: '3',
          customerName: 'Fatma Demir',
          customerContact: '+90 555 456 7890',
          customerAddress: 'İzmir, Türkiye',
          productCode: 'LF00003',
          productName: 'Kadın Gömlek',
          size: 'L',
          category: 'Gömlek',
          color: 'Beyaz',
          saleCode: 'LFS0003',
          saleDate: '23.07.2025',
          salePrice: 1200,
          cargoCompany: 'Aras Kargo',
          cargoCode: 'ARAS456789123',
          cargoPaymentOption: 'Gönderici Ödemeli',
          cargoStatus: 'pending',
          notes: ''
        }
      ]
      setSales(sampleSales)
      localStorage.setItem('sales', JSON.stringify(sampleSales))
    }
  }, [])

  const getStatusInfo = (status: Sale['cargoStatus']) => {
    switch (status) {
      case 'pending':
        return { label: 'Beklemede', color: 'bg-yellow-100 text-yellow-800', icon: Clock }
      case 'shipped':
        return { label: 'Kargo Ulaştı', color: 'bg-blue-100 text-blue-800', icon: Truck }
      case 'delivered':
        return { label: 'Teslim Edildi', color: 'bg-green-100 text-green-800', icon: CheckCircle }
      case 'cancelled':
        return { label: 'İptal Edildi', color: 'bg-red-100 text-red-800', icon: X }
      default:
        return { label: 'Bilinmiyor', color: 'bg-gray-100 text-gray-800', icon: Clock }
    }
  }

  const filteredAndSortedSales = sales
    .filter(sale => 
      sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.saleCode.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(sale => selectedCargoStatus === 'all' || sale.cargoStatus === selectedCargoStatus)
    .filter(sale => {
      if (!dateRange.start && !dateRange.end) return true
      
      const saleDate = new Date(sale.saleDate.split('.').reverse().join('-'))
      
      if (dateRange.start && dateRange.end) {
        const startDate = new Date(dateRange.start)
        const endDate = new Date(dateRange.end)
        return saleDate >= startDate && saleDate <= endDate
      } else if (dateRange.start) {
        const startDate = new Date(dateRange.start)
        return saleDate >= startDate
      } else if (dateRange.end) {
        const endDate = new Date(dateRange.end)
        return saleDate <= endDate
      }
      
      return true
    })

  const handleAddSale = (saleData: Omit<Sale, 'id'>) => {
    const newSale: Sale = {
      ...saleData,
      id: Date.now().toString()
    }
    setSales(prev => {
      const updatedSales = [newSale, ...prev]
      // localStorage'a kaydet
      localStorage.setItem('sales', JSON.stringify(updatedSales))
      return updatedSales
    })
    
    setShowAddModal(false)
    
    // Yeni satış eklendiğinde bildirim gönder
    if ((window as any).addNotification) {
      (window as any).addNotification('sales', `Yeni satış yapıldı: "${saleData.customerName}" - ${saleData.productName}`)
    }
  }

  const handleEditSale = (saleData: Sale) => {
    setSales(prev => {
      const updatedSales = prev.map(sale => sale.id === saleData.id ? saleData : sale)
      // localStorage'a kaydet
      localStorage.setItem('sales', JSON.stringify(updatedSales))
      return updatedSales
    })
    setShowAddModal(false)
    setEditingSale(null)
  }

  const handleDeleteSale = (id: string) => {
    setSales(prev => {
      const updatedSales = prev.filter(sale => sale.id !== id)
      // localStorage'a kaydet
      localStorage.setItem('sales', JSON.stringify(updatedSales))
      return updatedSales
    })
    setShowDeleteModal(false)
    setSelectedSale(null)
  }

  const openEditModal = (sale: Sale) => {
    setEditingSale(sale)
    setShowAddModal(true)
  }

  const openDeleteModal = (sale: Sale) => {
    setSelectedSale(sale)
    setShowDeleteModal(true)
  }

  const openDetailModal = (sale: Sale) => {
    setSelectedSale(sale)
    setShowDetailModal(true)
  }

  const clearFilters = () => {
    setSelectedCargoStatus('all')
    setDateRange({ start: '', end: '' })
    setSearchTerm('')
  }

  return (
    <Layout>
      <div className="p-6">
        

        {/* Kontroller - Ürünler sayfası ile aynı düzen */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          {/* Arama */}
          <div className="relative w-full lg:w-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              placeholder="Satış Ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
              className="pl-12 pr-6 py-3.5 lg:py-3 border-0 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:from-white focus:to-white shadow-lg focus:shadow-xl transition-all duration-300 w-full lg:w-[400px] xl:w-[640px] text-base lg:text-sm font-medium placeholder-gray-500"
            />
          </div>

          {/* Butonlar */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            {/* Filtrele Butonu */}
            <button
              onClick={() => setShowFilterModal(true)}
              className="flex items-center px-6 py-3.5 rounded-2xl transition-all duration-300 hover:scale-102 hover:shadow-xl group border-0 text-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 shadow-lg hover:shadow-2xl"
            >
              <Filter className="h-5 w-5 mr-3 group-hover:scale-110 transition-all duration-300 text-gray-600" />
              <span className="text-sm font-bold">Filtrele</span>
            </button>

            {/* Satış Ekle Butonu */}
            <motion.button
              onClick={() => setShowAddModal(true)}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 px-6 py-3.5 rounded-2xl transition-all duration-300 group border-0 shadow-lg hover:shadow-2xl"
            >
              <Plus className="h-5 w-5 mr-3 group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" />
              <span className="text-sm font-bold">Satış Ekle</span>
            </motion.button>
          </div>
        </div>

        {/* Sıralama kaldırıldı */}

                 {/* Satış Kartları */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence>
                         {filteredAndSortedSales.map((sale, index) => {
               const statusInfo = getStatusInfo(sale.cargoStatus)
               const StatusIcon = statusInfo.icon

              return (
                                                  <motion.div
                   key={sale.id}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -20 }}
                   transition={{ delay: index * 0.1 }}
                   className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                   onDoubleClick={() => openDetailModal(sale)}
                 >
                   {/* Kart Başlığı - Sabit Yükseklik */}
                   <div className="p-6 border-b border-gray-100 h-48 flex flex-col justify-between">
                     <div className="flex items-start justify-between mb-4">
                       <div className="min-h-[4rem] flex flex-col justify-between">
                         <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2 min-h-[2.5rem]">
                           {sale.customerName}
                         </h3>
                         <p className="text-sm text-gray-600">{sale.productCode}</p>
                       </div>
                       <div className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color} flex items-center gap-1 flex-shrink-0`}>
                         <StatusIcon className="w-3 h-3" />
                         {statusInfo.label}
                       </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4 text-sm">
                       <div className="min-h-[2.5rem]">
                         <span className="text-gray-500 text-xs">Satış Kodu:</span>
                         <p className="font-medium text-gray-900 truncate">{sale.saleCode}</p>
                       </div>
                       <div className="min-h-[2.5rem]">
                         <span className="text-gray-500 text-xs">Tarih:</span>
                         <p className="font-medium text-gray-900">{sale.saleDate}</p>
                       </div>
                     </div>
                   </div>

                   {/* Kart İçeriği - Düzenli Tasarım */}
                   <div className="p-6 flex flex-col h-40">
                     {/* Fiyat Alanı - Sabit Yükseklik */}
                     <div className="flex-1 flex flex-col justify-center mb-4">
                       <span className="text-gray-500 text-sm font-medium mb-2">Satış Fiyatı</span>
                       <p className="text-3xl font-bold text-green-600">{sale.salePrice} TL</p>
                     </div>

                     {/* Aksiyon Butonları - En Sağda */}
                     <div className="border-t border-gray-100 pt-2">
                       <div className="flex items-center justify-end space-x-2">
                         <button
                           onClick={(e) => {
                             e.stopPropagation()
                             openEditModal(sale)
                           }}
                           className="p-2.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-xl transition-all duration-300 transform hover:scale-102 hover:shadow-md"
                           title="Düzenle"
                         >
                           <Edit className="h-4 w-4" />
                         </button>
                         <button
                           onClick={(e) => {
                             e.stopPropagation()
                             openDeleteModal(sale)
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
              )
            })}
          </AnimatePresence>
        </div>

        {/* Boş Durum */}
        {filteredAndSortedSales.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz satış kaydı yok</h3>
            <p className="text-gray-600 mb-6">İlk satışınızı ekleyerek başlayın</p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowAddModal(true)}
              className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-5 h-5 inline mr-2" />
              İlk Satışı Ekle
            </motion.button>
          </motion.div>
        )}

        

        {/* Satış Ekleme/Düzenleme Modal */}
        <AnimatePresence>
          {showAddModal && (
                            <SaleForm
                  sale={editingSale}
                  sales={sales}
                  products={products}
                  onSubmit={editingSale ? (saleData) => handleEditSale({ ...saleData, id: editingSale.id }) : handleAddSale}
                  onCancel={() => {
                    setShowAddModal(false)
                    setEditingSale(null)
                  }}
                />
          )}
        </AnimatePresence>

        {/* Filtre Modal */}
        <AnimatePresence>
          {showFilterModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              onClick={() => setShowFilterModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900">Filtrele</h2>
                </div>

                <div className="p-6 space-y-6">
                  {/* Durum Filtresi */}
                  <div>
                                         <label className="block text-sm font-medium text-gray-700 mb-2">
                       Kargo Durumu
                     </label>
                                         <select
                       value={selectedCargoStatus}
                       onChange={(e) => setSelectedCargoStatus(e.target.value)}
                       className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     >
                       <option value="all">Tüm Kargo Durumları</option>
                       <option value="pending">Beklemede</option>
                       <option value="shipped">Kargo Ulaştı</option>
                       <option value="delivered">Teslim Edildi</option>
                       <option value="cancelled">İptal Edildi</option>
                     </select>
                  </div>

                                     {/* Tarih Aralığı */}
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-3">
                       Tarih Aralığı
                     </label>
                     <div className="grid grid-cols-2 gap-3">
                       <div className="relative">
                         <label className="block text-xs font-medium text-gray-500 mb-2">
                           Başlangıç
                         </label>
                         <div className="relative">
                           <input
                             type="date"
                             value={dateRange.start}
                             onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                             className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-300 bg-white hover:border-gray-300 text-sm font-medium"
                           />
                           <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                             <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
                               <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                             </div>
                           </div>
                         </div>
                       </div>
                       
                       <div className="relative">
                         <label className="block text-xs font-medium text-gray-500 mb-2">
                           Bitiş
                         </label>
                         <div className="relative">
                           <input
                             type="date"
                             value={dateRange.end}
                             onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                             className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all duration-300 bg-white hover:border-gray-300 text-sm font-medium"
                           />
                           <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                             <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                               <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                             </div>
                           </div>
                         </div>
                       </div>
                     </div>
                     
                     {/* Hızlı Tarih Seçenekleri */}
                     <div className="mt-3">
                       <div className="flex flex-wrap gap-2">
                         <button
                           type="button"
                           onClick={() => {
                             const today = new Date()
                             const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
                             setDateRange({
                               start: weekAgo.toISOString().split('T')[0],
                               end: today.toISOString().split('T')[0]
                             })
                           }}
                           className="px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                         >
                           Son 7 Gün
                         </button>
                         <button
                           type="button"
                           onClick={() => {
                             const today = new Date()
                             const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
                             setDateRange({
                               start: monthAgo.toISOString().split('T')[0],
                               end: today.toISOString().split('T')[0]
                             })
                           }}
                           className="px-3 py-1.5 text-xs font-medium bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                         >
                           Son 30 Gün
                         </button>
                         <button
                           type="button"
                           onClick={() => setDateRange({ start: '', end: '' })}
                           className="px-3 py-1.5 text-xs font-medium bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                         >
                           Temizle
                         </button>
                       </div>
                     </div>
                   </div>

                  {/* Butonlar */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={clearFilters}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                    >
                      Temizle
                    </button>
                    <button
                      onClick={() => setShowFilterModal(false)}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                    >
                      Uygula
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Detay Modal */}
        <AnimatePresence>
          {showDetailModal && selectedSale && (
            <SaleDetailView
              sale={selectedSale}
              onClose={() => setShowDetailModal(false)}
            />
          )}
        </AnimatePresence>

        {/* Silme Onay Modal */}
        <AnimatePresence>
          {showDeleteModal && selectedSale && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              onClick={() => setShowDeleteModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-xl shadow-2xl w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900">Satışı Sil</h2>
                </div>

                <div className="p-6">
                  <p className="text-gray-600 mb-6">
                    <strong>{selectedSale.customerName}</strong> müşterisine ait <strong>{selectedSale.saleCode}</strong> kodlu satışı silmek istediğinizden emin misiniz?
                  </p>
                  <p className="text-sm text-gray-500 mb-6">
                    Bu işlem geri alınamaz.
                  </p>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={() => handleDeleteSale(selectedSale.id)}
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-700 transition-colors"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  )
}

// Satış Detay Görünümü Bileşeni
interface SaleDetailViewProps {
  sale: Sale
  onClose: () => void
}

const SaleDetailView: React.FC<SaleDetailViewProps> = ({ sale, onClose }) => {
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
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Satış Detayı</h2>
                <p className="text-gray-600 text-sm">Satış bilgilerini görüntüleyin</p>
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
          {/* Form Bölümleri */}
          <div className="space-y-8">
            {/* Müşteri Bilgileri */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-blue-600 text-sm font-bold">1</span>
                </div>
                Müşteri Bilgileri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Ad Soyad</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.customerName}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">İletişim</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.customerContact}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Adres</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 min-h-[80px]">
                    {sale.customerAddress || 'Adres girilmemiş'}
                  </div>
                </div>
              </div>
            </div>

            {/* Satış Bilgileri */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-emerald-600 text-sm font-bold">2</span>
                </div>
                Satış Bilgileri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Kodu</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 font-mono">
                    {sale.saleCode}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Tarihi</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.saleDate}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Fiyatı (₺)</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 font-bold text-lg">
                    {sale.salePrice} TL
                  </div>
                </div>
              </div>
            </div>

            {/* Ürün Bilgileri */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-amber-600 text-sm font-bold">3</span>
                </div>
                Ürün Bilgileri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Kodu</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 font-mono">
                    {sale.productCode}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Adı</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.productName}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Kategori</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.category}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Renk</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.color}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Bedeni</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.size}
                  </div>
                </div>
              </div>
            </div>

            {/* Kargo Detayları */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-purple-600 text-sm font-bold">4</span>
                </div>
                Kargo Detayları
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Firması</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.cargoCompany || 'Belirtilmemiş'}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Kodu</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 font-mono">
                    {sale.cargoCode || 'Belirtilmemiş'}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Ödeme Seçeneği</label>
                  <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900">
                    {sale.cargoPaymentOption || 'Belirtilmemiş'}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Durumu</label>
                  <div className={`w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 font-medium ${
                    sale.cargoStatus === 'pending' ? 'bg-yellow-100 border-yellow-300' :
                    sale.cargoStatus === 'shipped' ? 'bg-blue-100 border-blue-300' :
                    sale.cargoStatus === 'delivered' ? 'bg-green-100 border-green-300' :
                    sale.cargoStatus === 'cancelled' ? 'bg-red-100 border-red-300' :
                    'bg-gray-100 border-gray-300'
                  }`}>
                    {sale.cargoStatus === 'pending' ? 'Beklemede' : 
                     sale.cargoStatus === 'shipped' ? 'Kargo Ulaştı' : 
                     sale.cargoStatus === 'delivered' ? 'Teslim Edildi' : 
                     sale.cargoStatus === 'cancelled' ? 'İptal Edildi' : 'Bilinmiyor'}
                  </div>
                </div>
              </div>
            </div>

            {/* Açıklama */}
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-slate-600 text-sm font-bold">5</span>
                </div>
                Açıklama
              </h3>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Notları</label>
                <div className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 min-h-[100px]">
                  {sale.notes || 'Not girilmemiş'}
                </div>
              </div>
            </div>
          </div>

          {/* Butonlar */}
          <div className="flex justify-center space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200"
            >
              Kapat
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// Satış Formu Bileşeni
interface SaleFormProps {
  sale?: Sale | null
  sales: Sale[]
  products: any[]
  onSubmit: (saleData: Omit<Sale, 'id'>) => void
  onCancel: () => void
}

const SaleForm: React.FC<SaleFormProps> = ({ sale, sales, products, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    customerName: sale?.customerName || '',
    customerContact: sale?.customerContact || '',
    customerAddress: sale?.customerAddress || '',
    productCode: sale?.productCode || '',
    productName: sale?.productName || '',
    size: sale?.size || '',
    category: sale?.category || '',
    color: sale?.color || '',
    saleCode: sale?.saleCode || '',
    saleDate: sale?.saleDate || new Date().toLocaleDateString('tr-TR'),
    salePrice: sale?.salePrice || 0,
    cargoCompany: sale?.cargoCompany || '',
    cargoCode: sale?.cargoCode || '',
    cargoPaymentOption: sale?.cargoPaymentOption || '',
    cargoStatus: sale?.cargoStatus || 'pending',
    notes: sale?.notes || '',
    showSizeDropdown: false,
    showCargoStatusDropdown: false,
    showCargoPaymentDropdown: false,
    showCargoCompanyDropdown: false
  })

  // Otomatik satış kodu üretimi
  const generateSaleCode = () => {
    const existingCodes = sales.map((s: Sale) => s.saleCode)
    let counter = 1
    let newCode = `LFS${counter.toString().padStart(4, '0')}`
    
    while (existingCodes.includes(newCode)) {
      counter++
      newCode = `LFS${counter.toString().padStart(4, '0')}`
    }
    return newCode
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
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
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {sale ? 'Satış Düzenle' : 'Yeni Satış Ekle'}
                </h2>
                <p className="text-gray-600 text-sm">
                  {sale ? 'Mevcut satış bilgilerini güncelleyin' : 'Yeni satış bilgilerini girin'}
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {/* Form Bölümleri */}
          <div className="space-y-8">
            {/* Müşteri Bilgileri */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-blue-600 text-sm font-bold">1</span>
                </div>
                Müşteri Bilgileri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                 <div>
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Ad Soyad</label>
                   <input
                     type="text"
                     value={formData.customerName}
                     onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                     className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white"
                   />
                 </div>
                                                   <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">İletişim</label>
                    <input
                      type="text"
                      value={formData.customerContact}
                      onChange={(e) => setFormData({ ...formData, customerContact: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white"
                    />
                    
                  </div>
                                 <div className="md:col-span-2">
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Adres</label>
                   <textarea
                     value={formData.customerAddress}
                     onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                     rows={3}
                     className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 transition-all duration-200 bg-white resize-none"
                   />
                 </div>
              </div>
            </div>

            {/* Satış Bilgileri */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-emerald-600 text-sm font-bold">2</span>
                </div>
                Satış Bilgileri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                 <div>
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Kodu</label>
                   <div className="flex gap-2">
                     <input
                       type="text"
                       value={formData.saleCode}
                       onChange={(e) => setFormData({ ...formData, saleCode: e.target.value })}
                       className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all duration-200 bg-white font-mono"
                     />
                    {!sale && (
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, saleCode: generateSaleCode() }))}
                        className="px-3 py-3 bg-emerald-100 hover:bg-emerald-200 text-emerald-600 rounded-xl transition-all duration-200 flex items-center justify-center"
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
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Tarihi</label>
                   <input
                     type="date"
                     value={formData.saleDate.split('.').reverse().join('-')}
                     onChange={(e) => {
                       const date = new Date(e.target.value)
                       setFormData({ ...formData, saleDate: date.toLocaleDateString('tr-TR') })
                     }}
                     className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all duration-200 bg-white"
                   />
                 </div>
                                 <div>
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Fiyatı (₺)</label>
                   <input
                     type="number"
                     min="0"
                     step="0.01"
                     value={formData.salePrice}
                     onChange={(e) => setFormData({ ...formData, salePrice: parseFloat(e.target.value) || 0 })}
                     className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all duration-200 bg-white"
                   />
                 </div>
              </div>
            </div>

                                                   {/* Ürün Bilgileri */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-amber-600 text-sm font-bold">3</span>
                  </div>
                  Ürün Bilgileri
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                     <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Kodu</label>
                     <input
                       type="text"
                       value={formData.productCode}
                       onChange={(e) => {
                         const code = e.target.value
                         setFormData({ ...formData, productCode: code })
                         
                                                  // Ürün kodu yazıldığında otomatik ürün adı, kategori ve renk bulma
                          if (code.trim()) {
                            const foundProduct = products.find(p => p.code === code.trim())
                            if (foundProduct) {
                              setFormData(prev => ({ 
                                ...prev, 
                                productName: foundProduct.name,
                                category: foundProduct.category || '',
                                color: foundProduct.color || '',
                                // Eğer ürünün bedenleri varsa, ilk bedeni otomatik seç
                                size: foundProduct.sizes && foundProduct.sizes.length > 0 ? foundProduct.sizes[0] : prev.size
                              }))
                            }
                          }
                       }}
                       className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white font-mono"
                     />
                   </div>
                                                         <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Adı</label>
                      <input
                        type="text"
                        value={formData.productName || ''}
                        onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white"
                        readOnly
                      />
                    </div>
                                       <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Kategori</label>
                      <input
                        type="text"
                        value={formData.category || ''}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white"
                        readOnly
                      />
                    </div>
                                       <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Renk</label>
                      <input
                        type="text"
                        value={formData.color || ''}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white"
                        readOnly
                      />
                    </div>
                                                                           <div>
                       <label className="block text-sm font-semibold text-gray-700 mb-2">Ürün Bedeni</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showSizeDropdown: !prev.showSizeDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showSizeDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.size ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.size || 'Beden Seçin'}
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
                                  setFormData(prev => ({ ...prev, size, showSizeDropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.size === size
                                    ? 'bg-amber-100 border-amber-300 text-amber-700'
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

                         {/* Kargo Detayları */}
             <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
               <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                 <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                   <span className="text-purple-600 text-sm font-bold">4</span>
                 </div>
                 Kargo Detayları
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                       <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Firması</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showCargoCompanyDropdown: !prev.showCargoCompanyDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showCargoCompanyDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.cargoCompany ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.cargoCompany || 'Kargo Firması Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showCargoCompanyDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showCargoCompanyDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {[
                              'Sürat Kargo',
                              'Aras Kargo',
                              'MNG Kargo',
                              'Yurtiçi Kargo',
                              'HepsiBurada Kargo',
                              'Trendyol Kargo'
                            ].map(company => (
                              <button
                                key={company}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, cargoCompany: company, showCargoCompanyDropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.cargoCompany === company
                                    ? 'bg-purple-100 border-purple-300 text-purple-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {company}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                                   <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Kodu</label>
                    <input
                      type="text"
                      value={formData.cargoCode}
                      onChange={(e) => setFormData({ ...formData, cargoCode: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white font-mono"
                    />
                  </div>
                                                                       <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Ödeme Seçeneği</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showCargoPaymentDropdown: !prev.showCargoPaymentDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showCargoPaymentDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.cargoPaymentOption ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.cargoPaymentOption || 'Ödeme Seçeneği Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showCargoPaymentDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showCargoPaymentDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {[
                              'Gönderici Ödemeli',
                              'Alıcı Ödemeli',
                              'Karma Ödeme'
                            ].map(option => (
                              <button
                                key={option}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, cargoPaymentOption: option, showCargoPaymentDropdown: false }))
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.cargoPaymentOption === option
                                    ? 'bg-purple-100 border-purple-300 text-purple-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                                                                       <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-2">Kargo Durumu</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, showCargoStatusDropdown: !prev.showCargoStatusDropdown }))}
                        onBlur={() => setTimeout(() => setFormData(prev => ({ ...prev, showCargoStatusDropdown: false })), 150)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-300 transition-all duration-200 bg-white text-left flex items-center justify-between"
                      >
                        <span className={formData.cargoStatus ? 'text-gray-900' : 'text-gray-500'}>
                          {formData.cargoStatus === 'pending' ? 'Beklemede' : 
                           formData.cargoStatus === 'shipped' ? 'Kargo Ulaştı' : 
                           formData.cargoStatus === 'delivered' ? 'Teslim Edildi' : 
                           formData.cargoStatus === 'cancelled' ? 'İptal Edildi' : 'Durum Seçin'}
                        </span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${formData.showCargoStatusDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {formData.showCargoStatusDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          <div className="p-2">
                            {[
                              { value: 'pending', label: 'Beklemede' },
                              { value: 'shipped', label: 'Kargo Ulaştı' },
                              { value: 'delivered', label: 'Teslim Edildi' },
                              { value: 'cancelled', label: 'İptal Edildi' }
                            ].map(status => (
                              <button
                                key={status.value}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, cargoStatus: status.value as Sale['cargoStatus'], showCargoStatusDropdown: false }))
                                  // Kargo durumu değiştiğinde localStorage'ı güncelle
                                  if (sale) {
                                    const updatedSale = { ...sale, cargoStatus: status.value as Sale['cargoStatus'] }
                                    const updatedSales = sales.map(s => s.id === sale.id ? updatedSale : s)
                                    localStorage.setItem('sales', JSON.stringify(updatedSales))
                                  }
                                }}
                                className={`w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 text-left ${
                                  formData.cargoStatus === status.value
                                    ? 'bg-purple-100 border-purple-300 text-purple-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {status.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
               </div>
             </div>

            {/* Açıklama */}
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-slate-600 text-sm font-bold">5</span>
                </div>
                Açıklama
              </h3>
                               <div>
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Satış Notları</label>
                   <textarea
                     value={formData.notes}
                     onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                     rows={4}
                     className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-300 transition-all duration-200 bg-white resize-none"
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
              {sale ? 'Satışı Güncelle' : 'Satışı Ekle'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default SalesPage
