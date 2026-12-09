import {
  SKILL_CATEGORIES,
  AVAILABILITY_SLOTS,
  POPULAR_SKILLS
} from './data.js';
import {
  getCurrentUser,
  getUsers,
  getUserById,
  getIncomingRequests,
  getSentRequests,
  getConnectedConversations,
  registerUser,
  loginUser,
  loginAsUserId,
  updateCurrentUser,
  respondToRequest,
  cancelRequest,
  sendChatMessage,
  resetDemoData
} from './store.js';
import { computeCompatibility, getRecommendedPartners } from './matching.js';
import {
  escapeHtml,
  formatRelativeTime,
  formatClockTime,
  renderAvatar,
  renderProfileCard,
  openProfileModal,
  openRequestModal,
  showToast
} from './components.js';

function bindCardActions(container, onRefresh) {
  container.querySelectorAll('[data-view-user]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const user = getUserById(btn.getAttribute('data-view-user'));
      if (!user) return;
      openProfileModal(user, (targetUser) => {
        openRequestModal(targetUser, onRefresh);
      });
    });
  });

  container.querySelectorAll('[data-request-user]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const user = getUserById(btn.getAttribute('data-request-user'));
      if (!user) return;
      openRequestModal(user, onRefresh);
    });
  });
}

/* ==========================================================================
   1. Home View
   ========================================================================== */

