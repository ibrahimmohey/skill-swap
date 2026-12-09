/**
 * Compatibility & Partner Recommendation Engine
 * Scores candidates based on skill complementarity and overlapping availability.
 */

function normalize(str) {
  return String(str || '').trim().toLowerCase();
}

function skillsMatch(a, b) {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

export function computeCompatibility(currentUser, candidate) {
  if (!currentUser || !candidate || currentUser.id === candidate.id) {
    return {
      score: 0,
      isMutual: false,
      theyTeachWhatIWant: [],
      iTeachWhatTheyWant: [],
      overlappingSlots: [],
      reasons: []
    };
  }

  const myTeachNames = (currentUser.teachSkills || []).map((s) => s.name);
  const myLearnNames = currentUser.learnSkills || [];
  const theirTeachNames = (candidate.teachSkills || []).map((s) => s.name);
  const theirLearnNames = candidate.learnSkills || [];

  const theyTeachWhatIWant = theirTeachNames.filter((tSkill) =>
    myLearnNames.some((myWant) => skillsMatch(tSkill, myWant))
  );

  const iTeachWhatTheyWant = myTeachNames.filter((myTeach) =>
    theirLearnNames.some((theirWant) => skillsMatch(myTeach, theirWant))
  );

  const myAvail = currentUser.availability || [];
  const theirAvail = candidate.availability || [];
  const overlappingSlots = theirAvail.filter((slot) => {
    if (myAvail.includes(slot)) return true;
    if (slot === 'Flexible / Async' && myAvail.length > 0) return true;
    if (myAvail.includes('Flexible / Async') && theirAvail.length > 0) return true;
    return false;
  });

  const isMutual = theyTeachWhatIWant.length > 0 && iTeachWhatTheyWant.length > 0;

  let score = 0;
  if (theyTeachWhatIWant.length > 0) {
    score += 36 + Math.min(12, (theyTeachWhatIWant.length - 1) * 6);
  }
  if (iTeachWhatTheyWant.length > 0) {
    score += 32 + Math.min(10, (iTeachWhatTheyWant.length - 1) * 5);
  }
  if (isMutual) {
    score += 12;
  }
  if (overlappingSlots.length > 0) {
    score += Math.min(16, overlappingSlots.length * 8);
  }

  score = Math.min(99, score);

  const reasons = [];
  if (theyTeachWhatIWant.length > 0) {
    reasons.push(`Teaches ${theyTeachWhatIWant.join(', ')} (on your learn list)`);
  }
  if (iTeachWhatTheyWant.length > 0) {
    reasons.push(`Wants to learn ${iTeachWhatTheyWant.join(', ')} from you`);
  }
  if (overlappingSlots.length > 0) {
    reasons.push(`Shared availability: ${overlappingSlots.slice(0, 2).join(', ')}`);
  }

  return {
    score,
    isMutual,
    theyTeachWhatIWant,
    iTeachWhatTheyWant,
    overlappingSlots,
    reasons
  };
}

export function getRecommendedPartners(currentUser, allUsers) {
  if (!currentUser) return [];

  return allUsers
    .filter((u) => u.id !== currentUser.id)
    .map((user) => ({
      user,
      match: computeCompatibility(currentUser, user)
    }))
    .filter(({ match }) => match.score > 0)
    .sort((a, b) => {
      if (a.match.isMutual !== b.match.isMutual) {
        return a.match.isMutual ? -1 : 1;
      }
      if (b.match.score !== a.match.score) {
        return b.match.score - a.match.score;
      }
      return b.match.overlappingSlots.length - a.match.overlappingSlots.length;
    });
}
