import React, {useCallback} from 'react';
import {Form} from 'react-bootstrap';
import {languages} from '../../common/i18n/languages';
import {useTranslation} from 'react-i18next';


function languageName(locale: string) {
	try {
		const languageTag = locale.replace(/_/g, '-');
		return new Intl.DisplayNames([languageTag], {type: 'language'}).of(languageTag);
	}
	catch {
		return locale;
	}
}

export default function LanguageSelect({availableLocales = ['en']}: {availableLocales?: string[]}) {
	const selectableLanguages = languages.filter(language => availableLocales.includes(language.locale));
	const {i18n, t: translate} = useTranslation();
	const changeLanguage = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
		const locale = event.target.value;
		if (locale === i18n.language || !selectableLanguages.some(language => language.locale === locale)) {
			return;
		}
		const secure = window.location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = `bb_lang=${encodeURIComponent(locale)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
		window.location.reload();
	}, [i18n.language, selectableLanguages]);

	return (
		<Form.Control
			aria-label={translate('pages.entity.language')}
			as="select"
			className="w-auto my-2 mx-lg-2"
			id="language-select"
			size="sm"
			value={i18n.language}
			onChange={changeLanguage}
		>
			{selectableLanguages.map(({flag, locale}) => (
				<option key={locale} lang={locale.replace(/_/g, '-')} value={locale}>
					{flag ? `${flag} ` : ''}{languageName(locale)}
				</option>
			))}
		</Form.Control>
	);
}
