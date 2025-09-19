import { store } from "@wordpress/interactivity";

// Register the store and get the actions reference
const { actions } = store("dynamic-navigation", {
  actions: {
    navigate: async (url) => {
	showLoader();
	try {
		const response = await fetch(url, {
		headers: { "X-Requested-With": "XMLHttpRequest" },
		});
		const html = await response.text();

		const parser = new DOMParser();
		const doc = parser.parseFromString(html, "text/html");

		const newContent = doc.querySelector(".wp-site-blocks");
		const container = document.querySelector(".wp-site-blocks");

		if (newContent && container) {
		container.innerHTML = newContent.innerHTML;
		document.title = doc.title;
		window.history.pushState({}, "", url);
		}
	} catch (err) {
		console.error("Error en navegación dinámica", err);
		window.location.href = url; // fallback
	} finally {
		hideLoader();
	}
	},
  },
});

// Delegación global de clics en enlaces internos
document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;

  const url = new URL(link.href);
  const current = new URL(window.location.href);

  // Solo enlaces internos (mismo host)
  const isInternal = url.host === current.host;

  // Excluir enlaces a wp-admin
  const isWpAdmin = url.pathname.startsWith("/wp-admin");

  if (isInternal && !isWpAdmin && !link.hasAttribute("data-no-dynamic")) {
    event.preventDefault();
    actions.navigate(url.href); // Now actions is defined!
  }
});

// Manejo del botón "Atrás/Adelante"
window.addEventListener("popstate", async () => {
  const response = await fetch(location.href);
  const html = await response.text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const newContent = doc.querySelector(".wp-site-blocks");
  document.querySelector(".wp-site-blocks").innerHTML = newContent.innerHTML;
  document.title = doc.title;
});

function showLoader() {
  let loader = document.querySelector('.dynamic-loader');
  if (!loader) {
    loader = document.createElement('div');
    loader.className = 'dynamic-loader';
    loader.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(loader);
  }
  loader.classList.add('active');
}
function hideLoader() {
  const loader = document.querySelector('.dynamic-loader');
  if (loader) loader.classList.remove('active');
}