export function renderHomeView(root, query = {}) {
  const users = getUsers();
  const featured = users.slice(0, 3);
  const maya = users.find((u) => u.id === 'user-maya') || users[0];
  const mateo = users.find((u) => u.id === 'user-mateo') || users[1];

  root.innerHTML = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="hero-eyebrow">100% Free · Zero-Money Skill Exchange</span>
          <h1 class="hero-title">Trade what you know for <span class="highlight">what you want to learn.</span></h1>
          <p class="hero-subtitle">
            Connect directly with curious peers to exchange 1-on-1 lessons in coding, design, languages, music, and everyday crafts—no fees, no subscriptions, just mutual curiosity.
          </p>
          <div class="hero-ctas">
            <a href="#register" class="btn btn-primary btn-lg">Start Swapping Skills</a>
            <a href="#explore" class="btn btn-secondary btn-lg">Explore Skills</a>
          </div>
          <div class="hero-trust">
            <span class="hero-trust-item">✓ Smart skill &amp; schedule matching</span>
            <span class="hero-trust-item">✓ Direct invitations &amp; chat</span>
            <span class="hero-trust-item">✓ Open to visitors to browse</span>
          </div>
        </div>

        <aside class="hero-showcase" aria-label="Sample SkillSwap match">
          <div class="showcase-header">
            <span class="showcase-label">Sample Compatible Match</span>
            <span class="badge badge-mutual">96% Mutual Match</span>
          </div>

          <div class="showcase-pair">
            <div class="mini-swap-card">
              ${renderAvatar(maya)}
              <div class="mini-swap-meta">
                <div class="mini-swap-name">${escapeHtml(maya.name)}</div>
                <div class="mini-swap-loc">${escapeHtml(maya.location)}</div>
                <div class="mini-swap-skills">
                  <span class="badge badge-teach">Teaches: UI/UX Design</span>
                  <span class="badge badge-learn">Wants: Spanish</span>
                </div>
              </div>
            </div>

            <div class="swap-connector">
              <span class="swap-connector-line"></span>
              <span>⇄ Mutual Skill Swap</span>
              <span class="swap-connector-line"></span>
            </div>

            <div class="mini-swap-card">
              ${renderAvatar(mateo)}
              <div class="mini-swap-meta">
                <div class="mini-swap-name">${escapeHtml(mateo.name)}</div>
                <div class="mini-swap-loc">${escapeHtml(mateo.location)}</div>
                <div class="mini-swap-skills">
                  <span class="badge badge-teach">Teaches: Spanish</span>
                  <span class="badge badge-learn">Wants: UI/UX Design</span>
                </div>
              </div>
            </div>
          </div>

          <div class="showcase-footer">
            <span class="badge badge-avail-overlap">Overlap: Weekday Evenings</span>
            <a href="#explore" style="font-weight:700; color: var(--accent-primary)">Browse ${users.length} profiles →</a>
          </div>
        </aside>
      </div>
    </section>

    <section class="section" style="background-color: var(--bg-subtle); border-top: 1px solid var(--border-subtle); border-bottom: 1px solid var(--border-subtle);">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">How SkillSwap works</h2>
            <p class="section-subtitle">Fair, human-paced learning without price tags.</p>
          </div>
        </div>

        <div class="steps-grid">
          <div class="step-card">
            <div class="step-num">1</div>
            <h3>Share your skills &amp; schedule</h3>
            <p>Create a free account, describe the skills you can teach, choose what you want to learn, and mark your open time slots.</p>
          </div>
          <div class="step-card">
            <div class="step-num">2</div>
            <h3>Discover compatible partners</h3>
            <p>Our matching engine highlights mutual swaps and overlapping availability so scheduling feels effortless.</p>
          </div>
          <div class="step-card">
            <div class="step-num">3</div>
            <h3>Send requests &amp; chat</h3>
            <p>Send or accept swap invitations, connect directly, and message your partner to plan your first session.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">Explore active community profiles</h2>
            <p class="section-subtitle">Visitors can browse skills freely before creating an account.</p>
          </div>
          <a href="#explore" class="btn btn-secondary">View All Profiles</a>
        </div>

        <div class="category-strip" aria-label="Skill categories">
          ${SKILL_CATEGORIES.map(
            (cat) => `<a href="#explore?category=${encodeURIComponent(cat)}" class="chip-btn">${escapeHtml(cat)}</a>`
          ).join('')}
        </div>

        <div class="cards-grid" id="home-featured-grid">
          ${featured.map((u) => renderProfileCard(u)).join('')}
        </div>
      </div>
    </section>
  `;

  bindCardActions(root, () => renderHomeView(root, query));
}

/* ==========================================================================
   2. Explore Skills View (Searchable Profile Cards)
   ========================================================================== */

export function renderExploreView(root, query = {}) {
  const currentUser = getCurrentUser();
  const state = {
    search: query.q || '',
    category: query.category || 'All',
    availability: 'All',
    sort: currentUser ? 'match' : 'skills',
    compatibleOnly: false
  };

  root.innerHTML = `
    <section class="page-section">
      <div class="container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Explore Skill Profiles</h1>
            <p class="page-subtitle">Search people by what they teach, what they want to learn, or when they're available.</p>
          </div>
          ${
            !currentUser
              ? `<a href="#register" class="btn btn-primary">Start Swapping Skills</a>`
              : `<a href="#matches" class="btn btn-teal">View My Top Matches</a>`
          }
        </div>

        <div class="toolbar-card">
          <div class="toolbar-row">
            <div class="search-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="M21 21l-4.35-4.35"></path>
              </svg>
              <input
                type="search"
                id="explore-search-input"
                class="input"
                placeholder="Search skills (e.g. Spanish, Python, Guitar), names, or keywords..."
                value="${escapeHtml(state.search)}"
              />
            </div>

            <select id="explore-avail-select" class="select" aria-label="Filter by availability">
              <option value="All">Any Availability</option>
              ${AVAILABILITY_SLOTS.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
            </select>

            <select id="explore-sort-select" class="select" aria-label="Sort profiles">
              ${currentUser ? `<option value="match">Sort: Best Match</option>` : ''}
              <option value="skills">Sort: Most Skills</option>
              <option value="name">Sort: Name A–Z</option>
            </select>
          </div>

          <div class="filter-pills-row">
            <div class="category-strip" style="margin-bottom: 0" id="explore-category-pills">
              <button type="button" class="chip-btn ${state.category === 'All' ? 'active' : ''}" data-cat="All">All</button>
              ${SKILL_CATEGORIES.map(
                (cat) => `<button type="button" class="chip-btn ${state.category === cat ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
              ).join('')}
            </div>

            ${
              currentUser
                ? `<label class="toggle-label">
                    <input type="checkbox" id="explore-compatible-toggle" />
                    Compatible matches only
                  </label>`
                : ''
            }
          </div>
        </div>

        <div class="results-meta" id="explore-results-meta"></div>
        <div id="explore-results"></div>
      </div>
    </section>
  `;

  const searchInput = document.getElementById('explore-search-input');
  const availSelect = document.getElementById('explore-avail-select');
  const sortSelect = document.getElementById('explore-sort-select');
  const compatibleToggle = document.getElementById('explore-compatible-toggle');
  const catContainer = document.getElementById('explore-category-pills');
  const resultsEl = document.getElementById('explore-results');
  const metaEl = document.getElementById('explore-results-meta');

  function updateResults() {
    const q = state.search.trim().toLowerCase();
    let list = getUsers().filter((u) => {
      if (currentUser && u.id === currentUser.id) return false;

      if (state.category !== 'All') {
        const hasCategory = (u.teachSkills || []).some((s) => s.category === state.category);
        if (!hasCategory) return false;
      }

      if (state.availability !== 'All') {
        if (!(u.availability || []).includes(state.availability)) return false;
      }

      if (state.compatibleOnly && currentUser) {
        const match = computeCompatibility(currentUser, u);
        if (match.score === 0) return false;
      }

      if (q) {
        const haystack = [
          u.name,
          u.location,
          u.bio,
          ...(u.teachSkills || []).map((s) => `${s.name} ${s.category} ${s.description}`),
          ...(u.learnSkills || [])
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (state.sort === 'match' && currentUser) {
      list = list.sort(
        (a, b) => computeCompatibility(currentUser, b).score - computeCompatibility(currentUser, a).score
      );
    } else if (state.sort === 'name') {
      list = list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list = list.sort(
        (a, b) => (b.teachSkills?.length || 0) - (a.teachSkills?.length || 0)
      );
    }

    metaEl.innerHTML = `<span>Showing <strong>${list.length}</strong> ${list.length === 1 ? 'profile' : 'profiles'}</span>`;

    if (list.length === 0) {
      resultsEl.innerHTML = `
        <div class="empty-state">
          <h3>No matching skill profiles found</h3>
          <p>Try clearing a category or availability filter, or search for another skill.</p>
          <button type="button" class="btn btn-secondary" id="clear-explore-filters">Reset Filters</button>
        </div>
      `;
      document.getElementById('clear-explore-filters')?.addEventListener('click', () => {
        state.search = '';
        state.category = 'All';
        state.availability = 'All';
        state.compatibleOnly = false;
        searchInput.value = '';
        availSelect.value = 'All';
        if (compatibleToggle) compatibleToggle.checked = false;
        catContainer.querySelectorAll('.chip-btn').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-cat') === 'All');
        });
        updateResults();
      });
      return;
    }

    resultsEl.innerHTML = `
      <div class="cards-grid">
        ${list.map((u) => renderProfileCard(u, { showMatchDetails: Boolean(currentUser) })).join('')}
      </div>
    `;
    bindCardActions(resultsEl, updateResults);
  }

  searchInput?.addEventListener('input', (e) => {
    state.search = e.target.value;
    updateResults();
  });

  availSelect?.addEventListener('change', (e) => {
    state.availability = e.target.value;
    updateResults();
  });

  sortSelect?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    updateResults();
  });

  compatibleToggle?.addEventListener('change', (e) => {
    state.compatibleOnly = e.target.checked;
    updateResults();
  });

  catContainer?.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.getAttribute('data-cat') || 'All';
      catContainer.querySelectorAll('.chip-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      updateResults();
    });
  });

  updateResults();
}

