import {
  getCurrentUser,
  getPendingIncomingCount,
  getConnectedConversations,
  getRequestStatusBetween,
  sendSwapRequest,
  logoutUser
} from './store.js';
import { computeCompatibility } from './matching.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatRelativeTime(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatClockTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function showToast(message, type = 'default') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type === 'success' ? 'success' : ''}`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

export function renderAvatar(user, sizeClass = '') {
  const bg = user?.avatarColor || '#0F766E';
  return `<div class="avatar ${sizeClass}" style="background-color: ${escapeHtml(bg)}" aria-hidden="true">${escapeHtml(getInitials(user?.name))}</div>`;
}

export function renderHeader(activeRoute) {
  const header = document.getElementById('site-header');
  if (!header) return;

  const currentUser = getCurrentUser();
  const pendingCount = getPendingIncomingCount(currentUser?.id);
  const convCount = getConnectedConversations(currentUser?.id).length;

  const navItems = [
    { route: 'home', label: 'Home' },
    { route: 'explore', label: 'Explore Skills' },
    { route: 'matches', label: 'Matches' },
    { route: 'requests', label: 'Requests', badge: pendingCount, badgeTone: '' },
    { route: 'messages', label: 'Messages', badge: convCount, badgeTone: 'teal' }
  ];

  const navLinksHtml = navItems
    .map((item) => {
      const isActive = activeRoute === item.route ? 'active' : '';
      const badgeHtml = item.badge > 0
        ? `<span class="nav-count ${item.badgeTone}">${item.badge}</span>`
        : '';
      return `<a href="#${item.route}" class="nav-link ${isActive}">${item.label}${badgeHtml}</a>`;
    })
    .join('');

  const rightActionsHtml = currentUser
    ? `
      <a href="#profile" class="user-pill" title="Edit profile & skills">
        ${renderAvatar(currentUser, 'avatar-sm')}
        <span>${escapeHtml(currentUser.name.split(' ')[0])}</span>
      </a>
      <button type="button" class="btn btn-ghost btn-sm" id="header-logout-btn">Sign Out</button>
    `
    : `
      <a href="#login" class="btn btn-ghost btn-sm">Log In</a>
      <a href="#register" class="btn btn-primary btn-sm">Start Swapping Skills</a>
    `;

  const mobileActionsHtml = currentUser
    ? `
      <a href="#profile" class="btn btn-secondary btn-full">My Profile (${escapeHtml(currentUser.name.split(' ')[0])})</a>
      <button type="button" class="btn btn-ghost btn-full" id="mobile-logout-btn">Sign Out</button>
    `
    : `
      <a href="#register" class="btn btn-primary btn-full">Start Swapping Skills</a>
      <a href="#login" class="btn btn-secondary btn-full">Log In</a>
    `;

  header.innerHTML = `
    <div class="container header-inner">
      <a href="#home" class="brand-link">
        <span class="brand-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 3l4 4-4 4"></path>
            <path d="M20 7H4"></path>
            <path d="M8 21l-4-4 4-4"></path>
            <path d="M4 17h16"></path>
          </svg>
        </span>
        <span>SkillSwap</span>
      </a>

      <nav class="nav-links" aria-label="Main navigation">
        ${navLinksHtml}
      </nav>

      <div class="header-actions">
        ${rightActionsHtml}
      </div>

      <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Toggle navigation menu" aria-expanded="false">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M4 7h16M4 12h16M4 17h16"></path>
        </svg>
      </button>
    </div>

    <div class="mobile-drawer" id="mobile-drawer">
      <div class="mobile-nav-list">
        ${navLinksHtml}
      </div>
      <div class="mobile-nav-actions">
        ${mobileActionsHtml}
      </div>
    </div>
  `;

  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const handleLogout = () => {
    logoutUser();
    showToast('Signed out.');
    window.location.hash = '#home';
  };
  document.getElementById('header-logout-btn')?.addEventListener('click', handleLogout);
  document.getElementById('mobile-logout-btn')?.addEventListener('click', handleLogout);
}

