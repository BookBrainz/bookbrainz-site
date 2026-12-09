import {Nav, NavDropdown} from 'react-bootstrap';
import React, {useCallback} from 'react';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faGlobe} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';


function languageName(locale: string) {
	try {
		const languageTag = locale.replace(/_/g, '-');
		const name = new Intl.DisplayNames([languageTag], {type: 'language'}).of(languageTag) || locale;
		return name.charAt(0).toLocaleUpperCase(languageTag) + name.slice(1);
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

	const title = (
		<span>
			<FontAwesomeIcon aria-hidden="true" icon={faGlobe}/>
			{' '}
			<span className="sr-only">{`${translate('pages.entity.language')}: `}</span>
			<span lang={i18n.language.replace(/_/g, '-')}>{languageName(i18n.language)}</span>
		</span>
	);

	return (
		<Nav>
			<NavDropdown
				alignRight
				id="language-select"
				title={title}
				onSelect={changeLanguage}
			>
				{availableLocales.map(locale => (
					<NavDropdown.Item
						active={locale === i18n.language}
						eventKey={locale}
						key={locale}
						lang={locale.replace(/_/g, '-')}
					>
						{languageName(locale)}
					</NavDropdown.Item>
				))}
			</NavDropdown>
		</Nav>
	);
}
