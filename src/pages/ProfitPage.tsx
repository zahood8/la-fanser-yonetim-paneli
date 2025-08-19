import Layout from '../components/Layout'
import { useState } from 'react'
import { Calculator, ShoppingBag, TrendingUp, DollarSign, Package, Percent, Zap } from 'lucide-react'

interface Marketplace {
  id: string
  name: string
  color: string
}

const ProfitPage = () => {
  const [selectedMarketplace, setSelectedMarketplace] = useState<string | null>(null)

  const marketplaces: Marketplace[] = [
    {
      id: 'trendyol',
      name: 'Trendyol',
      color: 'from-orange-500 to-orange-600'
    },
    {
      id: 'hepsiburada',
      name: 'Hepsiburada',
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      id: 'amazon',
      name: 'Amazon',
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 'dolap',
      name: 'Dolap',
      color: 'from-pink-500 to-pink-600'
    },
    {
      id: 'gardrop',
      name: 'Gardrop',
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'instagram',
      name: 'İnstagram/Shopier',
      color: 'from-indigo-500 to-indigo-600'
    }
  ]

  return (
    <Layout>
      <div className="p-6">
        

        {/* Pazaryeri Seçimi */}
        {!selectedMarketplace ? (
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Pazaryeri Seçin</h2>
              <p className="text-gray-600">Hangi platformda kar hesaplaması yapmak istiyorsunuz?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {marketplaces.map((marketplace) => (
                <div
                  key={marketplace.id}
                  onClick={() => setSelectedMarketplace(marketplace.id)}
                  className="group cursor-pointer transform transition-all duration-200 hover:scale-105"
                >
                                     <div className={`bg-gradient-to-r ${marketplace.color} rounded-2xl p-8 text-white text-center shadow-lg hover:shadow-xl transition-shadow`}>
                     <h3 className="text-2xl font-bold mb-6">{marketplace.name}</h3>
                     
                     <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                       <div className="flex items-center justify-center space-x-2">
                         <Zap className="h-5 w-5" />
                         <span className="text-sm font-medium">Hesaplamaya Başla</span>
                       </div>
                     </div>
                   </div>
                </div>
              ))}
            </div>

          </div>
        ) : (
          /* Seçilen Pazaryeri Hesaplama Formu */
                     <div className="max-w-4xl mx-auto">
             <div className="flex items-center mb-8">
               <button
                 onClick={() => setSelectedMarketplace(null)}
                 className="w-12 h-12 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 rounded-xl flex items-center justify-center transition-all duration-200 mr-6 shadow-sm hover:shadow-md group"
               >
                 <svg 
                   className="w-6 h-6 text-gray-600 group-hover:text-gray-800 transition-colors duration-200" 
                   fill="none" 
                   stroke="currentColor" 
                   viewBox="0 0 24 24"
                 >
                   <path 
                     strokeLinecap="round" 
                     strokeLinejoin="round" 
                     strokeWidth={2} 
                     d="M10 19l-7-7m0 0l7-7m-7 7h18" 
                   />
                 </svg>
               </button>
               <h2 className="text-2xl font-bold text-gray-900">
                 {marketplaces.find(m => m.id === selectedMarketplace)?.name} Kar Hesaplama
               </h2>
             </div>

            {/* Hesaplama Formu Placeholder */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calculator className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Hesaplama Formu</h3>
                <p className="text-gray-600">
                  {marketplaces.find(m => m.id === selectedMarketplace)?.name} için özel kar hesaplama formu burada olacak.
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Her platformun komisyon oranları ve kuralları farklı olduğu için özel hesaplama yapılacak.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default ProfitPage
