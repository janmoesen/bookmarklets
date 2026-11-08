/**
 * Convert the given UNIX timestamp (seconds or milliseconds) to a human-readable date.
 *
 * @title When is timestamp?
 */
(function whenis() {
	'use strict';

	/* Try to get the parameter string from the bookmarklet/search query.
	 * Fall back to the current text selection, if any. If those options
	 * both fail, prompt the user. */
	let s = (function () { /*%s*/; }).toString()
		.replace(/^function\s*\(\s*\)\s*\{\s*\/\*/, '')
		.replace(/\*\/\s*\;?\s*\}\s*$/, '')
		.replace(/\u0025s/, '');

	/**
	 * Get the active text selection, diving into frames and
	 * text controls when necessary and possible.
	 */
	function getActiveSelection(document) {
		if (!document || typeof document.getSelection !== 'function') {
			return '';
		}

		if (!document.activeElement) {
			return document.getSelection() + '';
		}

		const activeElement = document.activeElement;

		/* Recurse for FRAMEs and IFRAMEs. */
		try {
			if (
				typeof activeElement.contentDocument === 'object'
				&& activeElement.contentDocument !== null
			) {
				return getActiveSelection(activeElement.contentDocument);
			}
		} catch (e) {
			return document.getSelection() + '';
		}

		/* Get the selection from inside a text control. */
		if (typeof activeElement.value === 'string') {
			if (activeElement.selectionStart !== activeElement.selectionEnd) {
				return activeElement.value.substring(activeElement.selectionStart, activeElement.selectionEnd);
			}

			return activeElement.value;
		}

		/* Get the normal selection. */
		return document.getSelection() + '';
	}

	if (s === '') {
		s = getActiveSelection(document) || prompt('Enter a UNIX timestamp:');
	} else {
		s = s.replace(/(^|\s|")~("|\s|$)/g, '$1' + getActiveSelection(document) + '$2');
	}

	let num = parseInt(s, 10);
	if (isNaN(num)) {
		alert(`Could not parse “${s}” as an integer`);
	} else {
		/* Try to auto-guess if the timestamp is in seconds or milliseconds. */
		const numMillisecondsPerYear = 365 * 24 * 60 * 60 * 1000;
		const isProbablyInSeconds = num < 3 * numMillisecondsPerYear;
		if (isProbablyInSeconds) {
			num *= 1000;
		}

		const instant = Temporal.Instant.fromEpochMilliseconds(num);
		alert(`${s} ${isProbablyInSeconds ? 'seconds' : 'milliseconds'} since the UNIX epoch is:\n${instant}`);
	}
})();
