// 날짜 포맷
export const formatDate = (dateString, locale = 'ko-KR') => {
  if (!dateString) return '-'
  try {
    const d = new Date(dateString)
    if (isNaN(d.getTime())) return dateString
    return d.toLocaleDateString(locale)
  } catch { return dateString }
}

// 문자열 유틸
export const stringUtils = {
  isEmpty: (str) => !str || String(str).trim().length === 0,
  safeTrim: (str) => (str ? String(str).trim() : ''),
  extractNumbers: (str) => (str ? String(str).replace(/[^0-9]/g, '') : '')
}

// (선택) 배열/DOM 유틸이 필요하면 여기에 이어서 추가 가능
