let topics = [];
let currentTopicIndex = -1;

const topicListElement = document.getElementById('topic-list');
const mainContentElement = document.getElementById('main-content');
const loaderElement = document.getElementById('content-loader');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const sidebarToggle = document.querySelector('.sidebar-toggle');
const sidebarBackdrop = document.querySelector('.sidebar-backdrop');

const sidebarClose = document.querySelector('.sidebar-close');
const topicPosition = document.querySelector('.topic-position');
const contentFooter = document.querySelector('.content-footer');
const mobile = window.matchMedia('(max-width: 768px)');

function setSidebar(open) {
    if (document.body.classList.contains('sidebar-open') === open) return;
    document.body.classList.toggle('sidebar-open', open);
    sidebarToggle.setAttribute('aria-expanded', String(open));
    (open ? sidebarClose : sidebarToggle).focus({ preventScroll: true });
}

sidebarToggle.addEventListener('click', () => setSidebar(true));
sidebarClose.addEventListener('click', () => setSidebar(false));
sidebarBackdrop.addEventListener('click', () => setSidebar(false));
mobile.addEventListener('change', () => setSidebar(false));
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setSidebar(false);
});

async function readTopicFile(id) {
    if (location.protocol === 'file:') {
        if (!window.localPatternContent) {
            await new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'js/local-content.js?v=20261231h';
                script.onload = resolve;
                script.onerror = reject;
                document.head.append(script);
            });
        }
        return window.localPatternContent[id];
    }
    const response = await fetch('content/' + id + '.json');
    if (!response.ok) throw new Error('Falha ao carregar conteúdo');
    return response.json();
}

async function init() {
    try {
        topics = (await readTopicFile('topics')).filter(topic => topic.completed);
        renderSidebar();
        renderWelcomeTopics();
        handleInitialNavigation();
    } catch (error) {
        console.error('Erro ao carregar tópicos:', error);
    }
}

function renderWelcomeTopics() {
    document.querySelector('.welcome-topics')?.append(...topics.map(topic => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + topic.id;
        link.textContent = topic.title;
        item.append(link);
        return item;
    }));
    topicPosition.textContent = topics.length + ' tópicos';
}

function renderSidebar() {
    topicListElement.innerHTML = '';
    topics.forEach((topic, index) => {
        const li = document.createElement('li');
        li.className = 'topic-item';
        if (topic.completed) li.classList.add('completed');
        const link = document.createElement('a');
        link.href = '#' + topic.id;
        link.textContent = topic.title;
        link.addEventListener('click', event => {
            event.preventDefault();
            navigateToTopic(index);
        });
        li.dataset.id = topic.id;
        li.append(link);
        topicListElement.appendChild(li);
    });
}

async function navigateToTopic(index) {
    if (index < 0 || index >= topics.length) return;

    currentTopicIndex = index;
    const topic = topics[index];

    // Fechar sidebar no mobile ao navegar
    setSidebar(false);
    topicPosition.textContent = `${index + 1} de ${topics.length} · ${topic.title}`;

    // Atualizar Hash sem recarregar
    window.location.hash = topic.id;

    // Atualizar UI da Sidebar
    document.querySelectorAll('.topic-item').forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });

    // Carregar Conteúdo
    await loadTopicContent(topic.id);

    // Atualizar Botões de Navegação
    updateNavButtons();
}

async function loadTopicContent(id) {
    loaderElement.style.display = 'block';
    mainContentElement.style.opacity = '0.5';

    try {
        const content = await readTopicFile(id);
        renderContent(content);
    } catch (error) {
        mainContentElement.innerHTML = `
            <div class="error-screen">
                <h2>Ops! Tópico em construção.</h2>
                <p>O conteúdo para "${id}" ainda não foi adicionado.</p>
            </div>
        `;
    } finally {
        loaderElement.style.display = 'none';
        mainContentElement.style.opacity = '1';
        // No celular quem rola é a página; no desktop, a coluna de conteúdo.
        if (mobile.matches) {
            const top = document.querySelector('.app-container').getBoundingClientRect().top + window.scrollY;
            if (window.scrollY > top) window.scrollTo(0, top);
        } else {
            document.querySelector('.content-area').scrollTo(0, 0);
        }
    }
}

