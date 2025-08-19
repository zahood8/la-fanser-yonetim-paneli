import Layout from '../components/Layout'
import { useState, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, FileText, Clock, User, Filter, Star } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Note {
  id: string
  title: string
  content: string
  author: string
  role: string
  date: string
  status: 'acil' | 'önemli' | 'normal'
  isFavorite: boolean
}

const NotesPage = () => {
  // State'ler
  const [notes, setNotes] = useState<Note[]>(() => {
    // localStorage'dan notları yükle
    const savedNotes = localStorage.getItem('notes')
    if (savedNotes) {
      return JSON.parse(savedNotes)
    }
    // Varsayılan notlar (ilk kez açılıyorsa)
    return [
      {
        id: '1',
        title: 'Toplantı Notları',
        content: 'Pazartesi günü yapılacak ekibin toplantısı için hazırlık yapılması gerekiyor. Gündem maddeleri ve sunum dosyaları hazırlanmalı.',
        author: 'Zahid Y.',
        role: 'Yönetici',
        date: '25.07.2025',
        status: 'acil',
        isFavorite: true
      },
      {
        id: '2',
        title: 'Proje Planı',
        content: 'Yeni müşteri projesi için detaylı plan hazırlanması ve bütçe hesaplaması yapılması gerekiyor.',
        author: 'Arda Ç.',
        role: 'Çalışan',
        date: '25.07.2025',
        status: 'normal',
        isFavorite: false
      },
      {
        id: '3',
        title: 'Müşteri Görüşmesi',
        content: 'ABC şirketi ile yapılacak görüşme için hazırlık notları ve sunum materyalleri.',
        author: 'Yasin Y.',
        role: 'Yönetici',
        date: '25.07.2025',
        status: 'önemli',
        isFavorite: true
      }
    ]
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedFavorite, setSelectedFavorite] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [deletingNote, setDeletingNote] = useState<Note | null>(null)
  const [viewingNote, setViewingNote] = useState<Note | null>(null)

  // Notlar değiştiğinde localStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes))
  }, [notes])

  // Filtrelenmiş notlar
  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().startsWith(searchTerm.toLowerCase()) ||
                         (note.content && note.content.toLowerCase().startsWith(searchTerm.toLowerCase())) ||
                         note.author.toLowerCase().startsWith(searchTerm.toLowerCase())
    
    const matchesStatus = selectedStatus === 'all' || note.status === selectedStatus
    
    const matchesFavorite = selectedFavorite === 'all' || 
                           (selectedFavorite === 'favorite' && note.isFavorite) ||
                           (selectedFavorite === 'notFavorite' && !note.isFavorite)
    
    // Tarih aralığı kontrolü
    let matchesDate = true
    if (startDate && endDate) {
      const noteDate = new Date(note.date.split('.').reverse().join('-'))
      const start = new Date(startDate)
      const end = new Date(endDate)
      matchesDate = noteDate >= start && noteDate <= end
    } else if (startDate) {
      const noteDate = new Date(note.date.split('.').reverse().join('-'))
      const start = new Date(startDate)
      matchesDate = noteDate >= start
    } else if (endDate) {
      const noteDate = new Date(note.date.split('.').reverse().join('-'))
      const end = new Date(endDate)
      matchesDate = noteDate <= end
    }
    
    return matchesSearch && matchesStatus && matchesFavorite && matchesDate
  })

  // Not ekleme
  const addNote = (noteData: Omit<Note, 'id' | 'author' | 'role'>) => {
    // Kullanıcı bilgilerini localStorage'dan al
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    const currentUsername = localStorage.getItem('currentUsername') || ''
    
    // Kullanıcı adını ve rolünü belirle
    const author = currentUser.name || currentUsername || 'Bilinmeyen Kullanıcı'
    const role = currentUser.role || 'Kullanıcı'
    
    const newNote: Note = {
      ...noteData,
      id: Date.now().toString(),
      author,
      role,
      date: new Date().toLocaleDateString('tr-TR') // Güncel tarih
    }
    setNotes(prev => [newNote, ...prev])
    setShowAddForm(false)
    
    // Yeni not eklendiğinde bildirim gönder
    if ((window as any).addNotification) {
      (window as any).addNotification('notes', `Yeni not eklendi: "${noteData.title}"`)
    }
  }

  // Not düzenleme
  const updateNote = (id: string, noteData: Partial<Omit<Note, 'author' | 'role'>>) => {
    setNotes(prev => prev.map(note => 
      note.id === id ? { ...note, ...noteData, date: new Date().toLocaleDateString('tr-TR') } : note
    ))
    setEditingNote(null)
  }

  // Not silme
  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(note => note.id !== id))
  }

  // Favori toggle
  const toggleFavorite = (id: string) => {
    setNotes(prev => prev.map(note => 
      note.id === id ? { ...note, isFavorite: !note.isFavorite } : note
    ))
  }

  // Durum rengi
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'acil': return 'bg-red-500'
      case 'önemli': return 'bg-yellow-500'
      case 'normal': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  // Durum metni
  const getStatusText = (status: string) => {
    switch (status) {
      case 'acil': return 'Acil'
      case 'önemli': return 'Önemli'
      case 'normal': return 'Normal'
      default: return 'Bilinmiyor'
    }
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
               placeholder="Not Ara..."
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
               className="flex items-center px-6 py-3.5 rounded-2xl transition-all duration-300 hover:scale-102 hover:shadow-xl group border-0 text-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 shadow-lg hover:shadow-2xl"
             >
               <Filter className="h-5 w-5 mr-3 group-hover:scale-110 transition-all duration-300 text-gray-600" />
               <span className="text-sm font-bold">Filtrele</span>
             </button>

             {/* Not Ekle Butonu - Gelişmiş Tasarım */}
             <motion.button
               onClick={() => setShowAddForm(true)}
               whileHover={{ scale: 1.02, y: -1 }}
               whileTap={{ scale: 0.95 }}
               className="flex items-center text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 px-6 py-3.5 rounded-2xl transition-all duration-300 group border-0 shadow-lg hover:shadow-2xl"
             >
               <Plus className="h-5 w-5 mr-3 group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" />
               <span className="text-sm font-bold">Not Ekle</span>
             </motion.button>
          </div>
        </div>

        {/* Not Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 scrollbar-hide scroll-smooth">
          <AnimatePresence>
            {filteredNotes.map((note, index) => (
                             <motion.div
                 key={note.id}
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -20 }}
                 transition={{ duration: 0.3, delay: index * 0.1 }}
                 whileHover={{ scale: 1.01, y: -1 }}
                 onDoubleClick={() => setViewingNote(note)}
                 className="bg-white rounded-2xl shadow-xl border-0 overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col h-[280px] cursor-pointer backdrop-blur-sm"
               >
                                 {/* Kart Header - Gelişmiş Tasarım */}
                 <div className={`p-4 border-b-0 rounded-t-xl ${
                   note.status === 'acil' ? 'bg-gradient-to-r from-red-50 to-red-100 border-red-200' :
                   note.status === 'önemli' ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200' :
                   'bg-gradient-to-r from-green-50 to-green-100 border-green-200'
                 }`}>
                   <div className="flex items-start justify-between mb-2">
                     <h3 className="font-bold text-gray-900 text-lg line-clamp-1">{note.title}</h3>
                     <div className="flex items-center space-x-2">
                       {/* Gelişmiş Durum Badge */}
                       <div className={`px-3 py-1 rounded-full text-xs font-semibold text-white shadow-sm ${
                         note.status === 'acil' ? 'bg-gradient-to-r from-red-500 to-red-600' :
                         note.status === 'önemli' ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                         'bg-gradient-to-r from-green-500 to-green-600'
                       }`}>
                         {getStatusText(note.status)}
                       </div>
                       
                       {/* Gelişmiş Favori Butonu */}
                       <button
                         onClick={() => toggleFavorite(note.id)}
                         className={`p-2 rounded-full transition-all duration-300 transform hover:scale-105 ${
                           note.isFavorite 
                             ? 'text-yellow-500 hover:text-yellow-600 bg-yellow-50 hover:bg-yellow-100' 
                             : 'text-gray-400 hover:text-yellow-500 bg-gray-50 hover:bg-gray-100'
                         }`}
                       >
                         <Star className={`h-4 w-4 ${note.isFavorite ? 'fill-current' : ''}`} />
                       </button>
                     </div>
                   </div>
                 </div>

                                 {/* Kart İçeriği - Gelişmiş Tasarım */}
                 <div className="p-4 flex-1 flex flex-col bg-gradient-to-b from-white to-gray-50">
                   <div className="flex-1">
                     <p className="text-gray-700 text-sm leading-relaxed overflow-hidden font-medium" style={{
                       display: '-webkit-box',
                       WebkitLineClamp: 4,
                       WebkitBoxOrient: 'vertical',
                       lineHeight: '1.6',
                       maxHeight: '6.4rem'
                     }}>
                       {note.content}
                     </p>
                   </div>
                 </div>

                                 {/* Aksiyon Butonları ve Bilgiler - Gelişmiş Tasarım */}
                 <div className="px-4 pb-4 flex items-center justify-between">
                   {/* Sol taraf - Yönetici ve Tarih Bilgileri */}
                   <div className="flex items-center space-x-4 text-xs text-gray-600">
                     <div className="flex items-center space-x-2">
                       <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
                         <User className="h-3 w-3 text-blue-600" />
                       </div>
                       <span className="font-semibold text-gray-800">{note.author} - {note.role}</span>
                     </div>
                     <div className="flex items-center space-x-2">
                       <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                         <Clock className="h-3 w-3 text-green-600" />
                       </div>
                       <span className="font-medium text-gray-800">{note.date}</span>
                     </div>
                   </div>
                   
                   {/* Sağ taraf - Aksiyon Butonları */}
                   <div className="flex items-center space-x-2">
                     <button
                       onClick={() => setEditingNote(note)}
                       className="p-2.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-xl transition-all duration-300 transform hover:scale-102 hover:shadow-md"
                       title="Düzenle"
                     >
                       <Edit className="h-4 w-4" />
                     </button>
                     <button
                       onClick={() => setDeletingNote(note)}
                       className="p-2.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-xl transition-all duration-300 transform hover:scale-102 hover:shadow-md"
                       title="Sil"
                     >
                       <Trash2 className="h-4 w-4" />
                     </button>
                   </div>
                 </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

                 {/* Boş Durum - Gelişmiş Tasarım */}
         {filteredNotes.length === 0 && (
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             className="text-center py-16"
           >
             <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
               <FileText className="h-12 w-12 text-gray-400" />
             </div>
             <h3 className="text-xl font-bold text-gray-900 mb-3">Not Bulunamadı</h3>
             <p className="text-gray-600 text-lg">Arama kriterlerinize uygun not bulunamadı.</p>
             <div className="mt-6">
               <button
                 onClick={() => setShowAddForm(true)}
                 className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-102 shadow-lg hover:shadow-xl"
               >
                 İlk Notu Ekle
               </button>
             </div>
           </motion.div>
         )}

        {/* Not Ekleme/Düzenleme Modal */}
        {(showAddForm || editingNote) && (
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
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingNote ? 'Notu Düzenle' : 'Yeni Not Ekle'}
                </h2>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                                 const noteData = {
                   title: formData.get('title') as string,
                   content: formData.get('content') as string,
                   status: formData.get('status') as 'acil' | 'önemli' | 'normal',
                   date: new Date().toLocaleDateString('tr-TR'),
                   isFavorite: false
                 }

                if (editingNote) {
                  updateNote(editingNote.id, noteData)
                } else {
                  addNote(noteData)
                }
              }} className="p-6 space-y-4">
                                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Başlık</label>
                   <input
                     type="text"
                     name="title"
                     defaultValue={editingNote?.title}
                     required
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                   />
                 </div>

                

                                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Durum</label>
                   <select
                     name="status"
                     defaultValue={editingNote?.status || 'normal'}
                     required
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                   >
                     <option value="acil">Acil</option>
                     <option value="önemli">Önemli</option>
                     <option value="normal">Normal</option>
                   </select>
                 </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Not İçeriği</label>
                  <textarea
                    name="content"
                    defaultValue={editingNote?.content}
                    required
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false)
                      setEditingNote(null)
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    İptal
                  </button>
                                     <button
                     type="submit"
                     className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                   >
                     {editingNote ? 'Güncelle' : 'Ekle'}
                   </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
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
              className="bg-white rounded-xl shadow-2xl w-full max-w-md"
            >
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">Filtreleme</h3>
              </div>

                                                           <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Durum</label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                    >
                      <option value="all">Tüm Durumlar</option>
                      <option value="acil">Acil</option>
                      <option value="önemli">Önemli</option>
                      <option value="normal">Normal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Favori</label>
                    <select
                      value={selectedFavorite}
                      onChange={(e) => setSelectedFavorite(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                    >
                      <option value="all">Tüm Notlar</option>
                      <option value="favorite">Sadece Favoriler</option>
                      <option value="notFavorite">Favori Olmayanlar</option>
                    </select>
                  </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Başlangıç Tarihi</label>
                   <input
                     type="date"
                     value={startDate}
                     onChange={(e) => setStartDate(e.target.value)}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                   />
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Bitiş Tarihi</label>
                   <input
                     type="date"
                     value={endDate}
                     onChange={(e) => setEndDate(e.target.value)}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                   />
                 </div>
               </div>

              <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
                                 <button
                   onClick={() => {
                     setSelectedStatus('all')
                     setSelectedFavorite('all')
                     setStartDate('')
                     setEndDate('')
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

        {/* Silme Onay Modal */}
        {deletingNote && (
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
              className="bg-white rounded-xl shadow-2xl w-full max-w-md"
            >
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <Trash2 className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Notu Sil</h3>
                    <p className="text-sm text-gray-500">Bu işlem geri alınamaz</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <p className="text-gray-700 mb-4">
                  <span className="font-medium">"{deletingNote.title}"</span> başlıklı notu silmek istediğinizden emin misiniz?
                </p>
                <p className="text-sm text-gray-500">
                  Bu not kalıcı olarak silinecek ve geri yüklenemeyecek.
                </p>
              </div>

              <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
                <button
                  onClick={() => setDeletingNote(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={() => {
                    deleteNote(deletingNote.id)
                    setDeletingNote(null)
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Evet, Sil
                </button>
              </div>
            </motion.div>
          </motion.div>
                 )}

         {/* Not Detay Modal */}
         {viewingNote && (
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
               className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
             >
               {/* Modal Header */}
               <div className="p-6 border-b border-gray-200">
                 <div className="flex items-start justify-between">
                   <div className="flex-1">
                     <h2 className="text-2xl font-bold text-gray-900 mb-2">{viewingNote.title}</h2>
                     <div className="flex items-center space-x-4 text-sm text-gray-500">
                       <div className="flex items-center space-x-2">
                         <User className="h-4 w-4" />
                         <span>{viewingNote.author} - {viewingNote.role}</span>
                       </div>
                       <div className="flex items-center space-x-2">
                         <Clock className="h-4 w-4" />
                         <span>{viewingNote.date}</span>
                       </div>
                     </div>
                   </div>
                   <div className="flex items-center space-x-2 ml-4">
                     {/* Durum Badge */}
                     <div className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(viewingNote.status)}`}>
                       {getStatusText(viewingNote.status)}
                     </div>
                     {/* Favori İkonu */}
                     <button
                       onClick={() => toggleFavorite(viewingNote.id)}
                       className={`p-2 rounded-full transition-colors ${
                         viewingNote.isFavorite 
                           ? 'text-yellow-500 hover:text-yellow-600' 
                           : 'text-gray-400 hover:text-yellow-500'
                       }`}
                     >
                       <Star className={`h-5 w-5 ${viewingNote.isFavorite ? 'fill-current' : ''}`} />
                     </button>
                   </div>
                 </div>
               </div>

               {/* Modal Content */}
               <div className="p-6">
                 <div className="mb-6">
                   <h3 className="text-lg font-semibold text-gray-900 mb-3">Not İçeriği</h3>
                   <div className="bg-gray-50 rounded-lg p-4">
                     <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{viewingNote.content}</p>
                   </div>
                 </div>

                 {/* Aksiyon Butonları */}
                 <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                   <button
                     onClick={() => setViewingNote(null)}
                     className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                   >
                     Kapat
                   </button>
                   <button
                     onClick={() => {
                       setViewingNote(null)
                       setEditingNote(viewingNote)
                     }}
                     className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                   >
                     Düzenle
                   </button>
                 </div>
               </div>
             </motion.div>
           </motion.div>
         )}
       </div>
     </Layout>
   )
 }

export default NotesPage
