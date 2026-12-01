/* Point the "Back to the post" link at the page the comment was posted from. */
document.addEventListener('DOMContentLoaded', function() {
  const link = document.getElementById('back-link');
  if (!link) return;

  /* Only same-origin paths from the 'from' parameter are accepted */
  const fromUrl = new URLSearchParams(window.location.search).get('from');
  if (fromUrl && fromUrl.charAt(0) === '/' && fromUrl.charAt(1) !== '/' && fromUrl.charAt(1) !== '\\') {
    link.href = window.location.origin + fromUrl;
  } else if (document.referrer) {
    link.href = document.referrer;
  } else if (typeof site_url !== 'undefined') {
    link.href = site_url;
  }
});