export function renderFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML = `
    <div class="container footer-inner">
      <div>
        <strong>SkillSwap</strong> · Peer-to-peer skill exchange with zero money involved.
      </div>
      <div class="footer-links">
        <a href="#explore">Explore Skills</a>
        <a href="#matches">Recommended Partners</a>
        <a href="#register">Create Account</a>
      </div>
    </div>
  `;
}

export function renderProfileCard(user, { showMatchDetails = false } = {}) {
  const currentUser = getCurrentUser();
  const match = currentUser ? computeCompatibility(currentUser, user) : null;
  const existingReq = currentUser ? getRequestStatusBetween(currentUser.id, user.id) : null;

  const teachTags = (user.teachSkills || [])
    .map((s) => `<span class="badge badge-teach">${escapeHtml(s.name)}</span>`)
    .join('');

  const learnTags = (user.learnSkills || [])
    .map((s) => `<span class="badge badge-learn">${escapeHtml(s)}</span>`)
    .join('');

  const availTags = (user.availability || [])
    .map((slot) => {
      const isOverlap = match?.overlappingSlots?.includes(slot);
      return `<span class="badge ${isOverlap ? 'badge-avail-overlap' : 'badge-avail'}">${escapeHtml(slot)}</span>`;
    })
    .join('');

  let matchBadge = '';
  if (match && match.score > 0) {
    matchBadge = match.isMutual
      ? `<span class="badge badge-mutual">${match.score}% Mutual Match</span>`
      : `<span class="badge badge-match">${match.score}% Match</span>`;
  }

  let reasonsBlock = '';
  if (showMatchDetails && match && match.reasons.length > 0) {
    reasonsBlock = `
      <div class="match-reasons">
        ${match.reasons
          .map((r) => `<div class="match-reason-row"><span>✓</span><span>${escapeHtml(r)}</span></div>`)
          .join('')}
      </div>
    `;
  }

  let primaryBtnHtml = `<button type="button" class="btn btn-primary btn-sm" data-request-user="${escapeHtml(user.id)}">Request Swap</button>`;
  if (currentUser && currentUser.id === user.id) {
    primaryBtnHtml = `<a href="#profile" class="btn btn-secondary btn-sm">Edit Your Profile</a>`;
  } else if (existingReq?.status === 'accepted') {
    primaryBtnHtml = `<a href="#messages?partner=${escapeHtml(user.id)}" class="btn btn-teal btn-sm">Open Chat</a>`;
  } else if (existingReq?.status === 'pending') {
    primaryBtnHtml = `<a href="#requests" class="btn btn-secondary btn-sm">Request Pending</a>`;
  }

  return `
    <article class="profile-card" data-profile-id="${escapeHtml(user.id)}">
      <div class="card-top">
        <div class="card-person">
          ${renderAvatar(user)}
          <div>
            <h3 class="card-name">${escapeHtml(user.name)}</h3>
            <div class="card-location">${escapeHtml(user.location)}</div>
          </div>
        </div>
        ${matchBadge}
      </div>

      <p class="card-bio">${escapeHtml(user.bio)}</p>

      <div class="skill-group">
        <span class="skill-group-label">Can Teach</span>
        <div class="tag-list">${teachTags}</div>
      </div>

      <div class="skill-group">
        <span class="skill-group-label">Wants to Learn</span>
        <div class="tag-list">${learnTags}</div>
      </div>

      <div class="skill-group">
        <span class="skill-group-label">Availability</span>
        <div class="tag-list">${availTags}</div>
      </div>

      ${reasonsBlock}

      <div class="card-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-view-user="${escapeHtml(user.id)}">View Profile</button>
        ${primaryBtnHtml}
      </div>
    </article>
  `;
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.remove('open');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

function openModal(html) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `<div class="modal-dialog" role="dialog" aria-modal="true">${html}</div>`;
  root.classList.add('open');
  root.setAttribute('aria-hidden', 'false');

  root.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });
}

