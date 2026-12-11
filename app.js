let allArticles = [];
let currentTopic = "physics";

const topicButtons = document.querySelectorAll(".topic-btn");
const searchInput = document.getElementById("tag-search");
const listView = document.getElementById("list-view");
const articleGrid = document.getElementById("article-grid");
const articleView = document.getElementById("article-view");
const articleBody = document.getElementById("article-body");
const backBtn = document.getElementById("back-to-list-btn");
const centerWindow = document.getElementById("center-window");

async function init() {
  try {
    const response = await fetch("data/articles.json");
    allArticles = await response.json();
    renderArticleCards();
  } catch (err) {
    articleGrid.innerHTML = "<p>Could not load data/articles.json.</p>";
  }
}

function getFilteredArticles() {
  const rawQuery = searchInput.value.trim().toLowerCase();
  const queryTerms = rawQuery
    .split(/[\s,]+/)
    .filter((term) => term.length > 0);

  return allArticles.filter((article) => {
    if (article.topic.toLowerCase() !== currentTopic) {
      return false;
    }
    if (queryTerms.length === 0) {
      return true;
    }
    const articleTags = (article.tags || []).map((t) => t.toLowerCase());
    return queryTerms.every((term) =>
      articleTags.some((tag) => tag.includes(term))
    );
  });
}

function renderArticleCards() {
  const matches = getFilteredArticles();
  articleGrid.innerHTML = "";

  if (matches.length === 0) {
    articleGrid.innerHTML = `<p>No articles found in <strong>${currentTopic}</strong> for that tag.</p>`;
    return;
  }

  matches.forEach((article) => {
    const card = document.createElement("div");
    card.className = "article-card";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    const tagsText = (article.tags || []).join(", ");

    card.innerHTML = `
      <div class="card-thumb-box">
        <img src="${article.thumbnail}" alt="${article.title}" />
      </div>
      <div class="card-title">${article.title}</div>
      <div class="card-tags"><span>tags:</span> ${tagsText}</div>
    `;

    card.addEventListener("click", () => openArticle(article));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openArticle(article);
      }
    });

    articleGrid.appendChild(card);
  });
}

async function openArticle(article) {
  listView.classList.add("is-hidden");
  articleView.classList.remove("is-hidden");
  centerWindow.scrollTop = 0;
  articleBody.innerHTML = "<p>Loading...</p>";

  try {
    const response = await fetch(article.file);
    if (!response.ok) throw new Error("Missing article file");
    const html = await response.text();
    articleBody.innerHTML = html;
    if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      await window.MathJax.typesetPromise([articleBody]);
    }
  } catch (err) {
    articleBody.innerHTML = `<p>Error loading <code>${article.file}</code>.</p>`;
  }
}

function showListView() {
  articleView.classList.add("is-hidden");
  listView.classList.remove("is-hidden");
  centerWindow.scrollTop = 0;
}

topicButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    topicButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    currentTopic = btn.dataset.topic.toLowerCase();
    searchInput.value = "";
    showListView();
    renderArticleCards();
  });
});

searchInput.addEventListener("input", () => {
  renderArticleCards();
});

backBtn.addEventListener("click", showListView);

init();
