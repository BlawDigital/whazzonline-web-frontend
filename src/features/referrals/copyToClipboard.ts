/**
 * Copies text on modern and older browsers, including iOS Safari and Android
 * WebViews where the async Clipboard API is missing or needs a secure context.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext !== false) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Fall through to the selection based copy below. */
  }
  return legacyCopy(text);
}

function legacyCopy(text: string) {
  if (typeof document === "undefined") return false;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  // 16px stops iOS zooming; off-screen keeps the layout still.
  field.style.cssText =
    "position:fixed;top:0;left:-9999px;opacity:0;font-size:16px;";
  document.body.appendChild(field);
  const selection = document.getSelection();
  const previous =
    selection && selection.rangeCount ? selection.getRangeAt(0) : null;
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length); // iOS needs an explicit range
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(field);
    if (previous && selection) {
      selection.removeAllRanges();
      selection.addRange(previous);
    }
  }
}