export function openProfileModal(user, onRequestClick) {
  const currentUser = getCurrentUser();
  const match = currentUser ? computeCompatibility(currentUser, user) : null;
  const existingReq = currentUser ? getRequestStatusBetween(currentUser.id, user.id) : null;

  const teachListHtml = (user.teachSkills || [])
    .map(
      (s) => `
      <div class="skill-added-item">
        <div>
          <h4>${escapeHtml(s.name)} <span class="badge badge-teach">${escapeHtml(s.level || 'Intermediate')}</span></h4>
          <p>${escapeHtml(s.description || 'Hands-on peer coaching and guided practice.')}</p>
        </div>
      </div>`
    )
    .join('');

  const learnTags = (user.learnSkills || [])
    .map((s) => `<span class="badge badge-learn">${escapeHtml(s)}</span>`)
    .join('');

  const availTags = (user.availability || [])
    .map((slot) => {
      const isOverlap = match?.overlappingSlots?.includes(slot);
      return `<span class="badge ${isOverlap ? 'badge-avail-overlap' : 'badge-avail'}">${escapeHtml(slot)}</span>`;
    })
    .join('');

  let actionHtml = `<button type="button" class="btn btn-primary" id="modal-request-btn">Send Exchange Request</button>`;
  if (currentUser && currentUser.id === user.id) {
    actionHtml = `<a href="#profile" class="btn btn-secondary" data-close-modal>Edit My Profile</a>`;
  } else if (existingReq?.status === 'accepted') {
    actionHtml = `<a href="#messages?partner=${escapeHtml(user.id)}" class="btn btn-teal" data-close-modal>Message ${escapeHtml(user.name.split(' ')[0])}</a>`;
  } else if (existingReq?.status === 'pending') {
    actionHtml = `<a href="#requests" class="btn btn-secondary" data-close-modal>View Pending Request</a>`;
  }

  openModal(`
    <div class="modal-header">
      <div class="card-person">
        ${renderAvatar(user, 'avatar-lg')}
        <div>
          <h2 class="card-name" style="font-size: 1.35rem">${escapeHtml(user.name)}</h2>
          <div class="card-location">${escapeHtml(user.location)}</div>
        </div>
      </div>
      <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
    </div>

    <p style="color: var(--ink-secondary)">${escapeHtml(user.bio)}</p>

    ${
      match && match.score > 0
        ? `<div class="match-reasons">
            <strong>${match.score}% Compatibility ${match.isMutual ? '(Mutual Skill Swap!)' : ''}</strong>
            ${match.reasons.map((r) => `<div class="match-reason-row"><span>✓</span><span>${escapeHtml(r)}</span></div>`).join('')}
          </div>`
        : ''
    }

    <div class="skill-group">
      <span class="skill-group-label">Skills ${escapeHtml(user.name.split(' ')[0])} Can Teach</span>
      <div class="skill-added-list" style="margin-top: 4px">${teachListHtml}</div>
    </div>

    <div class="skill-group">
      <span class="skill-group-label">Skills They Want to Learn</span>
      <div class="tag-list">${learnTags}</div>
    </div>

    <div class="skill-group">
      <span class="skill-group-label">Availability</span>
      <div class="tag-list">${availTags}</div>
    </div>

    <div style="display:flex; justify-content:flex-end; gap:10px; padding-top:8px; border-top:1px solid var(--border-subtle)">
      <button type="button" class="btn btn-secondary" data-close-modal>Close</button>
      ${actionHtml}
    </div>
  `);

  document.getElementById('modal-request-btn')?.addEventListener('click', () => {
    closeModal();
    onRequestClick(user);
  });
}