/* ==========================================================================
   3. Recommended Matches View
   ========================================================================== */

export function renderMatchesView(root) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    root.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="empty-state">
            <h2>Personalized Skill &amp; Availability Matching</h2>
            <p>Tell us what skills you can teach, what you want to learn, and when you're free. We'll rank compatible partners automatically.</p>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:6px">
              <a href="#register" class="btn btn-primary">Start Swapping Skills</a>
              <a href="#login" class="btn btn-secondary">Log In to Existing Account</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const recommendations = getRecommendedPartners(currentUser, getUsers());

  root.innerHTML = `
    <section class="page-section">
      <div class="container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Recommended Partners for You</h1>
            <p class="page-subtitle">Ranked by mutual skill compatibility and overlapping availability slots.</p>
          </div>
          <a href="#profile" class="btn btn-secondary">Update My Skills &amp; Availability</a>
        </div>

        ${
          recommendations.length === 0
            ? `
              <div class="empty-state">
                <h3>No direct matches yet</h3>
                <p>Add more skills you want to learn or expand your availability in your profile, or browse everyone in Explore Skills.</p>
                <div style="display:flex; gap:10px; flex-wrap:wrap">
                  <a href="#profile" class="btn btn-primary">Update Skills</a>
                  <a href="#explore" class="btn btn-secondary">Explore All Profiles</a>
                </div>
              </div>
            `
            : `
              <div class="results-meta">
                <span>Found <strong>${recommendations.length}</strong> compatible ${recommendations.length === 1 ? 'partner' : 'partners'}</span>
              </div>
              <div class="cards-grid" id="matches-grid">
                ${recommendations.map(({ user }) => renderProfileCard(user, { showMatchDetails: true })).join('')}
              </div>
            `
        }
      </div>
    </section>
  `;

  bindCardActions(root, () => renderMatchesView(root));
}

/* ==========================================================================
   4. Exchange Requests & Invitations View
   ========================================================================== */

