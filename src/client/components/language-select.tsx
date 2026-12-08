import React, {useCallback} from 'react';
import {Dropdown} from 'react-bootstrap';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faGlobe} from '@fortawesome/free-solid-svg-icons';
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
	const {i18n, t: translate} = useTranslation();
	const changeLanguage = useCallback((locale: string | null) => {
		if (!locale || locale === i18n.language || !availableLocales.includes(locale)) {
			return;
		}
		const secure = window.location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = `bb_lang=${encodeURIComponent(locale)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
		window.location.reload();
	}, [i18n.language, availableLocales]);

	return (
		<Dropdown className="my-2 mx-lg-2" onSelect={changeLanguage}>
			<Dropdown.Toggle
				aria-label={`${translate('pages.entity.language')}: ${languageName(i18n.language)}`}
				id="language-select"
				size="sm"
				variant="outline-secondary"
			>
				<FontAwesomeIcon aria-hidden="true" className="mr-2" icon={faGlobe}/>
				<span lang={i18n.language.replace(/_/g, '-')}>{languageName(i18n.language)}</span>
			</Dropdown.Toggle>
			<Dropdown.Menu>
				{availableLocales.map(locale => (
					<Dropdown.Item
						active={locale === i18n.language}
						eventKey={locale}
						key={locale}
						lang={locale.replace(/_/g, '-')}
					>
						{languageName(locale)}
					</Dropdown.Item>
				))}
			</Dropdown.Menu>
		</Dropdown>
	);
}
