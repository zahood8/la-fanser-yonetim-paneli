// Environment variable'dan API URL'ini al, yoksa localhost kullan
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export interface AccountingRecord {
  id: string // number yerine string yapıyoruz
  name: string
  type: 'income' | 'expense'
  amount: number
  date: string
  description?: string
  paymentMethod?: string
  status: 'paid' | 'pending' | 'overdue'
}

export interface CreateAccountingRecord extends Omit<AccountingRecord, 'id'> {}
export interface UpdateAccountingRecord extends Partial<AccountingRecord> {}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      // Timeout ile fetch işlemi
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 saniye timeout
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        signal: controller.signal,
        ...options,
      })
      
      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('API request failed:', error)
      
      // Timeout hatalarını yakala
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('İstek zaman aşımına uğradı. Lütfen tekrar deneyin.')
      }
      
      // Network hatalarını yakala
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Sunucuya bağlanılamıyor. Lütfen internet bağlantınızı ve sunucu durumunu kontrol edin.')
      }
      
      // Diğer hatalar
      if (error instanceof Error) {
        throw new Error(`API isteği başarısız: ${error.message}`)
      } else {
        throw new Error('API isteği başarısız: Bilinmeyen hata')
      }
    }
  }

  // Tüm kayıtları getir (en yeni en üstte)
  async getAllRecords(): Promise<AccountingRecord[]> {
    try {
      const records = await this.request<AccountingRecord[]>('/accountingRecords')
      // En son eklenen en üstte olacak şekilde sırala
      return records.sort((a, b) => {
        // Önce tarihe göre sırala (en yeni tarih üstte)
        const dateComparison = new Date(b.date).getTime() - new Date(a.date).getTime()
        if (dateComparison !== 0) return dateComparison
        
        // Aynı tarihte ise ID'ye göre sırala (en yüksek ID üstte)
        return parseInt(b.id) - parseInt(a.id)
      })
    } catch (error) {
      console.error('getAllRecords failed:', error)
      throw new Error('Muhasebe kayıtları yüklenirken hata oluştu. Lütfen sunucu bağlantısını kontrol edin.')
    }
  }

  // Tek kayıt getir
  async getRecord(id: string): Promise<AccountingRecord> { // number yerine string
    return this.request<AccountingRecord>(`/accountingRecords/${id}`)
  }

  // Yeni kayıt oluştur
  async createRecord(record: CreateAccountingRecord): Promise<AccountingRecord> {
    try {
      return await this.request<AccountingRecord>('/accountingRecords', {
        method: 'POST',
        body: JSON.stringify(record),
      })
    } catch (error) {
      console.error('createRecord failed:', error)
      throw new Error('Yeni kayıt oluşturulurken hata oluştu. Lütfen tekrar deneyin.')
    }
  }

  // Kayıt güncelle
  async updateRecord(id: string, record: UpdateAccountingRecord): Promise<AccountingRecord> { // number yerine string
    try {
      return await this.request<AccountingRecord>(`/accountingRecords/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(record),
      })
    } catch (error) {
      console.error('updateRecord failed:', error)
      throw new Error('Kayıt güncellenirken hata oluştu. Lütfen tekrar deneyin.')
    }
  }

  // Kayıt sil
  async deleteRecord(id: string): Promise<void> { // number yerine string
    try {
      return await this.request<void>(`/accountingRecords/${id}`, {
        method: 'DELETE',
      })
    } catch (error) {
      console.error('deleteRecord failed:', error)
      throw new Error('Kayıt silinirken hata oluştu. Lütfen tekrar deneyin.')
    }
  }

  // Gelir/Gider türüne göre filtrele
  async getRecordsByType(type: 'income' | 'expense'): Promise<AccountingRecord[]> {
    return this.request<AccountingRecord[]>(`/accountingRecords?type=${type}`)
  }

  // Tarih aralığına göre filtrele
  async getRecordsByDateRange(startDate: string, endDate: string): Promise<AccountingRecord[]> {
    return this.request<AccountingRecord[]>(`/accountingRecords?date_gte=${startDate}&date_lte=${endDate}`)
  }

  // Arama yap
  async searchRecords(query: string): Promise<AccountingRecord[]> {
    return this.request<AccountingRecord[]>(`/accountingRecords?q=${encodeURIComponent(query)}`)
  }
}

export const apiService = new ApiService()
