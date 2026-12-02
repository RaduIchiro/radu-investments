/* Applies the saved theme before the page draws. Kept as a file so the security policy can refuse inline scripts. */
try {
  var t = localStorage.getItem("theme");
  document.documentElement.dataset.theme = t === "light" || t === "dark" ? t : "light";
} catch (e) {
  document.documentElement.dataset.theme = "light";
}