function formatExplanation(markdown) {
    if (window.marked) return window.marked.parse(markdown);
    const paragraph = document.createElement('p');
    paragraph.style.whiteSpace = 'pre-wrap';
    paragraph.textContent = markdown;
    return paragraph.outerHTML;
}

function renderContent(content) {
    let imagesHTML = '';
    if (content.images && content.images.length > 0) {
        imagesHTML = `
            <section class="image-gallery">
                ${content.images.map((img, index) => `
                    <div class="image-viewer-container" id="zoom-container-${index}">
                        <img src="${img}" id="zoom-img-${index}" class="zoomable-image" alt="Quadrinho explicativo: ${content.title}">
                    </div>
                    <div class="zoom-controls">
                        <button class="zoom-btn" aria-label="Ampliar" onclick="window.zoomIn(${index})">+</button>
                        <button class="zoom-btn" aria-label="Reduzir" onclick="window.zoomOut(${index})">−</button>
                        <button class="zoom-btn" aria-label="Tamanho original" onclick="window.zoomReset(${index})">⟲</button>
                    </div>
                    <p class="image-caption">Toque na imagem para ampliar e arraste para ver os detalhes.</p>
                `).join('')}
            </section>
        `;
    }

    mainContentElement.innerHTML = `
        <h1>${content.title}</h1>
        
        <div class="context-grid">
            <section class="card card-pain">
                <h3>A DOR</h3>
                <p>${content.pain}</p>
            </section>
            <section class="card card-cure">
                <h3>A SOLUÇÃO</h3>
                <p>${content.cure}</p>
            </section>
        </div>

        ${content.gameUrl ? `
        <section class="card card-game">
            <div class="game-cta">
                <div class="game-cta-text">
                    <strong>🎮 Pratique com o game interativo</strong>
                    <span>Quiz · Flashcards · Arrastar e Soltar</span>
                </div>
                <a href="${content.gameUrl}" target="_blank" class="game-cta-btn">→ Abrir o Game</a>
            </div>
        </section>
        ` : ''}

        ${imagesHTML}

        <div class="explanation">
            ${formatExplanation(content.explanation)}
        </div>

        <section class="code-section">
            <div class="code-container">
                <div class="code-header">
                    <span>${content.codeFile || 'Exemplo de Código'}</span>
                    ${content.githubUrl ? `<a href="${content.githubUrl}" target="_blank" class="github-link">Ver no GitHub</a>` : ''}
                </div>
                <pre><code id="code-block">${escapeHTML(content.code)}</code></pre>
            </div>
        </section>
    `;

    // Inicializar controles de zoom
    if (content.images) {
        window.zoomControllers = content.images.map((img, index) => {
            return window.initZoomController(`zoom-container-${index}`, `zoom-img-${index}`);
        });

        // Helpers globais para os botões
        window.zoomIn = (i) => window.zoomControllers[i].zoom(1.5);
        window.zoomOut = (i) => window.zoomControllers[i].zoom(1 / 1.5);
        window.zoomReset = (i) => window.zoomControllers[i].reset();
    }

    // Reinicializar interatividade de código se houver
    if (window.initCodeInteraction) window.initCodeInteraction();
}

function updateNavButtons() {
    contentFooter.hidden = false;
    prevBtn.disabled = currentTopicIndex <= 0;
    nextBtn.disabled = currentTopicIndex >= topics.length - 1;
}

prevBtn.addEventListener('click', () => navigateToTopic(currentTopicIndex - 1));
nextBtn.addEventListener('click', () => navigateToTopic(currentTopicIndex + 1));

function handleInitialNavigation() {
    const hash = window.location.hash.replace('#', '');
    const index = topics.findIndex(t => t.id === hash);
    if (index !== -1) {
        navigateToTopic(index);
    }
}

function escapeHTML(str) {
    return str.replace(/[&<>"']/g, function (m) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[m];
    });
}

// Inicializar
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    const index = topics.findIndex(t => t.id === hash);
    if (index !== -1 && index !== currentTopicIndex) {
        navigateToTopic(index);
    }
});

init();
