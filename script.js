const API_URL = "https://script.google.com/macros/s/AKfycbxSplq_s5tCcyfsUv0VMYoHnfl7zgdIvNn2CAZ4FjhLOMuUEIBcbXos-e1SLOQgk6klEg/exec?path=news";

function formatarData(isoDate) {
  if (!isoDate) return "";
  const d = new Date(isoDate);
  return d.toLocaleDateString("pt-BR");
}

async function carregarNoticias() {
  const res = await fetch(API_URL);
  const data = await res.json();

  if (!res.ok) {
    console.log("Erro do backend:", data);
    throw new Error("Falha ao buscar notícias");
  }

  // Normaliza para o formato do seu front
  return (data.news || []).map((n) => ({
    id: n.id,
    titulo: n.nome,
    categoria: n.categoria,
    resumo: n.resumo,
    imagem: n.imagem || "",
    autor: n.autor,
    data: formatarData(n.data),
    destaque: n.destaque === true,
  }));
}

function renderizarDestaque(noticias) {
  const tituloEl = document.querySelector("#destaqueTitulo");
  const resumoEl = document.querySelector("#destaqueResumo");
  const btn = document.querySelector("#btnLerDestaque");

  const destaque = noticias.find(n => n.destaque) || noticias[0];

  if (!destaque) {
    tituloEl.textContent = "Nenhuma notícia publicada";
    resumoEl.textContent = "No Notion, marque Status = Publicado.";
    btn.disabled = true;
    btn.onclick = null;
    return;
  }

  tituloEl.textContent = destaque.titulo;
  resumoEl.textContent = destaque.resumo;

  btn.disabled = false;
  btn.onclick = () => {
    window.location.href = `noticia.html?id=${encodeURIComponent(destaque.id)}`;
  };
}

function criarCardNoticia(noticia) {
  const artigo = document.createElement("article");
  artigo.classList.add("noticia");

  const imgHtml = noticia.imagem
    ? `<img src="${noticia.imagem}" alt="${noticia.titulo}">`
    : "";

  artigo.innerHTML = `
    ${imgHtml}
    <h3>${noticia.titulo}</h3>
    <p>${noticia.categoria}</p>
    <p>${noticia.resumo}</p>
    <small>Por ${noticia.autor} • ${noticia.data}</small>
    <a class="btn-ler" href="noticia.html?id=${encodeURIComponent(noticia.id)}">Ler notícia</a>
  `;

  return artigo;
}

function renderizarLista(noticias) {
  const lista = document.querySelector("#listaNoticias");
  lista.innerHTML = "";

  // Lista = publicadas sem destaque
  noticias
    .filter(n => !n.destaque)
    .forEach(noticia => {
      lista.appendChild(criarCardNoticia(noticia));
    });

  if (lista.children.length === 0) {
    const p = document.createElement("p");
    p.textContent = "Não há outras notícias além do destaque.";
    lista.appendChild(p);
  }
}

async function iniciar() {
  try {
    const noticias = await carregarNoticias();
    renderizarDestaque(noticias);
    renderizarLista(noticias);
  } catch (err) {
    console.log(err);

    document.querySelector("#destaqueTitulo").textContent = "Erro ao carregar notícias";
    document.querySelector("#destaqueResumo").textContent =
      "Verifique a URL do backend (Apps Script) e tente novamente.";

    const btn = document.querySelector("#btnLerDestaque");
    btn.disabled = true;
  }
}

iniciar();