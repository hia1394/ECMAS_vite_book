import { stringUtils } from '../utils/helpers.js'
const { isEmpty, safeTrim } = stringUtils

// 정규식 패턴
export const patterns = {
  // 10자리 또는 13자리 숫자
  isbn: /^(\d{10}|\d{13})$/,
  // 0 이상의 정수
  price: /^\d+$/
}

// 유효성 검사 함수
export const validateBook = (book) => {
  // 방어적 기본값
  const {
    title = '',
    author = '',
    isbn = '',
    price = '',
    publishDate = ''
  } = book || {}

  if (isEmpty(title))  return { isValid:false, message:'제목을 입력하세요.',  field:'title' }
  if (isEmpty(author)) return { isValid:false, message:'저자를 입력하세요.', field:'author' }

  if (isEmpty(isbn))   return { isValid:false, message:'ISBN을 입력하세요.',  field:'isbn' }
  if (!patterns.isbn.test(safeTrim(isbn)))
    return { isValid:false, message:'ISBN은 10자리 또는 13자리 숫자여야 합니다.', field:'isbn' }

  if (isEmpty(price))  return { isValid:false, message:'가격을 입력하세요.',   field:'price' }
  if (!patterns.price.test(String(price)))
    return { isValid:false, message:'가격은 0 이상의 정수입니다.', field:'price' }

  if (isEmpty(publishDate)) return { isValid:false, message:'출판일을 선택하세요.', field:'publishDate' }

  return { isValid:true, message:'OK' }
}
