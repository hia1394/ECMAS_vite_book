
import './css/style.css'
import { apiService } from './modules/api.js'
import { validateBook } from './modules/validation.js'
import { uiService } from './modules/ui.js'
import { formatDate, stringUtils } from './utils/helpers.js'


let editingBookId = null
const booksCache = new Map()   // id -> book

let elements = {}

const initElements = () => {
  elements = {
    form: document.querySelector('#bookForm'),
    formTitle: document.querySelector('#formTitle'),
    submitButton: document.querySelector('#submitButton'),
    cancelButton: document.querySelector('#cancelButton'),
    tableBody: document.querySelector('#bookTableBody'),
    errorSpan: document.getElementById('formError')
  }
}

const setupEvents = () => {
  elements.form.addEventListener('submit', async (e) => {
    e.preventDefault()
    await handleFormSubmit()
  })
  elements.cancelButton.addEventListener('click', () => resetForm())
}

// 폼 제출 처리
const handleFormSubmit = async () => {
  try {
    const bookData = getFormData()


    const validation = validateBook(bookData)
    if (!validation.isValid) {
      uiService.showError(validation.message)
      focusField(validation.field)
      return
    }

    uiService.setButtonLoading(elements.submitButton, true, '처리 중...')
    if (editingBookId === null) {
      await apiService.createBook(bookData)
      uiService.showSuccess('도서가 성공적으로 등록되었습니다!')
    } else {
      await apiService.updateBook(editingBookId, bookData)
      uiService.showSuccess('도서가 성공적으로 수정되었습니다!')
    }

    resetForm()
    await loadBooks()
  } catch (error) {
    console.error('폼 제출 오류:', error)
    uiService.showError(error.message)
  } finally {
    uiService.setButtonLoading(elements.submitButton, false, undefined, (editingBookId ? '수정 저장' : '도서 등록'))
  }
}

// 폼 데이터 수집
const getFormData = () => {
  const fd = new FormData(elements.form)
  const title = fd.get('title') || ''
  const author = fd.get('author') || ''
  const isbn = fd.get('isbn') || ''
  const price = fd.get('price') || ''
  const publishDate = fd.get('publishDate') || ''

  return {
    title: title.trim(),
    author: author.trim(),
    isbn: isbn.replace(/[-\s]/g, '').trim(),
    price: String(price).trim(),
    publishDate
  }
}

// 목록 로드
const loadBooks = async () => {
  try {
    const books = await apiService.getBooks()
    // 캐시 갱신
    booksCache.clear()
    for (const b of (books || [])) booksCache.set(b.id, b)
    renderTable(books || [])
  } catch (error) {
    console.error('목록 로드 오류:', error)
    uiService.showError('도서 목록을 불러오지 못했습니다.')
    renderErrorRow(error.message)
  }
}

// 테이블 렌더링
const renderTable = (books) => {
  elements.tableBody.innerHTML = ''
  if (!books || books.length === 0) {
    elements.tableBody.innerHTML = `
      <tr><td colspan="6" style="text-align:center; padding:20px; color:#6b7280;">등록된 도서가 없습니다.</td></tr>
    `
    return
  }

  for (const book of books) {
    elements.tableBody.appendChild(createRow(book))
  }
}

const createRow = (book) => {
  const { id, title='', author='', isbn='', price=0, publishDate } = book || {}
  const tr = document.createElement('tr')
  tr.innerHTML = `
    <td>${escapeHtml(title)}</td>
    <td>${escapeHtml(author)}</td>
    <td>${escapeHtml(isbn)}</td>
    <td>${Number(price).toLocaleString('ko-KR')}</td>
    <td>${publishDate ? formatDate(publishDate) : '-'}</td>
    <td>
      <button type="button" onclick="editBook(${id})">수정</button>
      <button type="button" class="cancel-btn" onclick="deleteBook(${id})">삭제</button>
    </td>
  `
  return tr
}

const renderErrorRow = (message='오류가 발생했습니다.') => {
  elements.tableBody.innerHTML = `
    <tr>
      <td colspan="6" style="text-align:center; color:#dc3545; padding:20px;">
        오류: 데이터를 불러올 수 없습니다.<br>${escapeHtml(message)}
      </td>
    </tr>
  `
}

// 편집 모드
window.editBook = async (id) => {
  try {
    // 개별 조회 엔드포인트가 없다면 캐시에서 찾는다
    let book = booksCache.get(id)
    if (!book) {
      await loadBooks()
      book = booksCache.get(id)
      if (!book) throw new Error('도서 정보를 찾을 수 없습니다.')
    }
    fillForm(book)
    setEditMode(id)
    uiService.showSuccess('수정 모드로 전환되었습니다.')
  } catch (error) {
    console.error('편집 오류:', error)
    uiService.showError(error.message)
  }
}

// 삭제
window.deleteBook = async (id) => {
  if (!confirm('이 도서를 삭제하시겠습니까?')) return
  try {
    await apiService.deleteBook(id)
    uiService.showSuccess('도서가 성공적으로 삭제되었습니다!')
    await loadBooks()
    if (editingBookId === id) resetForm()
  } catch (error) {
    console.error('삭제 오류:', error)
    uiService.showError(error.message)
  }
}

// 폼 채우기/모드 제어
const fillForm = (book) => {
  const { title='', author='', isbn='', price='', publishDate='' } = book || {}
  document.querySelector('#title').value = title
  document.querySelector('#author').value = author
  document.querySelector('#isbn').value = isbn
  document.querySelector('#price').value = price
  document.querySelector('#publishDate').value = publishDate ? String(publishDate).slice(0,10) : ''
}

const setEditMode = (id) => {
  editingBookId = id
  elements.formTitle.textContent = '도서 수정'
  elements.submitButton.textContent = '수정 저장'
  elements.cancelButton.style.display = 'inline-block'
}

const resetForm = () => {
  editingBookId = null
  elements.form.reset()
  elements.formTitle.textContent = '도서 등록'
  elements.submitButton.textContent = '도서 등록'
  elements.cancelButton.style.display = 'none'
  uiService.hideMessage()
}

// 유틸
const escapeHtml = (s) =>
  String(s ?? '')
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#39;")

const focusField = (name) => {
  const field = elements.form.elements[name]
  if (field) field.focus()
}

// 초기화
document.addEventListener('DOMContentLoaded', async () => {
  initElements()
  setupEvents()
  await loadBooks()
})
