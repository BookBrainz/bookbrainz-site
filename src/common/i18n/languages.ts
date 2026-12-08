// Display metadata only; deployments enable languages through i18n.activeLocales.
export const languages: {locale: string, flag?: string}[] = [
	{flag: '🇬🇧', locale: 'en'},
	{flag: '🇫🇷', locale: 'fr'}
];

// Prefer an exact active locale, then progressively less specific parent locales.
export function resolveActiveLocale(locale: string, locales: string[]): string | undefined {
	const parts = locale.replace(/_/g, '-').toLowerCase().split('-');
	while (parts.length) {
		const candidate = parts.join('-');
		const match = locales.find(active => active.replace(/_/g, '-').toLowerCase() === candidate);
		if (match) {
			return match;
		}
		parts.pop();
	}
	// eslint-disable-next-line no-undefined
	return undefined;
}