export function renderRequestsView(root, query = {}) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    root.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="empty-state">
            <h2>Sign in to manage swap requests</h2>
            <p>Send exchange requests to other members and accept or decline invitations here.</p>
            <div style="display:flex; gap:10px; flex-wrap:wrap">
              <a href="#register" class="btn btn-primary">Start Swapping Skills</a>
              <a href="#login" class="btn btn-secondary">Log In</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  let activeTab = query.tab === 'sent' ? 'sent' : 'incoming';

  function renderTabsAndList() {
    const incoming = getIncomingRequests(currentUser.id);
    const sent = getSentRequests(currentUser.id);
    const pendingIncoming = incoming.filter((r) => r.status === 'pending').length;

    root.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-header">
            <div>
              <h1 class="page-title">Exchange Requests &amp; Invitations</h1>
              <p class="page-subtitle">Accept invitations to connect and unlock direct chat, or review requests you've sent.</p>
            </div>
            <a href="#matches" class="btn btn-secondary">Find More Partners</a>
          </div>

          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn ${activeTab === 'incoming' ? 'active' : ''}" data-tab="incoming">
              Incoming Invitations
              ${pendingIncoming > 0 ? `<span class="nav-count">${pendingIncoming}</span>` : ''}
            </button>
            <button type="button" class="tab-btn ${activeTab === 'sent' ? 'active' : ''}" data-tab="sent">
              Sent Requests (${sent.length})
            </button>
          </div>

          <div id="requests-list-container"></div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        renderTabsAndList();
      });
    });

    const listEl = document.getElementById('requests-list-container');
    const items = activeTab === 'incoming' ? incoming : sent;

    if (items.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>${activeTab === 'incoming' ? 'No incoming invitations yet' : 'No sent requests yet'}</h3>
          <p>${activeTab === 'incoming' ? 'When someone proposes a skill swap with you, it will appear here.' : 'Browse compatible partners and send your first skill exchange request!'}</p>
          <a href="#matches" class="btn btn-primary">Browse Recommended Partners</a>
        </div>
      `;
      return;
    }

    listEl.innerHTML = `
      <div class="request-list">
        ${items
          .map((req) => {
            const partnerId = activeTab === 'incoming' ? req.fromUserId : req.toUserId;
            const partner = getUserById(partnerId);
            if (!partner) return '';
            const statusClass = `badge-status-${req.status}`;
            const statusLabel = req.status.charAt(0).toUpperCase() + req.status.slice(1);

            const swapText = activeTab === 'incoming'
              ? `<strong>${escapeHtml(partner.name.split(' ')[0])} teaches:</strong> ${escapeHtml(req.offeredSkill)} &nbsp;↔&nbsp; <strong>Wants to learn:</strong> ${escapeHtml(req.requestedSkill)}`
              : `<strong>You offered:</strong> ${escapeHtml(req.offeredSkill)} &nbsp;↔&nbsp; <strong>Want to learn:</strong> ${escapeHtml(req.requestedSkill)}`;

            let actionsHtml = '';
            if (activeTab === 'incoming' && req.status === 'pending') {
              actionsHtml = `
                <button type="button" class="btn btn-danger-outline btn-sm" data-decline-id="${escapeHtml(req.id)}">Decline</button>
                <button type="button" class="btn btn-teal btn-sm" data-accept-id="${escapeHtml(req.id)}">Accept &amp; Connect</button>
              `;
            } else if (req.status === 'accepted') {
              actionsHtml = `<a href="#messages?partner=${escapeHtml(partner.id)}" class="btn btn-teal btn-sm">Open Chat</a>`;
            } else if (activeTab === 'sent' && req.status === 'pending') {
              actionsHtml = `<button type="button" class="btn btn-secondary btn-sm" data-cancel-id="${escapeHtml(req.id)}">Cancel Request</button>`;
            }

            return `
              <article class="request-card">
                <div class="request-header">
                  <div class="card-person">
                    ${renderAvatar(partner)}
                    <div>
                      <h3 class="card-name">${escapeHtml(partner.name)}</h3>
                      <div class="card-location">${escapeHtml(partner.location)} · ${formatRelativeTime(req.createdAt)}</div>
                    </div>
                  </div>
                  <div style="display:flex; align-items:center; gap:8px">
                    <span class="badge badge-avail">${escapeHtml(req.preferredSlot)}</span>
                    <span class="badge ${statusClass}">${statusLabel}</span>
                  </div>
                </div>

                <div class="request-exchange-banner">${swapText}</div>

                ${req.message ? `<p class="request-message">${escapeHtml(req.message)}</p>` : ''}

                <div class="request-actions">
                  <button type="button" class="btn btn-ghost btn-sm" data-inspect-partner="${escapeHtml(partner.id)}">View Profile</button>
                  ${actionsHtml}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    listEl.querySelectorAll('[data-accept-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = respondToRequest(btn.getAttribute('data-accept-id'), 'accept');
        if (res.error) {
          showToast(res.error);
          return;
        }
        showToast('Invitation accepted! You are now connected and can chat.', 'success');
        renderTabsAndList();
      });
    });

    listEl.querySelectorAll('[data-decline-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = respondToRequest(btn.getAttribute('data-decline-id'), 'decline');
        if (res.error) {
          showToast(res.error);
          return;
        }
        showToast('Invitation declined.');
        renderTabsAndList();
      });
    });

    listEl.querySelectorAll('[data-cancel-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cancelRequest(btn.getAttribute('data-cancel-id'));
        showToast('Request cancelled.');
        renderTabsAndList();
      });
    });

    listEl.querySelectorAll('[data-inspect-partner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const user = getUserById(btn.getAttribute('data-inspect-partner'));
        if (!user) return;
        openProfileModal(user, (targetUser) => openRequestModal(targetUser, renderTabsAndList));
      });
    });
  }

  renderTabsAndList();
}

/* ==========================================================================
   5. Chat / Messages View (After Connecting)
   ========================================================================== */

let lastSelectedConvId = null;

export function renderMessagesView(root, query = {}) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    root.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="empty-state">
            <h2>Sign in to chat with connected partners</h2>
            <p>Once an exchange invitation is accepted, you can message your swap partner to schedule lessons.</p>
            <div style="display:flex; gap:10px; flex-wrap:wrap">
              <a href="#register" class="btn btn-primary">Start Swapping Skills</a>
              <a href="#login" class="btn btn-secondary">Log In</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const conversations = getConnectedConversations(currentUser.id);
  if (conversations.length === 0) {
    root.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="empty-state">
            <h2>No connected partners yet</h2>
            <p>Accept an incoming invitation or send an exchange request to start chatting with a skill swap partner.</p>
            <div style="display:flex; gap:10px; flex-wrap:wrap">
              <a href="#requests" class="btn btn-primary">Check Invitations</a>
              <a href="#matches" class="btn btn-secondary">Find Compatible Partners</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  let selectedConv = conversations.find((c) => c.id === lastSelectedConvId) || conversations[0];
  let mobileThreadOpen = Boolean(query.partner || lastSelectedConvId);
  if (query.partner) {
    const matchConv = conversations.find((c) => c.participantIds.includes(query.partner));
    if (matchConv) selectedConv = matchConv;
  }
  lastSelectedConvId = selectedConv.id;

  function drawChat() {
    const activeConvs = getConnectedConversations(currentUser.id);
    const currentSelected = activeConvs.find((c) => c.id === selectedConv.id) || activeConvs[0];
    selectedConv = currentSelected;

    const partnerId = currentSelected.participantIds.find((id) => id !== currentUser.id);
    const partner = getUserById(partnerId);

    root.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-header" style="margin-bottom: 18px">
            <div>
              <h1 class="page-title">Messages</h1>
              <p class="page-subtitle">Coordinate times and lesson goals with your connected swap partners.</p>
            </div>
          </div>

          <div class="chat-shell ${mobileThreadOpen ? 'thread-open' : ''}">
            <aside class="chat-sidebar">
              <div class="chat-sidebar-header">Connected Partners (${activeConvs.length})</div>
              <div class="chat-thread-list">
                ${activeConvs
                  .map((conv) => {
                    const pId = conv.participantIds.find((id) => id !== currentUser.id);
                    const p = getUserById(pId);
                    if (!p) return '';
                    const lastMsg = conv.messages[conv.messages.length - 1];
                    const isActive = conv.id === currentSelected.id ? 'active' : '';
                    return `
                      <button type="button" class="chat-thread-item ${isActive}" data-conv-id="${escapeHtml(conv.id)}">
                        ${renderAvatar(p)}
                        <div class="chat-thread-meta">
                          <div class="chat-thread-top">
                            <span class="chat-thread-name">${escapeHtml(p.name)}</span>
                            <span class="chat-thread-time">${lastMsg ? formatRelativeTime(lastMsg.createdAt) : ''}</span>
                          </div>
                          <div class="chat-thread-swap">${escapeHtml(conv.swapSummary)}</div>
                          <div class="chat-thread-preview">${lastMsg ? escapeHtml(lastMsg.text) : 'Say hello to start swapping!'}</div>
                        </div>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </aside>

            <div class="chat-main">
              <div class="chat-main-header">
                <div class="card-person">
                  <button type="button" class="btn btn-secondary btn-sm chat-back-btn" id="chat-mobile-back">← Back</button>
                  ${renderAvatar(partner)}
                  <div>
                    <div class="card-name">${escapeHtml(partner?.name || 'Partner')}</div>
                    <div class="card-location">${escapeHtml(currentSelected.swapSummary)}</div>
                  </div>
                </div>
                ${
                  partner
                    ? `<button type="button" class="btn btn-ghost btn-sm" id="chat-view-partner-btn">Profile</button>`
                    : ''
                }
              </div>

              <div class="chat-messages" id="chat-messages-scroll">
                ${currentSelected.messages
                  .map((m) => {
                    const isMe = m.senderId === currentUser.id;
                    return `
                      <div class="msg-row ${isMe ? 'me' : 'them'}">
                        <div class="msg-bubble">${escapeHtml(m.text)}</div>
                        <span class="msg-time">${formatClockTime(m.createdAt)}</span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>

              <div class="chat-quick-prompts">
                <button type="button" class="quick-prompt-btn" data-quick-msg="How does ${escapeHtml(partner?.availability?.[0] || 'this week')} work for our first 45-min swap?">Suggest time</button>
                <button type="button" class="quick-prompt-btn" data-quick-msg="Let's split our session 20 mins on your topic and 20 mins on mine!">Propose 20/20 split</button>
                <button type="button" class="quick-prompt-btn" data-quick-msg="What are your top goals for our first lesson?">Ask learning goals</button>
              </div>

              <form class="chat-composer" id="chat-composer-form">
                <input
                  type="text"
                  id="chat-message-input"
                  class="input"
                  placeholder="Write a message to ${escapeHtml(partner?.name.split(' ')[0] || 'your partner')}..."
                  autocomplete="off"
                  required
                />
                <button type="submit" class="btn btn-primary btn-sm">Send</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    `;

    const scrollBox = document.getElementById('chat-messages-scroll');
    if (scrollBox) {
      scrollBox.scrollTop = scrollBox.scrollHeight;
    }

    root.querySelectorAll('[data-conv-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-conv-id');
        const found = activeConvs.find((c) => c.id === id);
        if (found) {
          selectedConv = found;
          lastSelectedConvId = found.id;
          mobileThreadOpen = true;
          drawChat();
        }
      });
    });

    document.getElementById('chat-mobile-back')?.addEventListener('click', () => {
      mobileThreadOpen = false;
      lastSelectedConvId = null;
      drawChat();
    });

    document.getElementById('chat-view-partner-btn')?.addEventListener('click', () => {
      if (partner) {
        openProfileModal(partner, () => {});
      }
    });

    const input = document.getElementById('chat-message-input');
    root.querySelectorAll('[data-quick-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (input) {
          input.value = btn.getAttribute('data-quick-msg') || '';
          input.focus();
        }
      });
    });

    document.getElementById('chat-composer-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) return;
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      sendChatMessage(currentSelected.id, text);
    });
  }

  drawChat();
}

