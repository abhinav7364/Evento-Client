export const MAX_BANNER_BYTES = 5 * 1024 * 1024;

export const EVENT_INPUT_CLASS =
  'w-full rounded-xl border border-[#101010]/20 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#101010] placeholder:text-[#101010]/45 focus:outline-none focus:border-[#27C77B] focus:ring-3 focus:ring-[#27C77B]/20 transition-colors';

export function toDateInputValue(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function validateEventBannerFile(file) {
  if (!file) return '';
  if (!file.type.startsWith('image/')) {
    return 'Only image files are allowed for the event banner.';
  }
  if (file.size > MAX_BANNER_BYTES) {
    return 'Banner image must be 5 MB or smaller.';
  }
  return '';
}

export function validateEventForm(formData) {
  if (!formData.title.trim()) return 'Event title is required.';
  if (!formData.venue.trim()) return 'Event venue is required.';
  if (!formData.date) return 'Event date is required.';

  if (formData.registrationOpenDate && formData.date) {
    if (formData.registrationOpenDate > formData.date) {
      return 'Registration open date must be on or before the event date.';
    }
  }

  if (formData.registrationCloseDate && formData.date) {
    if (formData.registrationCloseDate > formData.date) {
      return 'Registration close date must be on or before the event date.';
    }
  }

  if (formData.registrationOpenDate && formData.registrationCloseDate) {
    if (formData.registrationCloseDate < formData.registrationOpenDate) {
      return 'Registration close date must be on or after registration open date.';
    }
  }

  const isTeamSupported =
    formData.participationType === 'team' || formData.participationType === 'both';

  if (isTeamSupported) {
    const minSize = Number(formData.minTeamSize);
    const maxSize = Number(formData.maxTeamSize);
    if (!Number.isInteger(minSize) || minSize < 1) {
      return 'Minimum team size must be a whole number of at least 1.';
    }
    if (!Number.isInteger(maxSize) || maxSize < minSize) {
      return 'Maximum team size must be a whole number greater than or equal to minimum team size.';
    }
  }

  if (formData.maxParticipants !== '') {
    const maxP = Number(formData.maxParticipants);
    if (!Number.isInteger(maxP) || maxP < 1) {
      return 'Maximum participants must be a positive whole number.';
    }
  }

  if (isTeamSupported && formData.maxTeams !== '') {
    const maxT = Number(formData.maxTeams);
    if (!Number.isInteger(maxT) || maxT < 1) {
      return 'Maximum teams must be a positive whole number.';
    }
  }

  if (formData.isPaid) {
    const fee = Number(formData.fee);
    if (Number.isNaN(fee) || fee <= 0) {
      return 'Please enter a valid fee greater than 0 for a paid event.';
    }
  }

  return '';
}

export function buildEventFormData(formData, bannerFile, { includeFest = false } = {}) {
  const payload = new FormData();
  payload.append('title', formData.title.trim());
  payload.append('venue', formData.venue.trim());
  payload.append('date', formData.date);
  payload.append('time', formData.time.trim());
  payload.append('description', formData.description.trim());
  payload.append('category', formData.category.trim() || 'General');
  payload.append('participationType', formData.participationType);

  // Backend parses FormData isPaid with Boolean(body.isPaid); empty string evaluates to false
  payload.append('isPaid', formData.isPaid ? 'true' : '');
  payload.append('fee', formData.isPaid ? String(Number(formData.fee)) : '0');

  payload.append('registrationOpenDate', formData.registrationOpenDate || '');
  payload.append('registrationCloseDate', formData.registrationCloseDate || '');

  if (includeFest && formData.fest) {
    payload.append('fest', formData.fest);
  }

  const isTeamSupported =
    formData.participationType === 'team' || formData.participationType === 'both';

  if (isTeamSupported) {
    payload.append('minTeamSize', String(Number(formData.minTeamSize)));
    payload.append('maxTeamSize', String(Number(formData.maxTeamSize)));
  } else {
    payload.append('minTeamSize', '1');
    payload.append('maxTeamSize', '1');
  }

  payload.append(
    'maxParticipants',
    formData.maxParticipants !== '' ? String(Number(formData.maxParticipants)) : 'null'
  );

  payload.append(
    'maxTeams',
    isTeamSupported && formData.maxTeams !== '' ? String(Number(formData.maxTeams)) : 'null'
  );

  if (bannerFile) {
    payload.append('banner', bannerFile);
  }

  return payload;
}

export function buildEventJsonPayload(formData) {
  const isTeamSupported =
    formData.participationType === 'team' || formData.participationType === 'both';

  return {
    title: formData.title.trim(),
    venue: formData.venue.trim(),
    date: formData.date,
    time: formData.time.trim(),
    description: formData.description.trim(),
    category: formData.category.trim() || 'General',
    participationType: formData.participationType,
    isPaid: Boolean(formData.isPaid),
    fee: formData.isPaid ? Number(formData.fee) : 0,
    registrationOpenDate: formData.registrationOpenDate || null,
    registrationCloseDate: formData.registrationCloseDate || null,
    minTeamSize: isTeamSupported ? Number(formData.minTeamSize) : 1,
    maxTeamSize: isTeamSupported ? Number(formData.maxTeamSize) : 1,
    maxParticipants: formData.maxParticipants !== '' ? Number(formData.maxParticipants) : null,
    maxTeams:
      isTeamSupported && formData.maxTeams !== '' ? Number(formData.maxTeams) : null,
  };
}