export function openRequestModal(partner, onSuccess) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    openModal(`
      <div class="modal-header">
        <div>
          <h2 style="font-size: 1.3rem">Create a free account to swap skills</h2>
          <p style="color: var(--ink-secondary); margin-top:4px">Tell the community what you can teach and want to learn before sending an invitation to ${escapeHtml(partner.name)}.</p>
        </div>
        <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:flex-end; margin-top:8px">
        <a href="#login" class="btn btn-secondary" data-close-modal>Log In</a>
        <a href="#register" class="btn btn-primary" data-close-modal>Start Swapping Skills</a>
      </div>
    `);
    return;
  }

  const match = computeCompatibility(currentUser, partner);
  const defaultOffered = match.iTeachWhatTheyWant[0] || currentUser.teachSkills[0]?.name || 'Skill Coaching';
  const defaultRequested = match.theyTeachWhatIWant[0] || partner.teachSkills[0]?.name || '';

  const myTeachOptions = (currentUser.teachSkills || [])
    .map((s) => `<option value="${escapeHtml(s.name)}" ${s.name === defaultOffered ? 'selected' : ''}>${escapeHtml(s.name)}</option>`)
    .join('');

  const theirTeachOptions = (partner.teachSkills || [])
    .map((s) => `<option value="${escapeHtml(s.name)}" ${s.name === defaultRequested ? 'selected' : ''}>${escapeHtml(s.name)}</option>`)
    .join('');

  const slotChoices = match.overlappingSlots.length > 0
    ? match.overlappingSlots
    : (partner.availability || ['Flexible / Async']);

  const slotOptions = slotChoices
    .map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`)
    .join('');

  const buildDefaultMessage = (offered, requested) =>
    `Hi ${partner.name.split(' ')[0]}! I'd love to swap skills with you—I can help you with ${offered || 'my skill'} in exchange for ${requested || 'yours'}.`;

  openModal(`
    <div class="modal-header">
      <div>
        <h2 style="font-size: 1.3rem">Propose a Skill Swap with ${escapeHtml(partner.name)}</h2>
        <p style="color: var(--ink-secondary); margin-top:4px">No money—just trade knowledge and time.</p>
      </div>
      <button type="button" class="modal-close" data-close-modal aria-label="Close modal">✕</button>
    </div>

    <form id="send-request-form" style="display:flex; flex-direction:column; gap:14px">
      <div id="request-form-error" class="form-error" style="display:none"></div>

      <div class="form-grid-2">
        <label class="field">
          <span class="field-label">Skill you will teach</span>
          <select class="select" name="offeredSkill" required>
            ${myTeachOptions || '<option value="Skill Coaching">Skill Coaching</option>'}
          </select>
        </label>

        <label class="field">
          <span class="field-label">Skill you want to learn</span>
          <select class="select" name="requestedSkill" required>
            ${theirTeachOptions}
          </select>
        </label>
      </div>

      <label class="field">
        <span class="field-label">Preferred availability slot</span>
        <select class="select" name="preferredSlot" required>
          ${slotOptions}
        </select>
      </label>

      <label class="field">
        <span class="field-label">Intro message</span>
        <textarea class="textarea" name="message" required placeholder="Share what you'd like to focus on and how you'd like to structure your first session...">${escapeHtml(buildDefaultMessage(defaultOffered, defaultRequested))}</textarea>
      </label>

      <div style="display:flex; justify-content:flex-end; gap:10px; padding-top:6px">
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" class="btn btn-primary">Send Exchange Request</button>
      </div>
    </form>
  `);

  const form = document.getElementById('send-request-form');
  const offeredSelect = form?.querySelector('select[name="offeredSkill"]');
  const requestedSelect = form?.querySelector('select[name="requestedSkill"]');
  const msgArea = form?.querySelector('textarea[name="message"]');
  let userEditedMessage = false;

  msgArea?.addEventListener('input', () => {
    userEditedMessage = true;
  });

  const syncIntroMessage = () => {
    if (!userEditedMessage && msgArea && offeredSelect && requestedSelect) {
      msgArea.value = buildDefaultMessage(offeredSelect.value, requestedSelect.value);
    }
  };
  offeredSelect?.addEventListener('change', syncIntroMessage);
  requestedSelect?.addEventListener('change', syncIntroMessage);

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const res = sendSwapRequest({
      toUserId: partner.id,
      offeredSkill: String(fd.get('offeredSkill')),
      requestedSkill: String(fd.get('requestedSkill')),
      preferredSlot: String(fd.get('preferredSlot')),
      message: String(fd.get('message'))
    });

    if (res.error) {
      const errBox = document.getElementById('request-form-error');
      if (errBox) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
      }
      return;
    }

    closeModal();
    showToast(`Exchange request sent to ${partner.name}!`, 'success');
    onSuccess?.();
  });
}
