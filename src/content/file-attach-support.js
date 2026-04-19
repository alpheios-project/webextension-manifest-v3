export default class FilesAttachSupport {
  static attachCss (fileName) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = browser.runtime.getURL(fileName)
    document.head.appendChild(link)
  }
}
 