/* ==========================================================================
   6. Registration, Login & Profile Editor Views
   ========================================================================== */

function renderSkillAndProfileForm({ mode, initialUser = null }) {
  const isEdit = mode === 'edit';
  const teachSkills = structuredClone(initialUser?.teachSkills || []);
  const learnSkills = new Set(initialUser?.learnSkills || []);
  const availability = new Set(initialUser?.availability || ['Weekday Evenings']);

  return {
    teachSkills,
    learnSkills,
    availability,
    html: `
      <form id="account-skill-form" novalidate>
        <div id="auth-form-error" class="form-error" style="display:none"></div>

        <div class="form-grid-2">
          <label class="field">
            <span class="field-label">Full name</span>
            <input type="text" class="input" name="name" required placeholder="Alex Rivera" value="${escapeHtml(initialUser?.name || '')}" />
          </label>

          <label class="field">
            <span class="field-label">Location or timezone</span>
            <input type="text" class="input" name="location" placeholder="Denver, CO · Remote" value="${escapeHtml(initialUser?.location || '')}" />
          </label>
        </div>

        ${
          !isEdit
            ? `
            <div class="form-grid-2" style="margin-top: 14px">
              <label class="field">
                <span class="field-label">Email address</span>
                <input type="email" class="input" name="email" required placeholder="alex@example.com" />
              </label>

              <label class="field">
                <span class="field-label">Password</span>
                <input type="password" class="input" name="password" required minlength="4" placeholder="At least 4 characters" />
              </label>
            </div>
          `
            : ''
        }

        <label class="field" style="margin-top: 14px">
          <span class="field-label">Short bio</span>
          <textarea class="textarea" name="bio" required placeholder="Share a bit about your background and how you enjoy learning with others...">${escapeHtml(initialUser?.bio || '')}</textarea>
        </label>

        <!-- Teach Skills Builder -->
        <div class="form-section">
          <h3 class="form-section-title">1. Describe skills you can teach</h3>
          <p class="form-section-hint">Add one or more skills and briefly describe what you can help a partner learn.</p>

          <div class="skill-builder-row">
            <input type="text" id="teach-name-input" class="input" list="popular-skill-suggestions" placeholder="Skill name (e.g. Python, Guitar)" />
            <datalist id="popular-skill-suggestions">
              ${POPULAR_SKILLS.map((s) => `<option value="${escapeHtml(s.name)}">`).join('')}
            </datalist>

            <select id="teach-category-select" class="select">
              ${SKILL_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>

            <select id="teach-level-select" class="select">
              <option value="Beginner-friendly">Beginner-friendly</option>
              <option value="Intermediate" selected>Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Native / Fluent">Native / Fluent</option>
            </select>
          </div>

          <div style="display:flex; gap:10px; align-items:flex-start; flex-wrap:wrap">
            <input type="text" id="teach-desc-input" class="input" style="flex:1; min-width:220px" placeholder="Brief description (e.g. Beginner-friendly grammar & conversation)" />
            <button type="button" id="add-teach-skill-btn" class="btn btn-teal btn-sm">+ Add Teaching Skill</button>
          </div>

          <div id="teach-skills-list" class="skill-added-list"></div>
        </div>

        <!-- Learn Skills Selector -->
        <div class="form-section">
          <h3 class="form-section-title">2. Choose skills you want to learn</h3>
          <p class="form-section-hint">Pick from popular skills or add your own.</p>

          <div class="selectable-chips" id="learn-chips-grid">
            ${POPULAR_SKILLS.map(
              (s) => `<button type="button" class="select-chip" data-learn-chip="${escapeHtml(s.name)}">${escapeHtml(s.name)}</button>`
            ).join('')}
          </div>

          <div style="display:flex; gap:10px; margin-top: 12px">
            <input type="text" id="custom-learn-input" class="input" placeholder="Add another skill to learn (e.g. Chess, Video Editing)" />
            <button type="button" id="add-custom-learn-btn" class="btn btn-secondary btn-sm">Add</button>
          </div>
          <div id="selected-learn-summary" class="tag-list" style="margin-top: 10px"></div>
        </div>

        <!-- Availability Selector -->
        <div class="form-section">
          <h3 class="form-section-title">3. When are you usually available?</h3>
          <p class="form-section-hint">Used to recommend partners with overlapping schedules.</p>

          <div class="selectable-chips" id="avail-chips-grid">
            ${AVAILABILITY_SLOTS.map(
              (slot) => `<button type="button" class="select-chip" data-avail-chip="${escapeHtml(slot)}">${escapeHtml(slot)}</button>`
            ).join('')}
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:12px; margin-top: 26px; padding-top: 18px; border-top: 1px solid var(--border-subtle)">
          ${!isEdit ? `<a href="#login" class="btn btn-ghost">Already have an account? Log in</a>` : ''}
          <button type="submit" class="btn btn-primary btn-lg">${isEdit ? 'Save Profile Changes' : 'Create Account &amp; Find Matches'}</button>
        </div>
      </form>
    `
  };
}

