/*
 * Copyright (C) 2026  Ansh Goyal
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with this program; if not, write to the Free Software Foundation, Inc.,
 * 51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA.
 */

import {useEffect, useMemo} from 'react';
import {debounce} from 'lodash';
import {useSubmit} from 'react-router';


// Submits the given form once `delay` milliseconds have passed without another call, replacing the history entry; a pending submit is dropped on unmount
export function useDebouncedSubmit(delay: number) {
	const submit = useSubmit();
	const submitLater = useMemo(() => debounce((form: HTMLFormElement) => submit(form, {replace: true}), delay), [delay, submit]);
	useEffect(() => () => submitLater.cancel(), [submitLater]);
	return submitLater;
}
