import { SEED_USERS, SEED_REQUESTS, SEED_CONVERSATIONS } from './data.js';
import { computeCompatibility } from './matching.js';

const STORAGE_KEY = 'skillswap_state_v1';

const AVATAR_COLORS = [
  '#0F766E',
  '#E85D3F',
  '#4338CA',
  '#B45309',
  '#9D174D',
  '#1D4ED8',
  '#047857',
  '#6D28D9'
];

function createDefaultState() {
  return {
    users: structuredClone(SEED_USERS),
    currentUserId: null,
    requests: structuredClone(SEED_REQUESTS),
    conversations: structuredClone(SEED_CONVERSATIONS)
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.requests) || !Array.isArray(parsed.conversations)) {
      return createDefaultState();
    }
    return parsed;
  } catch {
    return createDefaultState();
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted environments
  }
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function getCurrentUser() {
  if (!state.currentUserId) return null;
  return state.users.find((u) => u.id === state.currentUserId) || null;
}

export function getUserById(userId) {
  return state.users.find((u) => u.id === userId) || null;
}

export function getUsers() {
  return state.users;
}

export function getIncomingRequests(userId) {
  return state.requests
    .filter((r) => r.toUserId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getPendingIncomingCount(userId) {
  if (!userId) return 0;
  return state.requests.filter((r) => r.toUserId === userId && r.status === 'pending').length;
}

export function getSentRequests(userId) {
  return state.requests
    .filter((r) => r.fromUserId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getConnectedConversations(userId) {
  if (!userId) return [];
  return state.conversations
    .filter((c) => c.participantIds.includes(userId))
    .sort((a, b) => {
      const aLast = a.messages[a.messages.length - 1]?.createdAt || 0;
      const bLast = b.messages[b.messages.length - 1]?.createdAt || 0;
      return bLast - aLast;
    });
}

export function getRequestStatusBetween(userA, userB) {
  if (!userA || !userB) return null;
  return state.requests.find(
    (r) =>
      ((r.fromUserId === userA && r.toUserId === userB) ||
        (r.fromUserId === userB && r.toUserId === userA)) &&
      r.status !== 'declined'
  ) || null;
}

export function registerUser({ name, email, password, location, bio, teachSkills, learnSkills, availability }) {
  const cleanEmail = email.trim().toLowerCase();
  if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { error: 'An account with that email already exists. Try logging in instead.' };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    password,
    location: location.trim() || 'Remote',
    avatarColor: AVATAR_COLORS[state.users.length % AVATAR_COLORS.length],
    bio: bio.trim(),
    teachSkills,
    learnSkills,
    availability,
    isDemo: false
  };

  state.users.push(newUser);
  state.currentUserId = newUser.id;

  // Create 2 welcoming incoming swap invitations from compatible seed members
  const rankedSeeds = state.users
    .filter((u) => u.id !== newUser.id && u.isDemo)
    .map((u) => ({ user: u, match: computeCompatibility(newUser, u) }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 2);

  rankedSeeds.forEach(({ user: partner, match }, index) => {
    const offered = match.theyTeachWhatIWant[0] || partner.teachSkills[0]?.name || 'Skill Coaching';
    const requested = match.iTeachWhatTheyWant[0] || newUser.teachSkills[0]?.name || 'Skill Exchange';
    const slot = match.overlappingSlots[0] || partner.availability[0] || 'Flexible / Async';

    state.requests.unshift({
      id: `req-welcome-${Date.now()}-${index}`,
      fromUserId: partner.id,
      toUserId: newUser.id,
      offeredSkill: offered,
      requestedSkill: requested,
      preferredSlot: slot,
      message: `Welcome to SkillSwap, ${newUser.name.split(' ')[0]}! I'd love to trade ${offered} sessions for help with ${requested} during ${slot}.`,
      status: 'pending',
      createdAt: Date.now() - (index + 1) * 1000 * 60 * 15
    });
  });

  persist();
  return { user: newUser };
}

export function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    return { error: 'No account found with that email.' };
  }
  if (user.password !== password) {
    return { error: 'Incorrect password. For demo accounts, password is "demo".' };
  }
  state.currentUserId = user.id;
  persist();
  return { user };
}

export function loginAsUserId(userId) {
  const user = getUserById(userId);
  if (!user) return { error: 'User not found.' };
  state.currentUserId = user.id;
  persist();
  return { user };
}

export function logoutUser() {
  state.currentUserId = null;
  persist();
}

export function updateCurrentUser(updates) {
  const current = getCurrentUser();
  if (!current) return { error: 'Not signed in.' };
  Object.assign(current, updates);
  persist();
  return { user: current };
}

export function sendSwapRequest({ toUserId, offeredSkill, requestedSkill, preferredSlot, message }) {
  const current = getCurrentUser();
  if (!current) return { error: 'Please sign in to send an exchange request.' };
  if (toUserId === current.id) return { error: 'You cannot send a request to yourself.' };

  const existing = state.requests.find(
    (r) =>
      ((r.fromUserId === current.id && r.toUserId === toUserId) ||
        (r.fromUserId === toUserId && r.toUserId === current.id)) &&
      (r.status === 'pending' || r.status === 'accepted')
  );

  if (existing) {
    return {
      error: existing.status === 'accepted'
        ? 'You are already connected with this partner!'
        : 'There is already a pending exchange request between you.'
    };
  }

  const req = {
    id: `req-${Date.now()}`,
    fromUserId: current.id,
    toUserId,
    offeredSkill,
    requestedSkill,
    preferredSlot,
    message: message.trim(),
    status: 'pending',
    createdAt: Date.now()
  };

  state.requests.unshift(req);
  persist();
  return { request: req };
}

export function respondToRequest(requestId, action) {
  const current = getCurrentUser();
  if (!current) return { error: 'Not signed in.' };

  const req = state.requests.find((r) => r.id === requestId);
  if (!req || req.toUserId !== current.id) {
    return { error: 'Invitation not found.' };
  }

  req.status = action === 'accept' ? 'accepted' : 'declined';

  let conversation = null;
  if (req.status === 'accepted') {
    conversation = state.conversations.find(
      (c) =>
        c.participantIds.includes(req.fromUserId) &&
        c.participantIds.includes(req.toUserId)
    );

    if (!conversation) {
      const sender = getUserById(req.fromUserId);
      conversation = {
        id: `conv-${Date.now()}`,
        participantIds: [req.fromUserId, req.toUserId],
        requestId: req.id,
        swapSummary: `${req.offeredSkill} ↔ ${req.requestedSkill}`,
        messages: [
          {
            id: `msg-${Date.now()}`,
            senderId: req.fromUserId,
            text: `Thanks for connecting, ${current.name.split(' ')[0]}! Excited to swap ${req.offeredSkill} for ${req.requestedSkill}. Does ${req.preferredSlot} still work for our first session?`,
            createdAt: Date.now()
          }
        ]
      };
      if (!sender) {
        conversation.messages = [];
      }
      state.conversations.unshift(conversation);
    }
  }

  persist();
  return { request: req, conversation };
}

export function cancelRequest(requestId) {
  const current = getCurrentUser();
  if (!current) return;
  state.requests = state.requests.filter(
    (r) => !(r.id === requestId && r.fromUserId === current.id && r.status === 'pending')
  );
  persist();
}

export function getConversationByPartner(partnerId) {
  const current = getCurrentUser();
  if (!current) return null;
  return state.conversations.find(
    (c) => c.participantIds.includes(current.id) && c.participantIds.includes(partnerId)
  ) || null;
}

export function sendChatMessage(conversationId, text) {
  const current = getCurrentUser();
  const cleanText = text.trim();
  if (!current || !cleanText) return null;

  const conv = state.conversations.find((c) => c.id === conversationId);
  if (!conv || !conv.participantIds.includes(current.id)) return null;

  const msg = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderId: current.id,
    text: cleanText,
    createdAt: Date.now()
  };

  conv.messages.push(msg);
  persist();

  // Simulated reply for demo partners so chat feels interactive right away
  const partnerId = conv.participantIds.find((id) => id !== current.id);
  const partner = getUserById(partnerId);
  if (partner?.isDemo) {
    setTimeout(() => {
      const targetConv = state.conversations.find((c) => c.id === conversationId);
      if (!targetConv) return;
      const lower = cleanText.toLowerCase();
      let reply = `Sounds great! Let's plan a 45-minute split session during ${partner.availability[0] || 'our open slot'} so we both get hands-on practice.`;
      if (lower.includes('time') || lower.includes('when') || lower.includes('work') || lower.includes('schedule') || lower.includes('thursday') || lower.includes('weekend')) {
        reply = `That timing works well for me! I'll bring a quick outline for ${partner.teachSkills[0]?.name || 'our session'}—feel free to share anything you'd like to focus on first.`;
      } else if (lower.includes('link') || lower.includes('call') || lower.includes('zoom') || lower.includes('meet')) {
        reply = `Perfect, video call works great. Let's do 20 minutes on my topic and 20 minutes on yours so it stays balanced.`;
      }
      targetConv.messages.push({
        id: `msg-${Date.now()}-reply`,
        senderId: partner.id,
        text: reply,
        createdAt: Date.now()
      });
      persist();
    }, 750);
  }

  return msg;
}

export function resetDemoData() {
  state = createDefaultState();
  persist();
}