function bindSkillAndProfileForm(formState, onSubmitPayload) {
  const teachListEl = document.getElementById('teach-skills-list');
  const teachNameInput = document.getElementById('teach-name-input');
  const teachCatSelect = document.getElementById('teach-category-select');
  const teachLevelSelect = document.getElementById('teach-level-select');
  const teachDescInput = document.getElementById('teach-desc-input');
  const learnSummaryEl = document.getElementById('selected-learn-summary');
  const customLearnInput = document.getElementById('custom-learn-input');

  function renderTeachList() {
    if (formState.teachSkills.length === 0) {
      teachListEl.innerHTML = `<p style="font-size:0.86rem; color:var(--ink-muted)">No teaching skills added yet. Add at least one above.</p>`;
      return;
    }
    teachListEl.innerHTML = formState.teachSkills
      .map(
        (s, idx) => `
        <div class="skill-added-item">
          <div>
            <h4>${escapeHtml(s.name)} <span class="badge badge-teach">${escapeHtml(s.category)} · ${escapeHtml(s.level)}</span></h4>
            <p>${escapeHtml(s.description || 'Hands-on peer guidance and Q&A.')}</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-remove-teach="${idx}">Remove</button>
        </div>
      `
      )
      .join('');

    teachListEl.querySelectorAll('[data-remove-teach]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-teach'));
        formState.teachSkills.splice(idx, 1);
        renderTeachList();
      });
    });
  }

  function renderLearnUI() {
    document.querySelectorAll('[data-learn-chip]').forEach((chip) => {
      const val = chip.getAttribute('data-learn-chip');
      chip.classList.toggle('selected-amber', formState.learnSkills.has(val));
    });

    if (formState.learnSkills.size === 0) {
      learnSummaryEl.innerHTML = `<span style="font-size:0.85rem; color:var(--ink-muted)">Select at least one skill you want to learn.</span>`;
      return;
    }

    learnSummaryEl.innerHTML = Array.from(formState.learnSkills)
      .map(
        (skill) => `
        <span class="badge badge-learn" style="gap:6px">
          ${escapeHtml(skill)}
          <button type="button" data-remove-learn="${escapeHtml(skill)}" aria-label="Remove ${escapeHtml(skill)}" style="border:none; background:none; color:inherit; padding:0; font-weight:700">×</button>
        </span>
      `
      )
      .join('');

    learnSummaryEl.querySelectorAll('[data-remove-learn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        formState.learnSkills.delete(btn.getAttribute('data-remove-learn'));
        renderLearnUI();
      });
    });
  }

  function renderAvailUI() {
    document.querySelectorAll('[data-avail-chip]').forEach((chip) => {
      const val = chip.getAttribute('data-avail-chip');
      chip.classList.toggle('selected', formState.availability.has(val));
    });
  }

  function tryAddTeachSkill() {
    const name = teachNameInput.value.trim();
    if (!name) return false;
    const category = teachCatSelect.value;
    const level = teachLevelSelect.value;
    const description = teachDescInput.value.trim();
    formState.teachSkills.push({ name, category, level, description });
    teachNameInput.value = '';
    teachDescInput.value = '';
    renderTeachList();
    return true;
  }

  document.getElementById('add-teach-skill-btn')?.addEventListener('click', () => {
    if (!tryAddTeachSkill()) {
      teachNameInput.focus();
    }
  });

  teachNameInput?.addEventListener('input', () => {
    const matched = POPULAR_SKILLS.find((s) => s.name.toLowerCase() === teachNameInput.value.trim().toLowerCase());
    if (matched) {
      teachCatSelect.value = matched.category;
    }
  });

  document.querySelectorAll('[data-learn-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-learn-chip');
      if (formState.learnSkills.has(val)) {
        formState.learnSkills.delete(val);
      } else {
        formState.learnSkills.add(val);
      }
      renderLearnUI();
    });
  });

  document.getElementById('add-custom-learn-btn')?.addEventListener('click', () => {
    const val = customLearnInput.value.trim();
    if (!val) return;
    formState.learnSkills.add(val);
    customLearnInput.value = '';
    renderLearnUI();
  });

  document.querySelectorAll('[data-avail-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-avail-chip');
      if (formState.availability.has(val)) {
        formState.availability.delete(val);
      } else {
        formState.availability.add(val);
      }
      renderAvailUI();
    });
  });

  renderTeachList();
  renderLearnUI();
  renderAvailUI();

  const form = document.getElementById('account-skill-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const errEl = document.getElementById('auth-form-error');
    const showError = (msg) => {
      errEl.textContent = msg;
      errEl.style.display = 'block';
      errEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    // If user typed a skill name in the input without clicking "+ Add", include it automatically
    if (teachNameInput.value.trim()) {
      tryAddTeachSkill();
    }

    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const location = String(fd.get('location') || '').trim();
    const bio = String(fd.get('bio') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');

    if (!name) return showError('Please enter your full name.');
    if (!bio) return showError('Please write a short bio so partners can get to know you.');
    if (formState.teachSkills.length === 0) {
      return showError('Please add at least one skill you can teach.');
    }
    if (formState.learnSkills.size === 0) {
      return showError('Please select at least one skill you want to learn.');
    }
    if (formState.availability.size === 0) {
      return showError('Please choose at least one availability slot.');
    }

    const errorMsg = onSubmitPayload({
      name,
      location,
      bio,
      email,
      password,
      teachSkills: formState.teachSkills,
      learnSkills: Array.from(formState.learnSkills),
      availability: Array.from(formState.availability)
    });

    if (errorMsg) {
      showError(errorMsg);
    }
  });
}

