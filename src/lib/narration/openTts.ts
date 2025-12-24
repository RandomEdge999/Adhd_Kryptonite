export type OpenTtsVoice = {
  id: string;
  name: string;
  language?: string;
  gender?: string;
};

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return trimmed;
  if (!/^https?:\/\//i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return trimmed;
}

function normalizeVoiceEntry(entry: unknown): OpenTtsVoice | null {
  if (!entry) return null;
  if (typeof entry === 'string') {
    return { id: entry, name: entry };
  }

  if (typeof entry === 'object') {
    const record = entry as Record<string, unknown>;
    const id = typeof record.id === 'string'
      ? record.id
      : typeof record.name === 'string'
        ? record.name
        : null;
    const name = typeof record.name === 'string' ? record.name : id;
    if (!id || !name) return null;
    const language = typeof record.language === 'string'
      ? record.language
      : typeof record.lang === 'string'
        ? record.lang
        : typeof record.locale === 'string'
          ? record.locale
          : undefined;
    const gender = typeof record.gender === 'string' ? record.gender : undefined;
    return { id, name, language, gender };
  }

  return null;
}

export function normalizeOpenTtsVoices(payload: unknown): OpenTtsVoice[] {
  const voices: OpenTtsVoice[] = [];

  const add = (entry: unknown) => {
    const voice = normalizeVoiceEntry(entry);
    if (voice) voices.push(voice);
  };

  if (Array.isArray(payload)) {
    payload.forEach(add);
  } else if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.voices)) {
      record.voices.forEach(add);
    } else {
      Object.entries(record).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(add);
          return;
        }
        if (typeof value === 'string') {
          add({ id: key, name: value });
          return;
        }
        if (typeof value === 'object' && value) {
          add({ ...(value as Record<string, unknown>), id: key });
        }
      });
    }
  }

  const deduped = new Map<string, OpenTtsVoice>();
  voices.forEach((voice) => {
    if (!deduped.has(voice.id)) deduped.set(voice.id, voice);
  });

  return Array.from(deduped.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchOpenTtsVoices(baseUrl: string, signal?: AbortSignal): Promise<OpenTtsVoice[]> {
  const normalized = normalizeBaseUrl(baseUrl);
  const url = new URL('/api/voices', normalized);
  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`OpenTTS error ${response.status}`);
  }
  const payload = await response.json();
  return normalizeOpenTtsVoices(payload);
}

export async function fetchOpenTtsAudio(
  baseUrl: string,
  voiceId: string,
  text: string,
  signal?: AbortSignal
): Promise<Blob> {
  const normalized = normalizeBaseUrl(baseUrl);
  const url = new URL('/api/tts', normalized);
  url.searchParams.set('voice', voiceId);
  url.searchParams.set('text', text);
  const response = await fetch(url.toString(), {
    method: 'GET',
    signal,
    headers: {
      'Accept': 'audio/wav,audio/mpeg,audio/*',
    },
  });
  if (!response.ok) {
    throw new Error(`OpenTTS error ${response.status}`);
  }
  return await response.blob();
}
