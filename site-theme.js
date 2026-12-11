(() => {
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    const theme = preference.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    // A previous manual choice must never override the system preference.
    localStorage.removeItem('ab-theme');
  };
  apply();
  preference.addEventListener?.('change', apply);
})();
