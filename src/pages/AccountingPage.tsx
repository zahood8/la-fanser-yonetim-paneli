import Layout from '../components/Layout'
import { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, TrendingUp, TrendingDown, Filter, Calculator } from 'lucide-react'
import { apiService, type AccountingRecord, type CreateAccountingRecord } from '../services/api'
import CountUp from 'react-countup'
import { motion } from 'framer-motion'

const AccountingPage = () => {
  // API'den veri yükleme
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [records, setRecords] = useState<AccountingRecord[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingRecord, setEditingRecord] = useState<AccountingRecord | null>(null)
  const [selectedRecord, setSelectedRecord] = useState<AccountingRecord | null>(null)
  const [deleteConfirmRecord, setDeleteConfirmRecord] = useState<AccountingRecord | null>(null)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [filterStartDate, setFilterStartDate] = useState('')
  const [filterEndDate, setFilterEndDate] = useState('')

  // API'den verileri yükle
  useEffect(() => {
    const loadRecords = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await apiService.getAllRecords()
        setRecords(data)
      } catch (err) {
        if (err instanceof Error) {
          setError(`Veriler yüklenirken hata oluştu: ${err.message}`)
        } else {
          setError('Veriler yüklenirken hata oluştu')
        }
        console.error('Failed to load records:', err)
      } finally {
        setLoading(false)
      }
    }

    loadRecords()
  }, [])

  // Editing record için selectedDate'i ayarla
  useEffect(() => {
    if (editingRecord) {
      setSelectedDate(editingRecord.date)
    } else {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const todayString = `${year}-${month}-${day}`;
      setSelectedDate(todayString)
    }
  }, [editingRecord])

  // Modal dışına tıklandığında tarih seçiciyi kapat
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showDatePicker) {
        const target = event.target as Element;
        if (!target.closest('.date-picker-container')) {
          setShowDatePicker(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDatePicker]);

  // Filtrelenmiş kayıtlar
  const filteredRecords = records.filter(record => {
    const matchesSearch = record.name.toLowerCase().startsWith(searchTerm.toLowerCase()) ||
                         (record.description && record.description.toLowerCase().startsWith(searchTerm.toLowerCase()))
    const matchesType = filterType === 'all' || record.type === filterType
    
    // Tarih filtresi
    let matchesDate = true
    if (filterStartDate && filterEndDate) {
      const recordDate = new Date(record.date)
      const startDate = new Date(filterStartDate)
      const endDate = new Date(filterEndDate)
      matchesDate = recordDate >= startDate && recordDate <= endDate
    } else if (filterStartDate) {
      const recordDate = new Date(record.date)
      const startDate = new Date(filterStartDate)
      matchesDate = recordDate >= startDate
    } else if (filterEndDate) {
      const recordDate = new Date(record.date)
      const endDate = new Date(filterEndDate)
      matchesDate = recordDate <= endDate
    }
    
    return matchesSearch && matchesType && matchesDate
  })

  // Toplam hesaplamalar
  const totalIncome = records.filter(r => r.type === 'income').reduce((sum, r) => sum + r.amount, 0)
  const totalExpense = records.filter(r => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0)
  const netAmount = totalIncome - totalExpense

  // Kayıt ekleme
  const addRecord = async (recordData: CreateAccountingRecord) => {
    try {
      setLoading(true)
      const newRecord = await apiService.createRecord(recordData)
      // Yeni kayıt en üste eklenir
      setRecords(prev => [newRecord, ...prev])
      setShowAddForm(false)
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const todayString = `${year}-${month}-${day}`;
      setSelectedDate(todayString)
      setShowDatePicker(false)
    } catch (err) {
      if (err instanceof Error) {
        setError(`Kayıt eklenirken hata oluştu: ${err.message}`)
      } else {
        setError('Kayıt eklenirken hata oluştu')
      }
      console.error('Failed to add record:', err)
    } finally {
      setLoading(false)
    }
  }

  // Kayıt düzenleme
  const updateRecord = async (id: string, recordData: Partial<AccountingRecord>) => {
    try {
      setLoading(true)
      const updatedRecord = await apiService.updateRecord(id, recordData)
      // Güncellenen kayıt en üste taşınır
      setRecords(prev => {
        const filtered = prev.filter(record => record.id !== id)
        return [updatedRecord, ...filtered]
      })
      setEditingRecord(null)
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const todayString = `${year}-${month}-${day}`;
      setSelectedDate(todayString)
      setShowDatePicker(false)
    } catch (err) {
      if (err instanceof Error) {
        setError(`Kayıt güncellenirken hata oluştu: ${err.message}`)
      } else {
        setError('Kayıt güncellenirken hata oluştu')
      }
      console.error('Failed to update record:', err)
    } finally {
      setLoading(false)
    }
  }

  // Kayıt silme
  const deleteRecord = async (id: string) => {
    try {
      setLoading(true)
      await apiService.deleteRecord(id)
      setRecords(prev => prev.filter(record => record.id !== id))
      setDeleteConfirmRecord(null)
    } catch (err) {
      if (err instanceof Error) {
        setError(`Kayıt silinirken hata oluştu: ${err.message}`)
      } else {
        setError('Kayıt silinirken hata oluştu')
      }
      console.error('Failed to delete record:', err)
    } finally {
      setLoading(false)
    }
  }

  // Tarih formatı
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR')
  }

  // Para formatı
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0
    }).format(amount)
  }

  return (
    <Layout>
      <div className="p-6 scrollbar-hide">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          {/* Arama - Mobilde tam genişlik */}
          <div className="relative w-full lg:w-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              placeholder="Gelir/Gider Ara..."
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
            {/* Filtrele Butonu - Gelişmiş Tasarım */}
            <button
              onClick={() => setShowFilterModal(true)}
              className={`flex items-center px-6 py-3.5 rounded-2xl transition-all duration-300 hover:scale-102 hover:shadow-xl group border-0 text-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 shadow-lg hover:shadow-2xl ${
                filterType !== 'all' || filterStartDate || filterEndDate
                  ? 'text-blue-700 from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200'
                  : ''
              }`}
            >
              <Filter className="h-5 w-5 mr-3 group-hover:scale-110 transition-all duration-300 text-gray-600" />
              <span className="text-sm font-bold">
                {filterType !== 'all' || filterStartDate || filterEndDate ? 'Filtreli' : 'Filtrele'}
              </span>
            </button>

            {/* Ekleme Butonu - Gelişmiş Tasarım */}
            <motion.button
              onClick={() => setShowAddForm(true)}
              disabled={loading}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 px-6 py-3.5 rounded-2xl transition-all duration-300 group border-0 shadow-lg hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-5 w-5 mr-3 group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" />
              <span className="text-sm font-bold">Gelir/Gider Ekle</span>
            </motion.button>
          </div>
        </div>

        {/* Loading ve Error State'leri */}
        {loading && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span className="text-blue-800 font-medium">Veriler yükleniyor...</span>
              <div className="text-xs text-blue-600">
                Sunucuya bağlanılıyor...
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">!</span>
              </div>
              <div className="flex-1">
                <span className="text-red-800 font-medium">{error}</span>
                <div className="text-xs text-red-600 mt-1">
                  Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setError(null)
                    // Sayfayı yeniden yükle
                    window.location.reload()
                  }}
                  className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  Yeniden Dene
                </button>
                <button
                  onClick={() => setError(null)}
                  className="text-red-600 hover:text-red-800 p-1 hover:bg-red-100 rounded"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Özet Kartları */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 mb-6">
          {/* Toplam Gelir */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="p-6 rounded-xl shadow-xl border-0 overflow-hidden relative"
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
            }}
          >
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/90 mb-2">Toplam Gelir</p>
                <p className="text-3xl font-bold text-white">
                  <CountUp 
                    start={0} 
                    end={totalIncome} 
                    duration={2} 
                    separator="," 
                    decimals={0}
                    prefix="₺"
                  />
                </p>
              </div>
              <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm">
                <TrendingUp className="h-7 w-7 text-white" />
              </div>
            </div>
          </motion.div>

          {/* Toplam Gider */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="p-6 rounded-xl shadow-xl border-0 overflow-hidden relative"
            style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
            }}
          >
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/90 mb-2">Toplam Gider</p>
                <p className="text-3xl font-bold text-white">
                  <CountUp 
                    start={0} 
                    end={totalExpense} 
                    duration={2} 
                    delay={0.5}
                    separator="," 
                    decimals={0}
                    prefix="₺"
                  />
                </p>
              </div>
              <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm">
                <TrendingDown className="h-7 w-7 text-white" />
              </div>
            </div>
          </motion.div>

          {/* Net Para */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="p-6 rounded-xl shadow-xl border-0 overflow-hidden relative"
            style={{
              background: netAmount >= 0 
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
            }}
          >
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/90 mb-2">Net Para</p>
                <p className="text-3xl font-bold text-white">
                  <CountUp 
                    start={0} 
                    end={Math.abs(netAmount)} 
                    duration={2} 
                    delay={1}
                    separator="," 
                    decimals={0}
                    prefix={netAmount >= 0 ? "₺" : "-₺"}
                  />
                </p>
              </div>
              <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm">
                <Calculator className="h-7 w-7 text-white" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Veri Tablosu */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Tablo Header - Mobilde gizli */}
          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
              <colgroup>
                <col className="w-2/5" /> {/* Ad - 40% */}
                <col className="w-1/5" /> {/* Gelir/Gider - 20% */}
                <col className="w-1/5" /> {/* Ücret - 20% */}
                <col className="w-1/5" /> {/* Tarih - 20% */}
                <col className="w-1/5" /> {/* Aksiyon - 20% */}
              </colgroup>
              <thead className="bg-gray-50 hidden lg:table-header-group">
                <tr>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Ad</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Gelir/Gider</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Ücret</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-xs font-medium text-gray-500 uppercase tracking-wider">Aksiyon</th>
                </tr>
              </thead>
            </table>
          </div>
          
          {/* Tablo Body - Scroll Edilebilir, Mobilde esnek yükseklik */}
          <div className="overflow-y-auto lg:h-[400px] scrollbar-hide scroll-smooth">
            <table className="w-full table-fixed">
              <colgroup>
                <col className="w-2/5" /> {/* Ad - 40% */}
                <col className="w-1/5" /> {/* Gelir/Gider - 20% */}
                <col className="w-1/5" /> {/* Ücret - 20% */}
                <col className="w-1/5" /> {/* Tarih - 20% */}
                <col className="w-1/5" /> {/* Aksiyon - 20% */}
              </colgroup>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record, index) => (
                    <>
                      {/* Desktop Tablo Satırı */}
                      <motion.tr 
                        key={`desktop-${record.id}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        whileHover={{ 
                          scale: 1.01, 
                          backgroundColor: "#f8fafc",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                        }}
                        className="cursor-pointer hidden lg:table-row"
                        onClick={() => setSelectedRecord(record)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="text-sm font-medium text-gray-900">{record.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            record.type === 'income' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {record.type === 'income' ? 'Gelir' : 'Gider'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className={`text-sm font-medium ${
                            record.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatCurrency(record.amount)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900">
                          {formatDate(record.date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                          <div className="flex items-center space-x-2 justify-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingRecord(record);
                              }}
                              className="text-blue-600 hover:text-blue-900 transition-colors"
                              title="Düzenle"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteConfirmRecord(record);
                              }}
                              className="text-red-600 hover:text-red-900 transition-colors"
                              title="Sil"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>

                      {/* Mobil Kart Formatı */}
                      <motion.div
                        key={`mobile-${record.id}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        whileHover={{ scale: 1.02 }}
                        className="lg:hidden bg-white border border-gray-200 rounded-lg p-4 mb-3 cursor-pointer"
                        onClick={() => setSelectedRecord(record)}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-gray-900 text-lg">{record.name}</h3>
                          <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                            record.type === 'income' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {record.type === 'income' ? 'Gelir' : 'Gider'}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between mb-3">
                          <span className={`text-lg font-bold ${
                            record.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatCurrency(record.amount)}
                          </span>
                          <span className="text-sm text-gray-500">{formatDate(record.date)}</span>
                        </div>

                        <div className="flex items-center justify-end space-x-3 pt-3 border-t border-gray-100">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingRecord(record);
                            }}
                            className="text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-lg hover:bg-blue-50"
                            title="Düzenle"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmRecord(record);
                            }}
                            className="text-red-600 hover:text-red-800 transition-colors p-2 rounded-lg hover:bg-red-50"
                            title="Sil"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </motion.div>
                    </>
                  ))
                ) : (
                  // Arama sonucu yoksa boş mesaj göster
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center space-y-2">
                        <Search className="h-8 w-8 text-gray-300" />
                        <p className="text-sm font-medium">Arama sonucu bulunamadı</p>
                        <p className="text-xs text-gray-400">Farklı anahtar kelimeler deneyin</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Gelir/Gider Ekleme/Düzenleme Modal */}
        {(showAddForm || editingRecord) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto mx-2 scrollbar-hide">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingRecord ? 'Kaydı Düzenle' : 'Yeni Gelir/Gider Ekle'}
                </h2>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                const recordData = {
                  name: formData.get('name') as string,
                  type: formData.get('type') as 'income' | 'expense',
                  amount: Number(formData.get('amount')),
                  date: selectedDate,
                  description: formData.get('description') as string,
                  paymentMethod: formData.get('paymentMethod') as string,
                  status: 'paid' as const
                }

                if (editingRecord) {
                  updateRecord(editingRecord.id, recordData)
                } else {
                  addRecord(recordData)
                }
              }} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ad</label>
                    <input
                      type="text"
                      name="name"
                      defaultValue={editingRecord?.name}
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck="false"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tür</label>
                    <select
                      name="type"
                      defaultValue={editingRecord?.type || 'income'}
                      autoComplete="off"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                    >
                      <option value="income">Gelir</option>
                      <option value="expense">Gider</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ücret (₺)</label>
                    <input
                      type="number"
                      name="amount"
                      defaultValue={editingRecord?.amount}
                      autoComplete="off"
                      required
                      min="0"
                      step="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tarih</label>
                    <div className="relative">
                      <input
                        type="text"
                        name="date"
                        value={(() => {
                          const [year, month, day] = selectedDate.split('-').map(Number);
                          const date = new Date(year, month - 1, day);
                          return date.toLocaleDateString('tr-TR');
                        })()}
                        onClick={() => setShowDatePicker(true)}
                        readOnly
                        autoComplete="off"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 cursor-pointer bg-white"
                        placeholder="Tarih seçin"
                      />
                      <button
                        type="button"
                        onClick={() => setShowDatePicker(true)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded transition-colors"
                      >
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                    
                    {/* Modern Tarih Seçici */}
                    {showDatePicker && (
                      <div className="date-picker-container absolute z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-3 min-w-[280px] left-0">
                        <div className="flex items-center justify-between mb-3">
                          <button
                            type="button"
                            onClick={() => {
                              const currentDate = new Date(selectedDate);
                              currentDate.setMonth(currentDate.getMonth() - 1);
                              setSelectedDate(currentDate.toISOString().split('T')[0]);
                            }}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                          </button>
                          
                          <h3 className="text-base font-semibold text-gray-900">
                            {(() => {
                              const [year, month, day] = selectedDate.split('-').map(Number);
                              const date = new Date(year, month - 1, day);
                              return date.toLocaleDateString('tr-TR', { 
                                day: 'numeric',
                                month: 'long', 
                                year: 'numeric' 
                              });
                            })()}
                          </h3>
                          
                          <button
                            type="button"
                            onClick={() => {
                              const currentDate = new Date(selectedDate);
                              currentDate.setMonth(currentDate.getMonth() + 1);
                              setSelectedDate(currentDate.toISOString().split('T')[0]);
                            }}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-7 gap-1 mb-2">
                          {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(day => (
                            <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
                              {day}
                            </div>
                          ))}
                        </div>
                        
                        <div className="grid grid-cols-7 gap-1">
                          {(() => {
                            const currentDate = new Date(selectedDate);
                            const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
                            const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
                            const startDate = new Date(firstDay);
                            startDate.setDate(startDate.getDate() - firstDay.getDay() + 1);
                            
                            const days = [];
                            for (let i = 0; i < 42; i++) {
                              const date = new Date(startDate);
                              date.setDate(startDate.getDate() + i);
                              
                              if (date > lastDay && i > 6) break;
                              
                              const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                              const selectedYear = parseInt(selectedDate.split('-')[0]);
                              const selectedMonth = parseInt(selectedDate.split('-')[1]);
                              const selectedDay = parseInt(selectedDate.split('-')[2]);
                              const isSelected = date.getFullYear() === selectedYear && 
                                               date.getMonth() === selectedMonth - 1 && 
                                               date.getDate() === selectedDay;
                              const today = new Date();
                              const isToday = date.getFullYear() === today.getFullYear() && 
                                             date.getMonth() === today.getMonth() && 
                                             date.getDate() === today.getDate();
                              
                              days.push(
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => {
                                    const year = date.getFullYear();
                                    const month = String(date.getMonth() + 1).padStart(2, '0');
                                    const day = String(date.getDate()).padStart(2, '0');
                                    const dateString = `${year}-${month}-${day}`;
                                    setSelectedDate(dateString);
                                    setShowDatePicker(false);
                                  }}
                                  className={`w-7 h-7 text-xs rounded-lg transition-all duration-200 ${
                                    isSelected
                                      ? 'bg-blue-600 text-white font-semibold'
                                      : isToday
                                      ? 'bg-blue-100 text-blue-800 font-semibold'
                                      : isCurrentMonth
                                      ? 'text-gray-900 hover:bg-gray-100'
                                      : 'text-gray-400'
                                  }`}
                                >
                                  {date.getDate()}
                                </button>
                              );
                            }
                            return days;
                          })()}
                        </div>
                        
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                const today = new Date();
                                const year = today.getFullYear();
                                const month = String(today.getMonth() + 1).padStart(2, '0');
                                const day = String(today.getDate()).padStart(2, '0');
                                const todayString = `${year}-${month}-${day}`;
                                setSelectedDate(todayString);
                                setShowDatePicker(false);
                              }}
                              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Bugün
                            </button>
                            <span className="text-xs text-gray-500">
                              Seçili: {(() => {
                                const [year, month, day] = selectedDate.split('-').map(Number);
                                const date = new Date(year, month - 1, day);
                                return date.toLocaleDateString('tr-TR');
                              })()}
                            </span>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => setShowDatePicker(false)}
                            className="text-xs text-gray-600 hover:text-gray-800 font-medium"
                          >
                            Kapat
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ödeme Yöntemi</label>
                  <select
                    name="paymentMethod"
                    defaultValue={editingRecord?.paymentMethod || 'Banka Transferi'}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                  >
                    <option value="Banka Transferi">Banka Transferi</option>
                    <option value="Nakit">Nakit</option>
                    <option value="Kredi Kartı">Kredi Kartı</option>
                    <option value="Çek">Çek</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Açıklama</label>
                  <textarea
                    name="description"
                    defaultValue={editingRecord?.description}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                  />
                </div>



                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false)
                      setEditingRecord(null)
                      const today = new Date();
                      const year = today.getFullYear();
                      const month = String(today.getMonth() + 1).padStart(2, '0');
                      const day = String(today.getDate()).padStart(2, '0');
                      const todayString = `${year}-${month}-${day}`;
                      setSelectedDate(todayString)
                      setShowDatePicker(false)
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    {editingRecord ? 'Güncelle' : 'Ekle'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

                {/* Detay Görüntüleme Modal */}
        {selectedRecord && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg transform transition-all duration-300 scale-100">
              {/* Header */}
              <div className="relative p-4 bg-gradient-to-r from-gray-50 to-white rounded-t-2xl">
                <div className="absolute top-3 right-3">
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-md border border-gray-200/50"
                  >
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center shadow-lg ${
                    selectedRecord.type === 'income' 
                      ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' 
                      : 'bg-gradient-to-br from-rose-400 to-rose-600'
                  }`}>
                    {selectedRecord.type === 'income' ? (
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                      </svg>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 mb-2">{selectedRecord.name}</h2>
                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                    selectedRecord.type === 'income' 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {selectedRecord.type === 'income' ? '💰 Gelir' : '💸 Gider'}
                  </span>
                </div>
              </div>
              
              {/* Content */}
              <div className="p-4">
                {/* Amount Card */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 mb-4 shadow-md">
                  <div className="text-center">
                    <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">Toplam Tutar</p>
                    <p className={`text-2xl font-bold ${
                      selectedRecord.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {formatCurrency(selectedRecord.amount)}
                    </p>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="space-y-3">
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-200/50">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Tarih</p>
                        <p className="text-sm font-semibold text-gray-900">{formatDate(selectedRecord.date)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200/50">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m2 0h5m-1-8a1 1 0 11-2 0 1 1 0 012 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Ödeme Yöntemi</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedRecord.paymentMethod}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="mt-4">
                  <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Açıklama</label>
                  <textarea
                    value={selectedRecord.description || ''}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm"
                    readOnly
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Silme Onay Modal */}
        {deleteConfirmRecord && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md transform transition-all duration-300 scale-100">
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <Trash2 className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Kayıt Sil</h3>
                    <p className="text-sm text-gray-600">Bu işlem geri alınamaz</p>
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="p-6">
                <p className="text-gray-700 mb-6">
                  <span className="font-semibold">"{deleteConfirmRecord.name}"</span> adlı kaydı silmek istediğinizden emin misiniz?
                </p>
                
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Tür:</span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      deleteConfirmRecord.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {deleteConfirmRecord.type === 'income' ? 'Gelir' : 'Gider'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-gray-600">Tutar:</span>
                    <span className={`text-sm font-semibold ${
                      deleteConfirmRecord.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(deleteConfirmRecord.amount)}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex space-x-3 p-6 border-t border-gray-200">
                <button
                  onClick={() => setDeleteConfirmRecord(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
                >
                  İptal
                </button>
                <button
                  onClick={() => deleteRecord(deleteConfirmRecord.id)}
                  className="flex-1 px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors font-medium"
                >
                  Sil
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Filtreleme Modal */}
        {showFilterModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg transform transition-all duration-300 scale-100 scrollbar-hide">
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Filter className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Filtreleme</h3>
                    <p className="text-sm text-gray-600">Gelir/Gider ve tarih filtreleri</p>
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="p-6 space-y-4">
                {/* Gelir/Gider Filtresi */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gelir/Gider Türü</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                  >
                    <option value="all">Tümü</option>
                    <option value="income">Sadece Gelir</option>
                    <option value="expense">Sadece Gider</option>
                  </select>
                </div>

                {/* Tarih Aralığı */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Tarih Aralığı</label>
                  <div className="grid grid-cols-2 gap-4">
                    {/* Başlangıç Tarihi */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">Başlangıç</label>
                      <input
                        type="date"
                        value={filterStartDate}
                        onChange={(e) => setFilterStartDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 bg-white transition-all duration-200 hover:border-gray-300 hover:shadow-sm cursor-pointer"
                      />
                      {filterStartDate && (
                        <div className="mt-2 flex items-center space-x-2">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {new Date(filterStartDate).toLocaleDateString('tr-TR', { 
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                          <button
                            onClick={() => setFilterStartDate('')}
                            className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                          >
                            Temizle
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Bitiş Tarihi */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">Bitiş</label>
                      <input
                        type="date"
                        value={filterEndDate}
                        onChange={(e) => setFilterEndDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300 bg-white transition-all duration-200 hover:border-gray-300 hover:shadow-sm cursor-pointer"
                      />
                      {filterEndDate && (
                        <div className="mt-2 flex items-center space-x-2">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {new Date(filterEndDate).toLocaleDateString('tr-TR', { 
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                          <button
                            onClick={() => setFilterEndDate('')}
                            className="text-green-600 hover:text-green-800 text-xs font-medium"
                          >
                            Temizle
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Hızlı Tarih Seçenekleri */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        const today = new Date()
                        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
                        setFilterStartDate(weekAgo.toISOString().split('T')[0])
                        setFilterEndDate(today.toISOString().split('T')[0])
                      }}
                      className="px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
                    >
                      Son 7 Gün
                    </button>
                    <button
                      onClick={() => {
                        const today = new Date()
                        const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate())
                        setFilterStartDate(monthAgo.toISOString().split('T')[0])
                        setFilterEndDate(today.toISOString().split('T')[0])
                      }}
                      className="px-3 py-2 text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200"
                    >
                      Son 30 Gün
                    </button>
                    <button
                      onClick={() => {
                        const today = new Date()
                        const yearStart = new Date(today.getFullYear(), 0, 1)
                        setFilterStartDate(yearStart.toISOString().split('T')[0])
                        setFilterEndDate(today.toISOString().split('T')[0])
                      }}
                      className="px-3 py-2 text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors border border-purple-200"
                    >
                      Bu Yıl
                    </button>
                  </div>
                </div>

                {/* Aktif Filtreler Gösterimi */}
                {(filterType !== 'all' || filterStartDate || filterEndDate) && (
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                    <p className="text-xs font-semibold text-blue-800 mb-2">Aktif Filtreler:</p>
                    <div className="space-y-1">
                      {filterType !== 'all' && (
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-blue-600">Tür:</span>
                          <span className="text-xs font-medium text-blue-800">
                            {filterType === 'income' ? 'Gelir' : 'Gider'}
                          </span>
                        </div>
                      )}
                      {filterStartDate && (
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-blue-600">Başlangıç:</span>
                          <span className="text-xs font-medium text-blue-800">
                            {new Date(filterStartDate).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                      )}
                      {filterEndDate && (
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-blue-600">Bitiş:</span>
                          <span className="text-xs font-medium text-blue-800">
                            {new Date(filterEndDate).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Actions */}
              <div className="flex space-x-3 p-6 border-t border-gray-200">
                <button
                  onClick={() => {
                    setFilterType('all')
                    setFilterStartDate('')
                    setFilterEndDate('')
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
                >
                  Filtreleri Temizle
                </button>
                <button
                  onClick={() => setShowFilterModal(false)}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                >
                  Uygula
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default AccountingPage
