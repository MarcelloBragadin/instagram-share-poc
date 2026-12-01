import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import './App.css'
import { HANDOFF_URL, INSTAGRAM_CREATE_STORY, INSTAGRAM_WEB, POST, SHARE_URL } from './config'
import { renderShareImage } from './shareImage'
import { canShareFile, downloadFile, isMobileDevice } from './platform'

type Log = { t: string; msg: string }

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [desktopOpen, setDesktopOpen] = useState(false)
  const [fallbackOpen, setFallbackOpen] = useState(false)
  const [handoffQr, setHandoffQr] = useState('')
  const [includeText, setIncludeText] = useState(false)
  const [logs, setLogs] = useState<Log[]>([])

  const mobile = useMemo(isMobileDevice, [])
  const fromHandoff = useMemo(() => new URLSearchParams(location.search).get('share') === 'instagram', [])

  const log = (msg: string) =>
    setLogs((l) => [{ t: new Date().toLocaleTimeString(), msg }, ...l].slice(0, 20))

  // Pre-render the image so navigator.share() can be called synchronously inside the click
  // handler (Safari drops the user-gesture if we await work before sharing).
  useEffect(() => {
    let url = ''
    renderShareImage({ ...POST, url: SHARE_URL })
      .then((f) => {
        setFile(f)
        url = URL.createObjectURL(f)
        setPreviewUrl(url)
      })
      .catch((e) => log(`image render failed: ${e}`))
    QRCode.toDataURL(HANDOFF_URL, { width: 320, margin: 1 }).then(setHandoffQr)
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  const fileShareSupported = canShareFile(file)

  function onShareClick() {
    if (!mobile) {
      log('desktop → showing QR handoff')
      setDesktopOpen(true)
      return
    }
    if (file && fileShareSupported) {
      const data: ShareData = { files: [file] }
      // Some targets (incl. Instagram on some OS versions) disappear or drop the image when
      // text/url is attached — toggle in the debug panel to compare.
      if (includeText) {
        data.title = POST.title
        data.text = `${POST.subtitle} ${SHARE_URL}`
      }
      log(`navigator.share(files${includeText ? '+text' : ''})`)
      navigator
        .share(data)
        .then(() => log('share resolved (target chosen — cannot tell which app)'))
        .catch((e: DOMException) => log(`share rejected: ${e.name} ${e.message}`))
      return
    }
    log('file share unsupported → manual fallback')
    setFallbackOpen(true)
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(SHARE_URL)
      log('link copied')
    } catch (e) {
      log(`clipboard failed: ${e}`)
    }
  }

  return (
    <main>
      <header>
        <p className="eyebrow">POC · Share to Instagram</p>
        <h1>{POST.title}</h1>
        <p className="muted">{POST.subtitle}</p>
      </header>

      {fromHandoff && mobile && (
        <div className="banner">Opened from desktop — tap the button below to share.</div>
      )}

      <section className="card">
        {previewUrl ? <img src={previewUrl} alt="Story image to share" className="preview" /> : <div className="preview skeleton" />}
        <button className="primary" onClick={onShareClick} disabled={!file}>
          Share to Instagram
        </button>
        <button className="secondary" onClick={copyLink}>
          Copy link (for the link sticker)
        </button>
      </section>

      {desktopOpen && (
        <Modal onClose={() => setDesktopOpen(false)} title="Share from your phone">
          <p>Instagram Stories can only be posted from the mobile app. Scan this code with your phone to continue there.</p>
          {handoffQr && <img src={handoffQr} alt="QR code to open this page on your phone" className="qr" />}
          <hr />
          <p className="muted small">Or post to your feed from instagram.com (feed only, manual upload):</p>
          <div className="row">
            <button className="secondary" onClick={() => file && downloadFile(file)}>Download image</button>
            <a className="button secondary" href={INSTAGRAM_WEB} target="_blank" rel="noreferrer">Open instagram.com</a>
          </div>
        </Modal>
      )}

      {fallbackOpen && (
        <Modal onClose={() => setFallbackOpen(false)} title="Share manually">
          <p>Your browser can't hand the image to Instagram directly.</p>
          <ol>
            <li>Save the image.</li>
            <li>Open Instagram and pick it from your gallery.</li>
            <li>Add a link sticker with the copied link.</li>
          </ol>
          <div className="row">
            <button className="secondary" onClick={() => file && downloadFile(file)}>Save image</button>
            <button className="secondary" onClick={copyLink}>Copy link</button>
            <a className="button primary" href={INSTAGRAM_CREATE_STORY}>Open Instagram</a>
          </div>
        </Modal>
      )}

      <details className="debug">
        <summary>Debug info</summary>
        <label className="toggle">
          <input type="checkbox" checked={includeText} onChange={(e) => setIncludeText(e.target.checked)} />
          Include title/text in share payload
        </label>
        <dl>
          <dt>Detected</dt><dd>{mobile ? 'mobile' : 'desktop'}</dd>
          <dt>navigator.share</dt><dd>{String(typeof navigator.share === 'function')}</dd>
          <dt>canShare(files)</dt><dd>{String(fileShareSupported)}</dd>
          <dt>Share URL</dt><dd>{SHARE_URL}</dd>
          <dt>User agent</dt><dd>{navigator.userAgent}</dd>
        </dl>
        <ul className="log">
          {logs.map((l, i) => <li key={i}><span>{l.t}</span> {l.msg}</li>)}
        </ul>
      </details>
    </main>
  )
}

function Modal(props: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="backdrop" onClick={props.onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={props.title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{props.title}</h2>
          <button className="close" onClick={props.onClose} aria-label="Close">×</button>
        </div>
        {props.children}
      </div>
    </div>
  )
}
