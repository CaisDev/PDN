const API_URL = "https://script.google.com/macros/s/AKfycbxSplq_s5tCcyfsUv0VMYoHnfl7zgdIvNn2CAZ4FjhLOMuUEIBcbXos-e1SLOQgk6klEg/exec?path=news";

function getId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function formatarData(isoDate) {
  if (!isoDate) return "";
  return new Date(isoDate).toLocaleDateString("pt-BR");
}

(async function iniciar() {
  const id = getId();

  const tituloEl = document.querySelector("#titulo");
  const metaEl = document.querySelector("#meta");
  const imgEl = document.querySelector("#imagem");
  const resumoEl = document.querySelector("#resumo");

  if (!id) {
    tituloEl.textContent = "Notícia não encontrada (sem id)";
    return;
  }

  const res = await fetch(API_URL);
  const data = await res.json();

  if (!res.ok) {
    tituloEl.textContent = "Erro ao carregar notícia";
    resumoEl.textContent = "Verifique o backend.";
    console.log(data);
    return;
  }

  const noticia = (data.news || []).find(n => n.id === id);

  if (!noticia) {
    tituloEl.textContent = "Notícia não encontrada";
    resumoEl.textContent = "Ela pode não estar com Status = Publicado.";
    return;
  }

  tituloEl.textContent = noticia.nome;
  metaEl.textContent =
    `${noticia.categoria} • ${formatarData(noticia.data)} • Por ${noticia.autor}`;

  resumoEl.textContent = noticia.resumo;

  if (noticia.imagem) {
    imgEl.src = noticia.imagem;
    imgEl.alt = noticia.nome;
    imgEl.style.display = "block";
  }
})();

