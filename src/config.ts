// The URL printed on the share image (as text + QR code).
// Instagram does not let a web page attach a clickable link, so the link travels inside the image.
// Override at build time with VITE_SHARE_URL, otherwise the current page URL is used.
export const SHARE_URL: string =
  import.meta.env.VITE_SHARE_URL || window.location.origin + window.location.pathname

// URL encoded in the desktop QR code: opens this page on the phone, flagged as a handoff.
export const HANDOFF_URL = `${window.location.origin}${window.location.pathname}?share=instagram`

// Documented Instagram universal link (Meta "Sharing to Feed" docs): opens camera / library.
export const INSTAGRAM_CREATE_STORY = 'https://www.instagram.com/create/story'
export const INSTAGRAM_WEB = 'https://www.instagram.com/'

export const POST = {
  title: 'Spring Collection 2027',
  subtitle: 'Discover the new lineup',
  fileName: 'share-story.png',
}
