import Layout from '../components/Layout'
import { useState, useEffect } from 'react'
import { Package, TrendingUp, Clock, XCircle, ShoppingCart, Search, Truck, MapPin, Calendar } from 'lucide-react'

const DashboardPage = () => {
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeSales: 0,
    readyForSale: 0,
    notForSale: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  

  const [recentShipments, setRecentShipments] = useState([
    {
      id: 'TRK001',
      trackingNumber: 'LF123456789',
      customerName: 'Ahmet Yılmaz',
      destination: 'İstanbul, Kadıköy',
      status: 'Yolda',
      estimatedDelivery: '2024-01-20',
      currentLocation: 'Ankara Transfer Merkezi',
      lastUpdate: '2 saat önce'
    },
    {
      id: 'TRK002',
      trackingNumber: 'LF987654321',
      customerName: 'Fatma Demir',
      destination: 'Ankara, Çankaya',
      status: 'Teslim Edildi',
      estimatedDelivery: '2024-01-18',
      currentLocation: 'Teslim Edildi',
      lastUpdate: '1 gün önce'
    },
    {
      id: 'TRK003',
      trackingNumber: 'LF456789123',
      customerName: 'Mehmet Kaya',
      destination: 'İzmir, Konak',
      status: 'Hazırlanıyor',
      estimatedDelivery: '2024-01-22',
      currentLocation: 'Depo',
      lastUpdate: '4 saat önce'
    }
  ])

  useEffect(() => {
    try {
      // localStorage'dan ürünleri al
      const savedProducts = localStorage.getItem('products')
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts)
        setProducts(parsed)
        
        // İstatistikleri hesapla
        const totalProducts = parsed.length
        const activeSales = parsed.filter((p: any) => p.status === 'satışta').length
        const readyForSale = parsed.filter((p: any) => p.status === 'satışa-hazır').length
        const notForSale = parsed.filter((p: any) => p.status === 'satışta-değil').length
        
        setStats({
          totalProducts,
          activeSales,
          readyForSale,
          notForSale
        })
      }

      // localStorage'dan satışları al
      const savedSales = localStorage.getItem('sales')
      if (savedSales) {
        const parsed = JSON.parse(savedSales)
        setSales(parsed)
      }
      
      setLoading(false)
         } catch (error) {
       console.error('Dashboard error:', error)
       setError(error instanceof Error ? error.message : 'Bilinmeyen hata oluştu')
       setLoading(false)
     }
  }, [])



  // Kargo durumu rengi
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Teslim Edildi': return 'bg-green-100 text-green-800'
      case 'Yolda': return 'bg-blue-100 text-blue-800'
      case 'Hazırlanıyor': return 'bg-yellow-100 text-yellow-800'
      case 'İptal Edildi': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Kargo durumu ikonu
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Teslim Edildi': return '✅'
      case 'Yolda': return '🚚'
      case 'Hazırlanıyor': return '📦'
      case 'İptal Edildi': return '❌'
      default: return '📋'
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Yükleniyor...</p>
          </div>
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout>
        <div className="p-6">
          <div className="text-center py-20">
            <div className="text-red-600 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Hata Oluştu</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      </Layout>
    )
  }

  const StatCard = ({ title, value, icon: Icon, gradient, iconBg, iconColor }: any) => (
    <div className={`${gradient} rounded-3xl p-6 shadow-xl border-0 hover:shadow-2xl transition-all duration-400 transform hover:scale-105 relative overflow-hidden`}>
      <div className="absolute top-0 right-0 w-24 h-24 opacity-5">
        <div className="w-full h-full rounded-full bg-white"></div>
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`${iconBg} p-3 rounded-2xl shadow-md`}>
            <Icon className={`h-7 w-7 ${iconColor}`} />
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white mb-1">{value}</div>
            <div className="text-white/90 text-sm font-medium">{title}</div>
          </div>
        </div>
        
        <div className="mt-4 pt-3 border-t border-white/15">
          <div className="flex items-center justify-between">
            <span className="text-white/80 text-xs">Güncel Veri</span>
            <div className="flex items-center space-x-1">
              <div className="w-1.5 h-1.5 bg-white/60 rounded-full animate-pulse"></div>
              <span className="text-white/70 text-xs">Canlı</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  // Son 5 satış
  const recentSales = sales.slice(0, 5)

  return (
    <Layout>
      <div className="p-6">
        {/* İstatistik Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Tüm Ürün"
            value={stats.totalProducts}
            icon={Package}
            gradient="bg-gradient-to-br from-blue-500 to-blue-600"
            iconBg="bg-blue-400/25"
            iconColor="text-white"
          />
          
          <StatCard
            title="Satışta"
            value={stats.activeSales}
            icon={TrendingUp}
            gradient="bg-gradient-to-br from-emerald-500 to-emerald-600"
            iconBg="bg-emerald-400/25"
            iconColor="text-white"
          />
          
          <StatCard
            title="Hazır"
            value={stats.readyForSale}
            icon={Clock}
            gradient="bg-gradient-to-br from-amber-500 to-amber-600"
            iconBg="bg-amber-400/25"
            iconColor="text-white"
          />
          
          <StatCard
            title="Pasif"
            value={stats.notForSale}
            icon={XCircle}
            gradient="bg-gradient-to-br from-rose-500 to-rose-600"
            iconBg="bg-rose-400/25"
            iconColor="text-white"
          />
        </div>

        {/* Kargo Durumları */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Kargo Durumları</h2>
          


          {/* Son Kargolar */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Package className="h-5 w-5 mr-2 text-green-600" />
                Son Kargolar
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentShipments.map((shipment) => (
                  <div key={shipment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Truck className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{shipment.trackingNumber}</p>
                        <p className="text-sm text-gray-500">{shipment.customerName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(shipment.status)}`}>
                        {getStatusIcon(shipment.status)} {shipment.status}
                      </span>
                      <p className="text-sm text-gray-500 mt-1">{shipment.lastUpdate}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Satış Bölümü */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Satış Bilgileri</h2>

          {/* Son Satışlar */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Son Satışlar</h3>
            </div>
            <div className="p-6">
              {recentSales.length > 0 ? (
                <div className="space-y-4">
                  {recentSales.map((sale: any, index: number) => (
                    <div key={sale.id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold text-sm">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{sale.productName || 'Ürün Adı'}</p>
                          <p className="text-sm text-gray-500">{sale.customerName || 'Müşteri'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{(sale.totalPrice || 0).toLocaleString('tr-TR')} ₺</p>
                        <p className="text-sm text-gray-500">{sale.date ? new Date(sale.date).toLocaleDateString('tr-TR') : 'Tarih Yok'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Henüz satış yapılmamış</p>
                  <p className="text-gray-400 text-sm">Satış verileri burada görüntülenecek</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default DashboardPage