export function renderRegisterView(root) {
  const formModel = renderSkillAndProfileForm({ mode: 'register' });

  root.innerHTML = `
    <section class="page-section">
      <div class="container auth-layout">
        <div class="page-header">
          <div>
            <h1 class="page-title">Start Swapping Skills</h1>
            <p class="page-subtitle">Create your free SkillSwap profile to get matched with compatible learners and teachers.</p>
          </div>
        </div>

        <div class="auth-card">
          ${formModel.html}
        </div>
      </div>
    </section>
  `;

  bindSkillAndProfileForm(formModel, (payload) => {
    if (!payload.email || !payload.email.includes('@')) {
      return 'Please enter a valid email address.';
    }
    if (!payload.password || payload.password.length < 4) {
      return 'Password must be at least 4 characters.';
    }
    const res = registerUser(payload);
    if (res.error) return res.error;

    showToast(`Welcome to SkillSwap, ${res.user.name.split(' ')[0]}! We found compatible partners for you.`, 'success');
    window.location.hash = '#matches';
    return null;
  });
}

export function renderLoginView(root) {
  const demoUsers = getUsers().filter((u) => u.isDemo).slice(0, 4);

  root.innerHTML = `
    <section class="page-section">
      <div class="container auth-layout" style="max-width: 560px">
        <div class="page-header">
          <div>
            <h1 class="page-title">Welcome back</h1>
            <p class="page-subtitle">Sign in to view your matches, invitations, and messages.</p>
          </div>
        </div>

        <div class="auth-card">
          <form id="login-form" style="display:flex; flex-direction:column; gap:14px">
            <div id="login-error" class="form-error" style="display:none"></div>

            <label class="field">
              <span class="field-label">Email address</span>
              <input type="email" name="email" class="input" required placeholder="maya@skillswap.demo" />
            </label>

            <label class="field">
              <span class="field-label">Password</span>
              <input type="password" name="password" class="input" required placeholder="Enter your password" />
            </label>

            <button type="submit" class="btn btn-primary btn-lg" style="margin-top:6px">Log In</button>
          </form>

          <p style="text-align:center; font-size:0.9rem; color:var(--ink-secondary); margin-top:16px">
            New to SkillSwap? <a href="#register" style="font-weight:700; color:var(--accent-primary)">Start Swapping Skills →</a>
          </p>

          <div class="demo-accounts-box">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap">
              <strong style="font-size:0.92rem">Quick Demo Login</strong>
              <span style="font-size:0.8rem; color:var(--ink-muted)">1-click sign-in to explore</span>
            </div>
            <div class="demo-accounts-grid">
              ${demoUsers
                .map(
                  (u) => `
                  <button type="button" class="demo-btn" data-demo-login="${escapeHtml(u.id)}">
                    ${renderAvatar(u, 'avatar-sm')}
                    <div style="min-width:0">
                      <div style="font-weight:700; font-size:0.88rem">${escapeHtml(u.name)}</div>
                      <div style="font-size:0.76rem; color:var(--ink-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${escapeHtml(u.teachSkills[0]?.name || '')}</div>
                    </div>
                  </button>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const form = document.getElementById('login-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const res = loginUser({
      email: String(fd.get('email') || ''),
      password: String(fd.get('password') || '')
    });
    if (res.error) {
      const errEl = document.getElementById('login-error');
      errEl.textContent = res.error;
      errEl.style.display = 'block';
      return;
    }
    showToast(`Signed in as ${res.user.name}.`, 'success');
    window.location.hash = '#matches';
  });

  root.querySelectorAll('[data-demo-login]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = loginAsUserId(btn.getAttribute('data-demo-login'));
      if (res.user) {
        showToast(`Signed in as ${res.user.name}.`, 'success');
        window.location.hash = '#matches';
      }
    });
  });
}

export function renderProfileView(root) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.hash = '#register';
    return;
  }

  const formModel = renderSkillAndProfileForm({ mode: 'edit', initialUser: currentUser });

  root.innerHTML = `
    <section class="page-section">
      <div class="container auth-layout">
        <div class="page-header">
          <div>
            <h1 class="page-title">Your Profile &amp; Skills</h1>
            <p class="page-subtitle">Keep your teaching skills, learning wishlist, and availability up to date for better matches.</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="reset-demo-btn">Reset Demo Data</button>
        </div>

        <div class="auth-card">
          ${formModel.html}
        </div>
      </div>
    </section>
  `;

  bindSkillAndProfileForm(formModel, (payload) => {
    updateCurrentUser({
      name: payload.name,
      location: payload.location || 'Remote',
      bio: payload.bio,
      teachSkills: payload.teachSkills,
      learnSkills: payload.learnSkills,
      availability: payload.availability
    });
    showToast('Profile and skills updated!', 'success');
    window.location.hash = '#matches';
    return null;
  });

  document.getElementById('reset-demo-btn')?.addEventListener('click', () => {
    resetDemoData();
    showToast('Demo community data restored.');
    window.location.hash = '#home';
  });
}
