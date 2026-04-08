const GITHUB_USER = "reyansh74";
const repoGrid = document.querySelector("#repo-grid");
const repoCount = document.querySelector("#repo-count");
const repoTemplate = document.querySelector("#repo-card-template");

const featuredRepos = new Map([
  ["Interview-Simulator", "Voice-based AI mock interview platform"],
  ["ShoPilot-smart-ai-ecommerce-bot", "Telegram shopping automation with Gemini and n8n"],
  ["Gyani-Baba-ChatBot", "Streamlit chatbot built with LangChain and Groq"],
]);

function formatDate(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getDescription(repo) {
  if (featuredRepos.has(repo.name)) {
    return featuredRepos.get(repo.name);
  }

  if (repo.description) {
    return repo.description;
  }

  return "Public project published on GitHub.";
}

function sortRepos(repos) {
  return [...repos].sort((a, b) => {
    const aFeatured = featuredRepos.has(a.name) ? 1 : 0;
    const bFeatured = featuredRepos.has(b.name) ? 1 : 0;

    if (aFeatured !== bFeatured) {
      return bFeatured - aFeatured;
    }

    return new Date(b.pushed_at) - new Date(a.pushed_at);
  });
}

function renderRepo(repo) {
  const fragment = repoTemplate.content.cloneNode(true);
  fragment.querySelector(".repo-name").textContent = repo.name;
  fragment.querySelector(".repo-language").textContent = repo.language || "Multi-tool";
  fragment.querySelector(".repo-description").textContent = getDescription(repo);
  fragment.querySelector(".repo-updated").textContent = `Updated ${formatDate(repo.pushed_at)}`;

  const link = fragment.querySelector(".repo-link");
  link.href = repo.html_url;

  repoGrid.appendChild(fragment);
}

async function loadRepos() {
  repoGrid.innerHTML = '<article class="repo-card"><p class="repo-description">Loading repositories from GitHub...</p></article>';

  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`);

    if (!response.ok) {
      throw new Error(`GitHub request failed with status ${response.status}`);
    }

    const repos = await response.json();
    const publicRepos = repos.filter((repo) => !repo.fork);

    repoCount.textContent = String(publicRepos.length);
    repoGrid.innerHTML = "";

    sortRepos(publicRepos).forEach(renderRepo);
  } catch (error) {
    repoGrid.innerHTML = `
      <article class="repo-card">
        <h3>Unable to load GitHub projects right now</h3>
        <p class="repo-description">
          The live GitHub feed is temporarily unavailable. You can still view all repositories directly on
          <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noreferrer">GitHub</a>.
        </p>
      </article>
    `;
    console.error(error);
  }
}

loadRepos();
