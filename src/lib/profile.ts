import type { AppItem } from '../types/app';
import { escapeXml } from './format';

export const WEB_CLIP_MIME = 'application/x-apple-aspen-config';

export interface WebClipProfile {
  filename: string;
  content: string;
  mime: string;
  bytes: number;
}

function safeIdentifier(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().toUpperCase();
  }

  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`.toUpperCase();
}

export function buildProfileFilename(appId: string): string {
  const base = safeIdentifier(appId) || 'web-app';
  return `${base}-webclip.mobileconfig`;
}

/**
 * Собирает неподписанный конфигурационный профиль iOS с единственным payload
 * com.apple.webClip.managed. Всё происходит на клиенте: никаких запросов к серверу.
 */
export function buildWebClipProfile(
  app: Pick<AppItem, 'id' | 'name' | 'originalUrl' | 'tagline'>,
  options: { iconPngBase64?: string } = {},
): WebClipProfile {
  const id = safeIdentifier(app.id) || 'app';
  const profileUuid = generateUuid();
  const payloadUuid = generateUuid();
  const displayName = `${app.name} — Web Clip`;
  const description = `Веб-клип на сайт ${app.name}, созданный каталогом «Слой» на устройстве пользователя. Это ярлык в полноэкранном режиме, а не полноценная PWA: у него нет офлайн-контроля service worker, push-уведомлений и установки через манифест.`;

  const iconBase64 = options.iconPngBase64?.replace(/[^A-Za-z0-9+/=]/g, '') ?? '';
  const iconBlock = iconBase64
    ? `\t\t\t<key>Icon</key>\n\t\t\t<data>${iconBase64.replace(/(.{64})/g, '$1\n\t\t\t').trimEnd()}</data>\n`
    : '';

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>PayloadContent</key>
	<array>
		<dict>
			<key>PayloadType</key>
			<string>com.apple.webClip.managed</string>
			<key>PayloadVersion</key>
			<integer>1</integer>
			<key>PayloadIdentifier</key>
			<string>app.sloy.catalog.webclip.${escapeXml(id)}</string>
			<key>PayloadUUID</key>
			<string>${payloadUuid}</string>
			<key>PayloadDisplayName</key>
			<string>${escapeXml(displayName)}</string>
			<key>PayloadDescription</key>
			<string>${escapeXml(`Веб-клип ${app.name} (создан в каталоге «Слой»)`)}</string>
			<key>PayloadOrganization</key>
			<string>Слой</string>
			<key>URL</key>
			<string>${escapeXml(app.originalUrl)}</string>
			<key>Label</key>
			<string>${escapeXml(app.name)}</string>
			<key>IsRemovable</key>
			<true/>
			<key>FullScreen</key>
			<true/>
			<key>IgnoreManifestScope</key>
			<false/>
${iconBlock}		</dict>
	</array>
	<key>PayloadType</key>
	<string>Configuration</string>
	<key>PayloadVersion</key>
	<integer>1</integer>
	<key>PayloadIdentifier</key>
	<string>app.sloy.catalog.profile.${escapeXml(id)}</string>
	<key>PayloadUUID</key>
	<string>${profileUuid}</string>
	<key>PayloadDisplayName</key>
	<string>${escapeXml(`${app.name} — Web Clip (Слой)`)}</string>
	<key>PayloadDescription</key>
	<string>${escapeXml(description)}</string>
	<key>PayloadOrganization</key>
	<string>Слой</string>
	<key>PayloadRemovalDisallowed</key>
	<false/>
</dict>
</plist>
`;

  return {
    filename: buildProfileFilename(app.id),
    content,
    mime: WEB_CLIP_MIME,
    bytes: new TextEncoder().encode(content).length,
  };
}

/**
 * Скачивает файл через Blob. Не пытается скрыть происхождение: имя файла
 * и содержимое явно указывают на Web Clip, созданный каталогом «Слой».
 */
export function downloadBlob(content: string, filename: string, mime: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;

  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
