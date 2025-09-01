
const API_BASE_URL = 'http://localhost:8080'

const request = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  const { method='GET', body, headers = {} } = options

  const req = {
    method,
    headers: { 'Content-Type':'application/json', ...headers }
  }
  if (body) req.body = JSON.stringify(body)

  try {
    console.log(`API 요청: ${method} ${url}`)
    const res = await fetch(url, req)

    if (!res.ok) {
      let errData = null
      try { errData = await res.json() } catch {}
      const msg = getErrorMessage(res.status, errData)
      throw new Error(msg)
    }

    if (method === 'DELETE') return null


    const text = await res.text()
    return text ? JSON.parse(text) : null
  } catch (err) {
    console.error('API 요청 오류:', err)
    if (err.name === 'TypeError') {
      throw new Error('네트워크 연결을 확인해주세요.')
    }
    throw err
  }
}

// 상태코드별 에러 메시지
const getErrorMessage = (status, data) => {
  const serverMsg = (data && (data.message || data.error)) ? ` - ${data.message || data.error}` : ''
  switch (status) {
    case 400: return '요청 형식이 올바르지 않습니다.' + serverMsg
    case 401: return '인증이 필요합니다.' + serverMsg
    case 403: return '접근 권한이 없습니다.' + serverMsg
    case 404: return '리소스를 찾을 수 없습니다.' + serverMsg
    case 409: return '이미 존재하는 데이터입니다.' + serverMsg
    case 500: return '서버 오류가 발생했습니다.' + serverMsg
    default:  return `요청 실패(${status})` + serverMsg
  }
}

// Book API 서비스
export const apiService = {
  // 전체 목록
  getBooks: async () => request('/api/books'),

  // 생성
  createBook: async (book) => {
    if (!book) throw new Error('도서 데이터가 필요합니다.')
    return request('/api/books', { method:'POST', body: book })
  },

  // 전체 수정
  updateBook: async (id, book) => {
    if (!id) throw new Error('도서 ID가 필요합니다.')
    return request(`/api/books/${id}`, { method:'PUT', body: book })
  },

  // 삭제
  deleteBook: async (id) => {
    if (!id) throw new Error('도서 ID가 필요합니다.')
    return request(`/api/books/${id}`, { method:'DELETE' })
  },

  getByIsbn: async (isbn) => request(`/api/books/isbn/${encodeURIComponent(isbn)}`),
  searchByAuthor: async (author) => request(`/api/books/search/author?author=${encodeURIComponent(author)}`),
  searchByTitle: async (title) => request(`/api/books/search/title?title=${encodeURIComponent(title)}`)
}
