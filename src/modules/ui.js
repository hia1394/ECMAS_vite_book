// UI 모듈
const messageStyles = {
  success: { color:'#28a745', backgroundColor:'#d4edda', borderColor:'#c3e6cb' },
  error:   { color:'#dc3545', backgroundColor:'#f8d7da', borderColor:'#f5c6cb' }
}

let messageTimer = null

export const uiService = {
  showSuccess: (msg) => uiService.showMessage(msg, 'success'),
  showError:   (msg) => uiService.showMessage(msg, 'error'),

  showMessage: (message, type='error') => {
    const el = document.getElementById('formError')
    if (!el) return
    uiService.clearMessageTimer()

    const { color, backgroundColor, borderColor } = messageStyles[type] || messageStyles.error
    el.textContent = message
    el.style.display = 'block'
    el.style.color = color
    el.style.backgroundColor = backgroundColor
    el.style.border = `1px solid ${borderColor}`

    uiService.autoHideMessage()
  },

  autoHideMessage: (duration=2500) => {
    uiService.clearMessageTimer()
    messageTimer = setTimeout(() => uiService.hideMessage(), duration)
  },

  hideMessage: () => {
    const el = document.getElementById('formError')
    if (!el) return
    el.style.display = 'none'
    el.style.backgroundColor = ''
    el.style.border = ''
    uiService.clearMessageTimer()
  },

  clearMessageTimer: () => {
    if (messageTimer) { clearTimeout(messageTimer); messageTimer = null }
  },

  setButtonLoading: (button, isLoading, textWhileLoading='처리 중...', textDefault) => {
    if (!button) return
    if (isLoading) {
      button.disabled = true
      button.textContent = textWhileLoading
      button.style.opacity = '0.7'
      button.style.cursor = 'not-allowed'
    } else {
      button.disabled = false
      if (textDefault) button.textContent = textDefault
      button.style.opacity = '1'
      button.style.cursor = 'pointer'
    }
  }
}
