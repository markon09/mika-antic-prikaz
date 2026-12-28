/* Ponašanje sajta. Bez JS-a ostaje sav sadržaj, linkovi i slanje forme preko servera. */
( () => {
	const $ = ( s, r = document ) => r.querySelector( s );
	const $$ = ( s, r = document ) => [ ...r.querySelectorAll( s ) ];
	const el = ( tag, props = {}, ...kids ) => {
		const n = Object.assign( document.createElement( tag ), props );
		n.append( ...kids );
		return n;
	};
	const calm = matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	/* Jezik: na engleskim stranama poruke iz skripte idu na engleskom */
	const EN = /^en\b/.test( document.documentElement.lang );
	/* Ćirilična verzija: poruke iz skripte se preslovljavaju kao i strana (Content/cyrillic.php) */
	const AZ = Object.fromEntries( 'abvgdđežzijklmnoprstćufhcčš'.split( '' ).map( ( c, i ) => [ c, 'абвгдђежзијклмнопрстћуфхцчш'[ i ] ] ) );
	const KEEP = /^(google|apple|outlook|pdf|stem)$/i;
	const big = ( from, to ) => ( from[ 0 ] === from[ 0 ].toLowerCase() ? to : to.toUpperCase() );
	const C = /Cyrl/.test( document.documentElement.lang ) ? ( text ) => String( text ).replace( /[a-zđžćčš]+/gi, ( w ) => ( KEEP.test( w ) ? w : w.replace( /nj|lj|dž/gi, ( d ) => big( d, { n: 'њ', l: 'љ', d: 'џ' }[ d[ 0 ].toLowerCase() ] ) ).replace( /[a-zđžćčš]/gi, ( c ) => big( c, AZ[ c.toLowerCase() ] || c ) ) ) ) : ( text ) => text;
	const D = {
		'Prethodni mesec': 'Previous month', 'Sledeći mesec': 'Next month', Danas: 'Today', 'Cela godina': 'Whole year', 'Prikaži': 'Show', 'Bez datuma': 'No date', 'Izaberite datum': 'Choose a date',
		', danas': ', today', ' i ': ' and ', ' Datum je podložan promeni.': ' This date may change.', ' · prošlo': ' · past', 'Danas je ': 'Today is ', 'Sledeće: ': 'Next: ', 'U toku: ': 'Now: ',
		danas: 'today', sutra: 'tomorrow', 'za ': 'in ', 'do ': 'until ', 'Prikaži u kalendaru: ': 'Show in calendar: ', dan: 'day', 'nastavni dan': 'teaching day',
		'Sakrijte održane provere': 'Hide past tests', 'Prikažite održane provere': 'Show past tests', 'U ovom rasporedu nema više predstojećih provera.': 'There are no more upcoming tests in this schedule.',
		'Raspored za drugo polugodište biće ovde čim bude potvrđen.': 'The schedule for the second term will be here as soon as it is confirmed.',
		'Danas: ': 'Today: ', Sutra: 'Tomorrow', 'Dodaj u moj kalendar': 'Add to my calendar', 'Google kalendar': 'Google Calendar', 'Poništi filter': 'Clear filter', 'Nema rezultata': 'No results', 'Upišite ime ili predmet': 'Type a name or subject', 'Apple kalendar': 'Apple Calendar',
		Prethodna: 'Previous', 'Sledeća': 'Next', Zatvorite: 'Close', 'Uvećana fotografija': 'Enlarged photo',
		'Pustite video': 'Play video', 'Pauzirajte video': 'Pause video',
		'Pogledajte podsetnik': 'See the checklist', Dalje: 'Next',
		' (posmatrajte ovih dana)': ' (watch for this over the next few days)', ' (vežbajte kroz igru)': ' (practise through play)',
		'Uglavnom da, u svim stavkama.': 'Mostly yes, in every item.', 'Odgovorite na sve stavke u ovoj oblasti.': 'Please answer every item in this area.',
		'Sačuvajte izbor': 'Save my choice',
		'Prikaži još {n}': 'Show {n} more', 'Prikaži manje': 'Show less', 'Prethodne kartice': 'Previous cards', 'Sledeće kartice': 'Next cards',
		'Upišite ime i prezime.': 'Please enter your full name.',
		'Upišite broj telefona ili ispravnu adresu e-pošte.': 'Please enter a phone number or a valid email address.',
		'Izaberite radni dan posle današnjeg.': 'Please choose a weekday after today.',
		'Izaberite razred.': 'Please choose a grade.', 'Izaberite vrstu posete.': 'Please choose the type of visit.',
		'Izaberite deo dana.': 'Please choose a time of day.', 'Upišite poruku.': 'Please write a message.',
		'Upišite ispravan broj telefona.': 'Please enter a valid phone number.', 'Upišite ispravnu adresu e-pošte.': 'Please enter a valid email address.',
		'Priložite radnu biografiju.': 'Please attach your CV.', 'Priložite PDF ili Word dokument.': 'Please attach a PDF or Word document.', 'Fajl može da ima najviše 5 MB.': 'The file can be up to 5 MB.', 'Pošaljite prijavu': 'Send application',
		'Potrebna je Vaša saglasnost da bismo Vam odgovorili.': 'We need your consent in order to reply to you.',
		'Zakažite posetu': 'Book a visit', 'Pošaljite poruku': 'Send message',
		'Slanje nije uspelo. Pokušajte ponovo.': 'Sending failed. Please try again.',
		'Slanje nije uspelo. Proverite vezu i pokušajte ponovo ili nas pozovite.': 'Sending failed. Please check your connection and try again, or give us a call.',
	};
	const T = ( s ) => ( EN && D[ s ] ) || C( s );

	/* Datumi kao „GGGG-MM-DD“, uvek po beogradskom vremenu */
	const MONTHS = EN ? [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' ] : [ 'januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar' ].map( C );
	const DAYS = EN ? [ 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday' ] : [ 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota', 'nedelja' ].map( C );
	const today = () => new Intl.DateTimeFormat( 'en-CA', { timeZone: 'Europe/Belgrade', year: 'numeric', month: '2-digit', day: '2-digit' } ).format( new Date() );
	const utc = ( iso ) => Date.UTC( +iso.slice( 0, 4 ), +iso.slice( 5, 7 ) - 1, +iso.slice( 8, 10 ) );
	const weekday = ( iso ) => ( new Date( utc( iso ) ).getUTCDay() + 6 ) % 7;
	const dayDiff = ( a, b ) => Math.round( ( utc( b ) - utc( a ) ) / 864e5 );
	const longDate = ( iso ) => DAYS[ weekday( iso ) ] + ', ' + +iso.slice( 8 ) + ( EN ? ' ' : '. ' ) + MONTHS[ +iso.slice( 5, 7 ) - 1 ];
	const addMonth = ( ym, n ) => new Date( Date.UTC( +ym.slice( 0, 4 ), +ym.slice( 5, 7 ) - 1 + n, 1 ) ).toISOString().slice( 0, 7 );
	const monthName = ( ym ) => MONTHS[ +ym.slice( 5, 7 ) - 1 ].replace( /^./, ( c ) => c.toUpperCase() ) + ' ' + ym.slice( 0, 4 ) + ( EN ? '' : '.' );
	const attrs = ( n, map ) => {
		Object.entries( map ).forEach( ( [ k, v ] ) => v !== null && v !== false && n.setAttribute( k, v ) );
		return n;
	};
	const count = ( n, one, few, many ) => EN ? n + ' ' + T( one ) + ( n === 1 ? '' : 's' ) : n + ' ' + C( n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && ( n % 100 < 12 || n % 100 > 14 ) ? few : many );
	/* Mreža jednog meseca; cell( iso ) vraća sadržaj polja */
	const monthTable = ( ym, cell ) => {
		const head = el( 'tr' );
		DAYS.forEach( ( d ) => head.append( attrs( el( 'th', { textContent: d[ 0 ].toUpperCase() } ), { scope: 'col', abbr: d } ) ) );
		const body = el( 'tbody' );
		const last = new Date( Date.UTC( +ym.slice( 0, 4 ), +ym.slice( 5, 7 ), 0 ) ).getUTCDate();
		const lead = weekday( ym + '-01' );
		for ( let i = 0; i < Math.ceil( ( lead + last ) / 7 ) * 7; i++ ) {
			if ( i % 7 === 0 ) body.append( el( 'tr' ) );
			const td = el( 'td' );
			const day = i - lead + 1;
			if ( day > 0 && day <= last ) td.append( cell( ym + '-' + String( day ).padStart( 2, '0' ) ) );
			body.lastElementChild.append( td );
		}
		return el( 'table', { className: 'ma-month' }, el( 'caption', { className: 'ma-sr', textContent: monthName( ym ) } ), el( 'thead', {}, head ), body );
	};
	const arrow = ( label, text, fn ) => attrs( el( 'button', { type: 'button', className: 'ma-iconbtn', textContent: text, onclick: fn } ), { 'aria-label': label } );

	/* Dodavanje u lični kalendar: Google i Outlook preko linka, Apple preko .ics fajla */
	const addBox = ( e, base ) => {
		const plus = ( iso ) => new Date( utc( iso ) + 864e5 ).toISOString().slice( 0, 10 );
		const note = ( ( e.p || '' ) + ( e.x ? T( ' Datum je podložan promeni.' ) : '' ) ).trim();
		const name = e.t + C( ' – Miroslav Mika Antić' );
		const link = ( text, href, out ) => {
			const a = el( 'a', { href, textContent: text } );
			return out ? attrs( a, { target: '_blank', rel: 'noopener' } ) : a;
		};
		const many = e.r.length > 1;
		const day = ( iso ) => many ? ' (' + ( EN ? +iso.slice( 8 ) + ' ' + MONTHS[ +iso.slice( 5, 7 ) - 1 ] : +iso.slice( 8 ) + '. ' + MONTHS[ +iso.slice( 5, 7 ) - 1 ] ) + ')' : '';
		// Kraj celodnevnog događaja je prvi dan posle njega.
		const google = ( [ a, b ] ) => link( T( 'Google kalendar' ) + day( a ), 'https://calendar.google.com/calendar/render?' + new URLSearchParams( { action: 'TEMPLATE', text: name, dates: ( a + '/' + plus( b ) ).replaceAll( '-', '' ), details: note } ), true );
		const outlook = ( [ a, b ] ) => link( 'Outlook' + day( a ), 'https://outlook.live.com/calendar/0/action/compose?' + new URLSearchParams( { rru: 'addevent', path: '/calendar/action/compose', subject: name, startdt: a, enddt: plus( b ), allday: 'true', body: note } ).toString().replaceAll( '+', '%20' ), true );
		const list = el( 'div', { className: 'ma-add__list', hidden: true }, ...e.r.map( google ), link( T( 'Apple kalendar' ), base + e.i + '.ics' ), ...e.r.map( outlook ) );
		const btn = attrs( el( 'button', { type: 'button', className: 'ma-chip', textContent: T( 'Dodaj u moj kalendar' ), onclick: () => {
			list.hidden = ! list.hidden;
			btn.setAttribute( 'aria-expanded', String( ! list.hidden ) );
		} } ), { 'aria-expanded': 'false', 'aria-label': T( 'Dodaj u moj kalendar' ) + ': ' + e.t } );
		return el( 'div', { className: 'ma-add' }, btn, list );
	};

	/* Školski kalendar po mesecima */
	$$( '[data-kal]' ).forEach( ( root ) => {
		const { events, days, kinds } = JSON.parse( root.dataset.kal );
		const yms = Object.keys( days );
		const wide = matchMedia( '(min-width: 700px)' );
		const now = today();
		const inYear = now.slice( 0, 7 ) in days;
		const on = ( iso ) => events.filter( ( e ) => e.r.some( ( [ a, b ] ) => iso >= a && iso <= b ) );
		const end = ( e ) => e.r[ e.r.length - 1 ][ 1 ];
		const year = $( '[data-kal-year]', root );
		let at = 0;
		let picked = '';

		const title = el( 'h3', { className: 'ma-kal__title' } );
		title.setAttribute( 'aria-live', 'polite' );
		const prev = arrow( T( 'Prethodni mesec' ), '←', () => go( at - 1 ) );
		const next = arrow( T( 'Sledeći mesec' ), '→', () => go( at + 1 ) );
		const back = el( 'button', { type: 'button', className: 'ma-chip', textContent: T( 'Danas' ), disabled: ! inYear, onclick: () => go( yms.indexOf( now.slice( 0, 7 ) ), now ) } );
		const mode = el( 'button', { type: 'button', className: 'ma-chip', textContent: T( 'Cela godina' ), onclick: () => {
			const all = year.hidden;
			year.hidden = ! all;
			app.hidden = strip.hidden = all;
			nav.classList.toggle( 'is-year', all );
			mode.setAttribute( 'aria-pressed', String( all ) );
		} } );
		mode.setAttribute( 'aria-pressed', 'false' );
		mode.style.setProperty( '--c', 'var(--yellow)' );
		const nav = el( 'div', { className: 'ma-kal__bar' }, el( 'div', { className: 'ma-kal__nav' }, prev, title, next ), el( 'div', { className: 'ma-kal__tools' }, back, mode ) );
		const app = el( 'div', { className: 'ma-kal__months' } );

		const pick = ( iso, scroll ) => {
			picked = iso;
			const hit = on( iso );
			$$( '[data-d]', app ).forEach( ( b ) => {
				b.classList.toggle( 'is-picked', b.dataset.d === iso );
				if ( b.tagName === 'BUTTON' ) b.setAttribute( 'aria-pressed', String( b.dataset.d === iso ) );
			} );
			$$( 'details', app ).forEach( ( d ) => ( d.open = d.dataset.ym === iso.slice( 0, 7 ) && hit.includes( events[ d.dataset.i ] ) ) );
			const first = $( 'details[open]', app );
			if ( first && scroll ) first.scrollIntoView( { block: 'nearest', behavior: calm ? 'auto' : 'smooth' } );
		};
		const month = ( ym ) => {
			const cell = ( iso ) => {
				const hit = on( iso );
				const flags = el( 'span', { className: 'ma-month__flags' }, ...hit.map( ( e ) => el( 'i', { className: 'k-' + e.k } ) ) );
				const n = el( hit.length ? 'button' : 'span', { className: 'ma-month__day' + ( weekday( iso ) > 4 ? ' is-weekend' : '' ) }, el( 'b', { textContent: +iso.slice( 8 ) } ), flags );
				n.dataset.d = iso;
				if ( iso === now ) attrs( n, { 'aria-current': 'date' } );
				if ( hit.length ) {
					const main = hit.find( ( e ) => e.k === 'praznik' ) || hit[ 0 ];
					n.classList.add( 'has', 'k-' + main.k );
					n.type = 'button';
					n.onclick = () => pick( iso, true );
					attrs( n, { 'aria-pressed': 'false', 'aria-label': longDate( iso ) + ( iso === now ? T( ', danas' ) : '' ) + ': ' + hit.map( ( e ) => e.t ).join( ', ' ) } );
				}
				return n;
			};
			const list = el( 'div', { className: 'ma-kal__list' } );
			events.forEach( ( e, i ) => {
				if ( ! e.r.some( ( [ a, b ] ) => a.slice( 0, 7 ) <= ym && b.slice( 0, 7 ) >= ym ) ) return;
				const past = end( e ) < now;
				const total = e.r.reduce( ( s, [ a, b ] ) => s + dayDiff( a, b ) + 1, 0 );
				const when = e.r.map( ( [ a, b ] ) => ( a === b ? longDate( a ) : longDate( a ) + ' – ' + longDate( b ) ) ).join( T( ' i ' ) );
				const text = el( 'p', { textContent: when.replace( /^./, ( c ) => c.toUpperCase() ) + ( total > 1 && e.r.length === 1 ? ' (' + count( total, 'dan', 'dana', 'dana' ) + ')' : '' ) + '. ' + ( e.p || '' ) + ( e.x ? T( ' Datum je podložan promeni.' ) : '' ) } );
				const d = el( 'details', { className: 'k-' + e.k + ( past ? ' is-past' : '' ) }, el( 'summary', {}, el( 'span', {}, el( 'b', { textContent: e.t } ), el( 'small', {}, el( 'time', { textContent: e.d } ), ' ' + kinds[ e.k ] + ( past ? T( ' · prošlo' ) : '' ) ) ) ), text );
				if ( e.u ) d.append( el( 'a', { className: 'ma-link', href: e.u, textContent: e.ut } ) );
				if ( ! past && e.i ) d.append( addBox( e, root.dataset.ics ) );
				d.dataset.i = i;
				d.dataset.ym = ym;
				list.append( d );
			} );
			const box = el( 'section', { className: 'ma-kal__month' }, el( 'header', {}, el( 'h4', { textContent: monthName( ym ) } ), el( 'small', { textContent: count( days[ ym ], 'nastavni dan', 'nastavna dana', 'nastavnih dana' ) } ) ), monthTable( ym, cell ), list );
			box.setAttribute( 'aria-label', monthName( ym ) );
			return box;
		};
		const go = ( n, iso ) => {
			const show = wide.matches ? 2 : 1;
			at = Math.max( 0, Math.min( n, yms.length - show ) );
			const list = yms.slice( at, at + show );
			app.replaceChildren( ...list.map( month ) );
			title.textContent = list.map( ( ym, i ) => ( i && ! EN ? monthName( ym ).toLowerCase() : monthName( ym ) ) ).join( T( ' i ' ) );
			prev.disabled = at === 0;
			next.disabled = at === yms.length - show;
			if ( iso ) pick( iso );
		};

		/* Prva sledeća stavka: odgovor na najčešće pitanje bez traženja */
		const soon = events.filter( ( e ) => end( e ) >= now ).sort( ( a, b ) => a.r[ 0 ][ 0 ].localeCompare( b.r[ 0 ][ 0 ] ) )[ 0 ];
		const strip = el( 'div', { className: 'ma-kal__next' } );
		if ( soon && inYear ) {
			const n = dayDiff( now, soon.r[ 0 ][ 0 ] );
			const d = soon.r[ 0 ][ 0 ] > now ? soon.r[ 0 ][ 0 ] : now;
			// Kad se nešto završava danas, roditelju treba i ono što sledi.
			const then = events.filter( ( e ) => e.r[ 0 ][ 0 ] > now ).sort( ( a, b ) => a.r[ 0 ][ 0 ].localeCompare( b.r[ 0 ][ 0 ] ) )[ 0 ];
			const wait = then && dayDiff( now, then.r[ 0 ][ 0 ] );
			const after = then ? ( wait === 1 ? T( 'Sutra' ) + ': ' + then.t : T( 'Sledeće: ' ) + then.t + ', ' + T( 'za ' ) + count( wait, 'dan', 'dana', 'dana' ) ) : '';
			strip.append( el( 'span', {}, el( 'small', { textContent: T( 'Danas je ' ) + longDate( now ) } ), el( 'b', { textContent: ( n > 0 ? T( 'Sledeće: ' ) : end( soon ) === now ? T( 'Danas: ' ) : T( 'U toku: ' ) ) + soon.t } ), el( 'span', { textContent: n <= 0 && end( soon ) === now ? after : n === 1 ? T( 'sutra' ) : n > 1 ? T( 'za ' ) + count( n, 'dan', 'dana', 'dana' ) + ', ' + longDate( d ) : T( 'do ' ) + longDate( end( soon ) ) } ) ), el( 'button', { type: 'button', className: 'ma-link ma-link--dark', textContent: T( 'Prikaži' ), onclick: () => go( yms.indexOf( d.slice( 0, 7 ) ), d ) } ) );
			strip.lastElementChild.setAttribute( 'aria-label', T( 'Prikaži u kalendaru: ' ) + soon.t );
		} else strip.hidden = true;

		root.prepend( strip, nav, app );
		year.hidden = true;
		const start = inYear ? yms.indexOf( now.slice( 0, 7 ) ) : now < yms[ 0 ] ? 0 : yms.length - 1;
		go( start );
		wide.addEventListener( 'change', () => go( at, picked ) );
	} );

	/* Datum posete: samo budući radni dani */
	const visitError = ( v ) => ( ! v || ( /^\d{4}-\d\d-\d\d$/.test( v ) && new Date( utc( v ) ).toISOString().slice( 0, 10 ) === v && v > today() && weekday( v ) < 5 ) ? '' : T( 'Izaberite radni dan posle današnjeg.' ) );
	$$( 'input[data-datum]' ).forEach( ( input ) => {
		const label = $( 'label', input.parentElement );
		const first = today().slice( 0, 7 );
		let ym = first;
		const btn = attrs( el( 'button', { type: 'button', className: 'ma-input ma-date__btn', id: input.id + '-b' } ), { 'aria-expanded': 'false', 'aria-describedby': input.getAttribute( 'aria-describedby' ) } );
		const clear = el( 'button', { type: 'button', className: 'ma-date__clear', textContent: T( 'Bez datuma' ), onclick: () => set( '' ) } );
		const title = attrs( el( 'b' ), { 'aria-live': 'polite' } );
		const prev = arrow( T( 'Prethodni mesec' ), '←', () => draw( addMonth( ym, -1 ) ) );
		const next = arrow( T( 'Sledeći mesec' ), '→', () => draw( addMonth( ym, 1 ) ) );
		const grid = el( 'div' );
		const panel = el( 'div', { className: 'ma-date__panel', hidden: true }, el( 'div', { className: 'ma-kal__nav' }, prev, title, next ), grid, clear );
		const show = ( open ) => {
			panel.hidden = ! open;
			btn.setAttribute( 'aria-expanded', String( open ) );
			if ( open ) draw( ( input.value || first ).slice( 0, 7 ) );
		};
		const text = () => {
			btn.textContent = input.value && ! visitError( input.value ) ? longDate( input.value ) + ' ' + input.value.slice( 0, 4 ) + ( EN ? '' : '.' ) : T( 'Izaberite datum' );
			btn.setAttribute( 'aria-label', label.firstChild.textContent + ': ' + btn.textContent );
			btn.classList.toggle( 'is-empty', ! input.value );
			clear.hidden = ! input.value;
		};
		const set = ( v ) => {
			input.value = v;
			text();
			show( false );
			btn.focus();
			input.dispatchEvent( new Event( 'input', { bubbles: true } ) );
		};
		const draw = ( to ) => {
			ym = to < first ? first : to;
			title.textContent = monthName( ym );
			prev.disabled = ym === first;
			grid.replaceChildren( monthTable( ym, ( iso ) => attrs( el( 'button', { type: 'button', className: 'ma-month__day', disabled: Boolean( visitError( iso ) ), onclick: () => set( iso ) }, el( 'b', { textContent: +iso.slice( 8 ) } ) ), { 'aria-label': longDate( iso ), 'aria-pressed': String( iso === input.value ), 'aria-current': iso === today() ? 'date' : null } ) ) );
		};
		btn.addEventListener( 'click', () => show( panel.hidden ) );
		panel.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'Escape' ) {
				show( false );
				btn.focus();
			}
		} );
		input.type = 'hidden';
		label.htmlFor = btn.id;
		input.after( btn, panel );
		text();
	} );

	/* Animacije pri ulasku u ekran */
	const io = new IntersectionObserver( ( list ) => list.forEach( ( e ) => {
		if ( e.isIntersecting ) {
			e.target.classList.add( e.target.dataset.in );
			io.unobserve( e.target );
		}
	} ), { threshold: 0.2 } );
	$$( '[data-in]' ).forEach( ( n ) => io.observe( n ) );

	/* Padajući meni */
	const toggles = $$( '.ma-nav__toggle' );
	const shut = ( except ) => toggles.forEach( ( t ) => t !== except && t.setAttribute( 'aria-expanded', 'false' ) );
	toggles.forEach( ( t ) => {
		const item = t.parentElement;
		t.addEventListener( 'click', () => {
			shut( t );
			t.setAttribute( 'aria-expanded', String( t.getAttribute( 'aria-expanded' ) !== 'true' ) );
		} );
		item.addEventListener( 'mouseleave', () => item.classList.remove( 'is-shut' ) );
		item.addEventListener( 'focusout', ( e ) => ! item.contains( e.relatedTarget ) && t.setAttribute( 'aria-expanded', 'false' ) );
		item.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'Escape' ) {
				t.setAttribute( 'aria-expanded', 'false' );
				item.classList.add( 'is-shut' );
				t.focus();
			}
		} );
	} );
	document.addEventListener( 'click', ( e ) => ! e.target.closest( '.ma-nav__item' ) && shut() );

	/* Dijalozi: fioka, biografija, uvećana slika */
	const open = ( d ) => d && ! d.open && d.showModal();
	document.addEventListener( 'click', ( e ) => {
		const t = e.target;
		if ( t.closest( '[data-drawer]' ) ) {
			e.preventDefault();
			open( $( '#ma-drawer' ) );
		}
		const sub = t.closest( '.ma-drawer__sub' );
		if ( sub ) {
			const on = sub.getAttribute( 'aria-expanded' ) !== 'true';
			sub.setAttribute( 'aria-expanded', String( on ) );
			document.getElementById( sub.getAttribute( 'aria-controls' ) ).hidden = ! on;
		}
		const link = t.closest( '[data-dialog]' );
		if ( link && ! e.ctrlKey && ! e.metaKey && ! e.shiftKey ) {
			const d = document.getElementById( link.dataset.dialog );
			if ( d ) {
				e.preventDefault();
				open( d );
			}
		}
		const box = t.closest( 'dialog' );
		if ( box && ( t.closest( '[data-close]' ) || t === box || t.closest( '.ma-drawer a' ) ) ) {
			box.close();
		}
	} );

	/* Zaglavlje ostaje vidljivo dok se tekst biografije pomera. */
	const bios = $$( 'dialog.ma-modal[id^="bio-"]' );
	bios.forEach( ( dialog, i ) => {
		const box = $( '.ma-modal__box', dialog );
		const close = $( '[data-close]', box );
		const bar = el( 'div', { className: 'ma-bio-bar' } );
		const body = el( 'div', { className: 'ma-bio-text', tabIndex: 0 } );
		const move = ( dir ) => {
			const target = bios[ ( i + dir + bios.length ) % bios.length ];
			dialog.close();
			open( target );
			$( dir < 0 ? '.ma-bio-prev' : '.ma-bio-next', target ).focus();
		};
		if ( bios.length > 1 ) {
			const arrow = ( dir, name, label ) => attrs( el( 'button', {
				type: 'button', className: 'ma-iconbtn ' + name, textContent: dir < 0 ? '←' : '→', onclick: () => move( dir ),
			} ), { 'aria-label': label } );
			bar.append( arrow( -1, 'ma-bio-prev', EN ? 'Previous biography' : C( 'Prethodna biografija' ) ),
				el( 'span', { textContent: ( i + 1 ) + ' / ' + bios.length } ),
				arrow( 1, 'ma-bio-next', EN ? 'Next biography' : C( 'Sledeća biografija' ) ) );
			dialog.addEventListener( 'keydown', ( e ) => {
				if ( e.altKey || e.ctrlKey || e.metaKey || ! [ 'ArrowLeft', 'ArrowRight' ].includes( e.key ) ) return;
				e.preventDefault();
				move( e.key === 'ArrowLeft' ? -1 : 1 );
			} );
		}
		close.autofocus = true;
		bar.append( close );
		body.append( ...box.childNodes );
		box.append( bar, body );
		dialog.addEventListener( 'close', () => { body.scrollTop = 0; } );
	} );

	/* Link sa #bio-… iz drugog mesta otvara isti prozor */
	const direct = location.hash.startsWith( '#bio-' ) && document.getElementById( location.hash.slice( 1 ) );
	if ( direct ) {
		history.replaceState( null, '', location.pathname + location.search );
		open( direct );
	}

	/* Uvećanje fotografija */
	$$( '[data-gallery]' ).forEach( ( g ) => {
		const items = $$( '[data-zoom]', g );
		if ( ! items.length ) return;
		let at = 0;
		const img = el( 'img' );
		const cap = el( 'span', { ariaLive: 'polite' } );
		const btn = ( label, text, fn ) => {
			const b = el( 'button', { type: 'button', className: 'ma-iconbtn', textContent: text, onclick: fn } );
			b.setAttribute( 'aria-label', label );
			return b;
		};
		const show = ( i ) => {
			at = ( i + items.length ) % items.length;
			img.src = items[ at ].href;
			img.alt = items[ at ].dataset.alt;
			cap.textContent = ( items[ at ].dataset.zoom ? items[ at ].dataset.zoom + ' · ' : '' ) + ( at + 1 ) + ' / ' + items.length;
		};
		const nav = el( 'div', { className: 'ma-lightbox__nav' } );
		if ( items.length > 1 ) nav.append( btn( T( 'Prethodna' ), '←', () => show( at - 1 ) ), btn( T( 'Sledeća' ), '→', () => show( at + 1 ) ) );
		const box = el( 'dialog', { className: 'ma-lightbox' }, el( 'div', { className: 'ma-lightbox__bar' }, cap, btn( T( 'Zatvorite' ), '×', () => box.close() ) ), el( 'div', { className: 'ma-lightbox__stage' }, img ), nav );
		box.setAttribute( 'aria-label', T( 'Uvećana fotografija' ) );
		box.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'ArrowLeft' ) show( at - 1 );
			if ( e.key === 'ArrowRight' ) show( at + 1 );
		} );
		document.body.append( box );
		items.forEach( ( a, i ) => a.addEventListener( 'click', ( e ) => {
			e.preventDefault();
			show( i );
			open( box );
		} ) );
	} );

	/* Hero video */
	const vid = $( '[data-hero-video]' );
	const vbtn = $( '[data-hero-toggle]' );
	if ( vid && vbtn ) {
		const label = () => vbtn.setAttribute( 'aria-label', vid.paused ? T( 'Pustite video' ) : T( 'Pauzirajte video' ) );
		vbtn.addEventListener( 'click', () => ( vid.paused ? vid.play() : vid.pause() ) );
		vid.addEventListener( 'play', label );
		vid.addEventListener( 'pause', label );
		if ( ! calm ) vid.play().catch( label );
	}

	/* Sekcije po razredu i jeziku */
	const plural = ( n ) => EN ? ( n === 1 ? 'club' : 'clubs' ) : C( n % 10 === 1 && n % 100 !== 11 ? 'sekcija' : n % 10 >= 2 && n % 10 <= 4 && ( n % 100 < 12 || n % 100 > 14 ) ? 'sekcije' : 'sekcija' );
	$$( '[data-clubs]' ).forEach( ( root ) => {
		const pick = { grade: '', lang: '' };
		const reset = el( 'button', { type: 'button', className: 'ma-club-reset', hidden: true,
			textContent: EN ? 'Clear filters' : C( 'Poništi filtere' ) } );
		$( '[data-count]', root ).before( reset );
		const run = () => {
			let n = 0;
			$$( '.ma-club', root ).forEach( ( c ) => {
				const ok = ( ! pick.grade || c.dataset.grades.split( ' ' ).includes( pick.grade ) ) && ( ! pick.lang || c.dataset.lang.split( '-' ).includes( pick.lang ) );
				c.hidden = ! ok;
				n += ok ? 1 : 0;
			} );
			$( '[data-count]', root ).textContent = n + ' ' + plural( n );
			$( '[data-empty]', root ).hidden = n > 0;
			reset.hidden = ! pick.grade && ! pick.lang;
		};
		reset.onclick = () => {
			pick.grade = pick.lang = '';
			$$( '[data-grade],button[data-lang]', root ).forEach( ( b ) => {
				b.setAttribute( 'aria-pressed', String( ( b.dataset.grade ?? b.dataset.lang ) === '' ) );
			} );
			run();
			$( '[data-grade]', root ).focus();
		};
		for ( const key of [ 'grade', 'lang' ] ) {
			const chips = $$( 'button[data-' + key + ']', root );
			chips.forEach( ( b ) => b.addEventListener( 'click', () => {
				pick[ key ] = b.dataset[ key ];
				chips.forEach( ( x ) => x.setAttribute( 'aria-pressed', String( x === b ) ) );
				run();
			} ) );
		}
	} );

	/* Kartica sekcije se okreće na klik i vraća na ponovni klik */
	$$( '.ma-club__btn' ).forEach( ( b ) => b.addEventListener( 'click', () => {
		const on = b.getAttribute( 'aria-expanded' ) !== 'true';
		b.setAttribute( 'aria-expanded', String( on ) );
		b.parentElement.classList.toggle( 'is-back', on );
	} ) );

	/* Izbor ciklusa ili razreda */
	$$( '[data-tabs]' ).forEach( ( root ) => {
		const tabs = $$( ':scope > [data-tab]', root );
		if ( tabs.length < 2 ) return;
		const row = el( 'div', { className: 'ma-row ma-tabs' } );
		row.setAttribute( 'role', 'group' );
		row.setAttribute( 'aria-label', root.dataset.tabs );
		const btns = tabs.map( ( t, i ) => {
			const b = el( 'button', { type: 'button', className: 'ma-chip', textContent: t.dataset.tab, onclick: () => pick( i ) } );
			if ( root.dataset.tabs === 'Razred' ) b.setAttribute( 'aria-label', t.dataset.tab + ' razred' );
			if ( root.dataset.tabs === 'Grade' ) b.setAttribute( 'aria-label', 'Grade ' + t.dataset.tab );
			return b;
		} );
		const pick = ( n ) => tabs.forEach( ( t, i ) => {
			t.hidden = i !== n;
			btns[ i ].setAttribute( 'aria-pressed', String( i === n ) );
		} );
		row.append( ...btns );
		root.prepend( row );
		pick( 0 );
		root.addEventListener( 'mika:tab', ( e ) => pick( e.detail ) );
	} );

	// Instagram video: zvanični prikaz objave se učitava u karticu tek na klik. Bez skripte link otvara objavu.
	$$( '[data-ig-video]' ).forEach( ( a ) => a.addEventListener( 'click', ( e ) => {
		if ( e.ctrlKey || e.metaKey || e.shiftKey ) return;
		e.preventDefault();
		const frame = el( 'iframe', { className: 'ma-ig__frame', src: a.origin + a.pathname.replace( /\/?$/, '/' ) + 'embed/', title: EN ? 'Instagram video' : C( 'Instagram video objava' ), allowFullscreen: true, allow: 'autoplay; encrypted-media; fullscreen' } );
		a.replaceWith( frame );
		frame.focus( { preventScroll: true } );
	} ) );
	window.addEventListener( 'message', ( e ) => {
		if ( e.origin !== 'https://www.instagram.com' ) return;
		const frame = $$( '.ma-ig__frame' ).find( ( f ) => f.contentWindow === e.source );
		let data;
		try { data = typeof e.data === 'string' ? JSON.parse( e.data ) : e.data; } catch { return; }
		const h = data?.type === 'MEASURE' && Number( data.details?.height );
		if ( frame && h > 200 && h < 2000 ) frame.style.height = Math.ceil( h ) + 'px';
	} );

	// Detalji dana ostaju čitljivi i bez skripte.
	$$( '.ma-day' ).forEach( ( day ) => {
		const rows = $$( 'li', day );
		const info = el( 'div', { className: 'ma-moment' } );
		info.setAttribute( 'aria-live', 'polite' );
		const group = day.closest( '.ma-duo' );
		if ( ! group || ! rows.length ) return;
		group.lastElementChild.append( info );
		const buttons = rows.map( ( li, i ) => {
			const title = $( 'b', li );
			const button = el( 'button', { type: 'button', textContent: title.textContent, onclick: () => pick( i ) } );
			title.replaceWith( button );
			return button;
		} );
		function pick( i ) {
			buttons.forEach( ( b, k ) => b.setAttribute( 'aria-pressed', String( i === k ) ) );
			const title = el( 'h3', { textContent: $( 'time', rows[ i ] ).textContent + ' · ' + buttons[ i ].textContent } );
			const note = el( 'p', { textContent: $( 'small', rows[ i ] ).textContent } );
			const next = el( 'button', { type: 'button', className: 'ma-link', textContent: i + 1 === rows.length ? ( EN ? 'Start again' : C( 'Početak dana' ) ) : ( EN ? 'Next activity' : C( 'Sledeća aktivnost' ) ), onclick: () => {
				pick( ( i + 1 ) % rows.length );
				$( 'button', info ).focus( { preventScroll: true } );
			} } );
			info.replaceChildren( title, note, next );
		}
		const sync = () => { info.hidden = day.closest( '[data-tab]' ).hidden; };
		new MutationObserver( sync ).observe( day.closest( '[data-tab]' ), { attributes: true, attributeFilter: [ 'hidden' ] } );
		sync();
		pick( 0 );
	} );

	/* Pismene provere: prvo one koje tek dolaze */
	$$( '.ma-table--provere' ).forEach( ( table ) => {
		const now = today();
		const past = $$( 'tbody tr', table ).filter( ( r ) => r.cells[ 0 ].textContent.split( '.' ).slice( 0, 3 ).reverse().join( '-' ) < now );
		if ( ! past.length ) return;
		const rest = table.tBodies[ 0 ].rows.length - past.length;
		const show = ( on ) => {
			past.forEach( ( r ) => ( r.hidden = ! on ) );
			table.tHead.hidden = ! on && ! rest;
			btn.setAttribute( 'aria-expanded', String( on ) );
			btn.textContent = on ? T( 'Sakrijte održane provere' ) : T( 'Prikažite održane provere' ) + ' (' + past.length + ')';
		};
		past.forEach( ( r ) => r.classList.add( 'is-past' ) );
		const btn = el( 'button', { type: 'button', className: 'ma-link ma-table__more', onclick: () => show( btn.getAttribute( 'aria-expanded' ) !== 'true' ) } );
		const first = /prvo polugodište|first (term|half)/i.test( table.caption?.textContent || '' );
		if ( ! rest ) table.after( el( 'p', { textContent: T( 'U ovom rasporedu nema više predstojećih provera.' ) + ( first ? ' ' + T( 'Raspored za drugo polugodište biće ovde čim bude potvrđen.' ) : '' ) } ), btn );
		else table.after( btn );
		show( false );
	} );

	/* Izbor razreda (1–4. ili 5–8.) za celu stranu Za roditelje */
	$$( '[data-razredi]' ).forEach( ( root ) => {
		const all = $( '.ma-razred__all', root );
		const storageKey = 'mika.parentCycle';
		let current = 0;
		const pick = ( cycle, syncMeetings = true ) => {
			current = cycle;
			try {
				if ( cycle ) sessionStorage.setItem( storageKey, String( cycle ) );
				else sessionStorage.removeItem( storageKey );
			} catch { /* Izbor radi i bez skladišta pregledača. */ }
			$$( '.ma-chip', root ).forEach( ( b ) => b.setAttribute( 'aria-pressed', String( +b.dataset.ciklus === cycle ) ) );
			all.hidden = ! cycle;
			$$( '.ma-doc--files' ).forEach( ( c ) => {
				const items = $$( '[data-cycle]', c );
				items.forEach( ( li ) => ( li.hidden = Boolean( cycle && +li.dataset.cycle && +li.dataset.cycle !== cycle ) ) );
				c.classList.toggle( 'is-one', items.filter( ( li ) => ! li.hidden ).length === 1 );
			} );
			$$( '[data-grades]' ).forEach( ( t ) => {
				const btns = $$( '.ma-tabs button', t );
				btns.forEach( ( b, i ) => ( b.hidden = Boolean( cycle ) && ( i < 4 ? 1 : 2 ) !== cycle ) );
				if ( btns.some( ( b ) => b.hidden && b.getAttribute( 'aria-pressed' ) === 'true' ) ) t.dispatchEvent( new CustomEvent( 'mika:tab', { detail: cycle === 1 ? 0 : 4 } ) );
			} );
			if ( cycle && syncMeetings ) $$( '[data-cycles]' ).forEach( ( t ) => t.dispatchEvent( new CustomEvent( 'mika:tab', { detail: cycle - 1 } ) ) );
			const span = cycle === 1 ? '1–4.' : '5–8.';
			$( '.ma-razred__msg', root ).textContent = cycle ? ( EN ? 'Showing documents for Grades ' + span.slice( 0, 3 ) + '.' : C( 'Prikazani su dokumenti za ' + span + ' razred.' ) ) : '';
		};
		root.addEventListener( 'click', ( e ) => {
			const b = e.target.closest( '[data-ciklus]' );
			if ( ! b ) return;
			pick( +b.dataset.ciklus );
			if ( b === all ) $( '.ma-chip', root ).focus();
		} );
		const meetings = $( '[data-cycles]' );
		if ( meetings ) {
			const buttons = $$( '.ma-tabs button', meetings );
			const follow = ( index ) => {
				if ( current && current !== index + 1 ) pick( index + 1, false );
			};
			buttons.forEach( ( button, i ) => button.addEventListener( 'click', () => follow( i ) ) );
			meetings.addEventListener( 'mika:tab', ( e ) => follow( e.detail ) );
		}
		const restore = () => {
			let saved;
			try { saved = sessionStorage.getItem( storageKey ); } catch { return; }
			pick( saved === '1' || saved === '2' ? +saved : 0 );
		};
		restore();
		addEventListener( 'pageshow', ( e ) => { if ( e.persisted ) restore(); } );
	} );

	/* Duže liste: prvih N stavki, ostatak na dugme. Bez JS-a vidi se sve. */
	const small = matchMedia( '(max-width:719px)' );
	$$( '[data-more]' ).forEach( ( root ) => {
		const items = root.matches( 'table' ) ? $$( ':scope > tbody > tr', root ) : [ ...root.children ];
		const limit = () => Number( ( small.matches && root.dataset.moreSm ) || root.dataset.more );
		if ( items.length <= limit() + 1 ) return;
		let open = false;
		const btn = el( 'button', { type: 'button', className: 'ma-more' } );
		const sync = () => {
			if ( 'filtered' in root.dataset ) return;
			const n = limit();
			const rest = items.length - n;
			items.forEach( ( it, i ) => ( it.hidden = ! open && i >= n ) );
			root.classList.toggle( 'is-clipped', ! open );
			btn.setAttribute( 'aria-expanded', String( open ) );
			btn.textContent = open ? T( 'Prikaži manje' ) : T( 'Prikaži još {n}' ).replace( '{n}', rest );
		};
		btn.onclick = () => {
			open = ! open;
			sync();
			if ( open ) items[ limit() ].querySelector( 'a,button,[tabindex]' )?.focus( { preventScroll: true } );
			else if ( root.getBoundingClientRect().top < 0 ) root.scrollIntoView( { behavior: calm ? 'auto' : 'smooth', block: 'start' } );
		};
		small.addEventListener( 'change', sync );
		root.addEventListener( 'mika:sync', sync );
		root.after( el( 'div', { className: 'ma-more-row' }, btn ) );
		sync();
	} );

	/* Padajuća lista u kojoj može i da se kuca. Izvor i vrednost ostaju u <select>. */
	const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ж: 'z', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'c', џ: 'dz', ш: 's' };
	const plain = ( s ) => s.toLowerCase().replace( /[а-џ]/g, ( c ) => CYR[ c ] || c ).replace( /đ/g, 'dj' ).normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' );
	// Nominativ za pretragu i izbor, bez menjanja zvaničnog opisa uloge.
	const subjects = new Map( [
		[ 'srpskog', 'Srpski jezik i književnost' ], [ 'engleskog', 'Engleski jezik' ],
		[ 'nemackog', 'Nemački jezik' ], [ 'ruskog', 'Ruski jezik' ],
		[ 'istorije', 'Istorija' ], [ 'fizike', 'Fizika' ], [ 'hemije', 'Hemija' ],
		[ 'matematike', 'Matematika' ], [ 'geografije', 'Geografija' ],
		[ 'biologije', 'Biologija' ], [ 'informatike', 'Informatika' ],
		[ 'fizickog', 'Fizičko vaspitanje' ], [ 'muzickog', 'Muzička kultura' ],
		[ 'likovnog', 'Likovna kultura' ], [ 'uciteljica', 'Razredna nastava' ],
	] );
	const subject = ( role ) => {
		const key = plain( role ).split( /\s+/ ).find( ( word ) => subjects.has( word ) );
		return key ? C( subjects.get( key ) ) : role;
	};
	const matches = ( text, query ) => {
		const words = plain( text + ' ' + subject( text ) );
		return plain( query ).split( /\s+/ ).every( ( w ) => words.includes( w ) );
	};
	const combo = ( sel ) => {
		sel.value = '';
		const id = sel.id + '-k';
		const list = attrs( el( 'ul', { className: 'ma-combo__list', id: id + '-l', hidden: true } ), { role: 'listbox', 'aria-label': sel.labels[ 0 ].textContent } );
		const input = attrs( el( 'input', { type: 'text', id, className: 'ma-input ma-combo__input', placeholder: T( 'Upišite ime ili predmet' ), autocomplete: 'off', spellcheck: false } ), { role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id } );
		const none = el( 'li', { className: 'ma-combo__none', textContent: T( 'Nema rezultata' ), hidden: true } );
		const clear = el( 'button', { type: 'button', className: 'ma-club-reset', textContent: T( 'Poništi filter' ), hidden: true, onclick: () => {
			choose( '' );
			input.focus();
			show( false );
		} } );
		const items = [ ...sel.options ].map( ( o, i ) => {
			const li = attrs( el( 'li', { id: id + '-' + i, textContent: o.textContent } ), { role: 'option', 'aria-selected': 'false' } );
			li.onclick = () => {
				choose( o.value );
				show( false );
			};
			return li;
		} );
		let at = -1;
		const open = () => ! list.hidden;
		const seen = () => items.filter( ( li ) => ! li.hidden );
		const mark = ( n ) => {
			at = n;
			items.forEach( ( li ) => li.classList.remove( 'is-on' ) );
			const li = seen()[ n ];
			if ( li ) {
				li.classList.add( 'is-on' );
				li.scrollIntoView( { block: 'nearest' } );
				input.setAttribute( 'aria-activedescendant', li.id );
			} else input.removeAttribute( 'aria-activedescendant' );
		};
		const show = ( on ) => {
			list.hidden = ! on;
			input.setAttribute( 'aria-expanded', String( on ) );
			if ( ! on ) mark( -1 );
		};
		const filter = ( q ) => {
			items.forEach( ( li, i ) => ( li.hidden = Boolean( q ) && ( i === 0 || ! matches( li.textContent, q ) ) ) );
			none.hidden = seen().length > 0;
		};
		const sync = () => {
			input.value = sel.value ? sel.selectedOptions[ 0 ].textContent : '';
			items.forEach( ( li, i ) => li.setAttribute( 'aria-selected', String( i === sel.selectedIndex ) ) );
			clear.hidden = ! sel.value;
			filter( '' );
		};
		const choose = ( value ) => {
			sel.value = value;
			sync();
			sel.dispatchEvent( new Event( 'change' ) );
		};
		input.addEventListener( 'click', () => {
			filter( sel.value ? '' : input.value.trim() );
			show( true );
			if ( sel.value ) input.select();
		} );
		input.addEventListener( 'input', () => {
			const q = input.value.trim();
			if ( sel.value ) {
				sel.value = '';
				sel.dispatchEvent( new Event( 'change' ) );
			}
			clear.hidden = ! q;
			filter( q );
			show( true );
			sel.dispatchEvent( new CustomEvent( 'mika:query', { detail: q } ) );
		} );
		input.addEventListener( 'keydown', ( e ) => {
			const n = seen().length;
			if ( e.key === 'ArrowDown' || e.key === 'ArrowUp' ) {
				e.preventDefault();
				if ( ! open() ) show( true );
				if ( n ) mark( e.key === 'ArrowDown' ? ( at + 1 ) % n : ( at < 1 ? n : at ) - 1 );
			} else if ( e.key === 'Enter' ) {
				e.preventDefault();
				const li = seen()[ at ] || ( input.value.trim() && n === 1 && seen()[ 0 ] );
				if ( li ) li.click();
				else show( false );
			} else if ( e.key === 'Escape' && open() ) {
				e.preventDefault();
				show( false );
			}
		} );
		// Dodir na stavku ne sme da skine fokus pre klika.
		list.addEventListener( 'mousedown', ( e ) => e.preventDefault() );
		input.addEventListener( 'blur', () => {
			const q = input.value.trim();
			if ( open() && q && ! sel.value && seen().length === 1 ) choose( sel.options[ items.indexOf( seen()[ 0 ] ) ].value );
			else if ( ! ( 'tim' in sel.dataset ) || ! q ) sync();
			show( false );
		} );
		sel.addEventListener( 'mika:sync', sync );
		sel.labels[ 0 ].htmlFor = id;
		list.append( ...items, none );
		sel.hidden = true;
		sel.after( el( 'div', { className: 'ma-combo' }, input, list ), clear );
	};
	$$( '[data-nastavnik],[data-tim]' ).forEach( combo );

	/* Naš tim: kartice prate izbor ili upisani tekst */
	$$( '[data-tim]' ).forEach( ( sel ) => {
		const cards = $$( '.ma-team .ma-teacher' );
		const status = attrs( el( 'p', { className: 't-meta' } ), { role: 'status' } );
		sel.parentElement.append( status );
		const run = ( ok ) => {
			cards.forEach( ( c ) => ( c.hidden = ! ok( c ) ) );
			const n = cards.filter( ( c ) => ! c.hidden ).length;
			status.textContent = n === cards.length ? '' : n ? ( EN ? n + ( n === 1 ? ' person' : ' people' ) : count( n, 'osoba', 'osobe', 'osoba' ) ) : T( 'Nema rezultata' );
		};
		const text = ( c ) => $( 'h3', c ).textContent + ' ' + $( '.ma-teacher__role', c ).textContent;
		sel.addEventListener( 'change', () => run( ( c ) => ! sel.value || $( 'h3', c ).textContent === sel.selectedOptions[ 0 ].textContent.split( ' – ' )[ 0 ] ) );
		sel.addEventListener( 'mika:query', ( e ) => run( ( c ) => matches( text( c ), e.detail ) ) );
	} );

	/* Termini saradnje: jedan nastavnik, u svim ciklusima u kojima predaje */
	$$( '[data-nastavnik]' ).forEach( ( sel ) => {
		const root = $( '[data-cycles]' );
		const tabs = $$( ':scope > [data-tab]', root );
		const btns = $$( '.ma-tabs button', root );
		const rows = ( tab ) => $$( 'tbody tr', tab );
		const has = ( tab ) => rows( tab ).some( ( r ) => r.cells[ 0 ].textContent === sel.value );
		const run = () => {
			const on = Boolean( sel.value );
			tabs.forEach( ( tab, i ) => {
				const table = $( 'table', tab );
				btns[ i ].disabled = on && ! has( tab );
				table.toggleAttribute( 'data-filtered', on );
				if ( on ) rows( tab ).forEach( ( r ) => ( r.hidden = r.cells[ 0 ].textContent !== sel.value ) );
				else {
					rows( tab ).forEach( ( r ) => ( r.hidden = false ) );
					table.dispatchEvent( new CustomEvent( 'mika:sync' ) );
				}
				const more = $( '.ma-more-row', tab );
				if ( more ) more.hidden = on;
			} );
		};
		sel.addEventListener( 'change', () => {
			run();
			if ( sel.value && ! tabs.some( ( t ) => ! t.hidden && has( t ) ) ) root.dispatchEvent( new CustomEvent( 'mika:tab', { detail: tabs.findIndex( has ) } ) );
		} );
		root.addEventListener( 'mika:tab', ( e ) => {
			if ( ! sel.value || has( tabs[ e.detail ] ) ) return;
			sel.value = '';
			sel.dispatchEvent( new CustomEvent( 'mika:sync' ) );
			run();
		} );
	} );

	/* Kartice u vodoravnom nizu sa strelicama. Bez JS-a ostaje mreža. */
	$$( '[data-slider]' ).forEach( ( track ) => {
		const cards = [ ...track.children ];
		if ( cards.length < 2 ) return;
		track.classList.add( 'ma-slider' );
		track.tabIndex = 0;
		track.setAttribute( 'role', 'region' );
		track.setAttribute( 'aria-label', track.dataset.slider );
		const arrow = ( dir ) => el( 'button', {
			type: 'button', className: 'ma-slider__btn', innerHTML: dir < 0 ? '&larr;' : '&rarr;',
			onclick: () => track.scrollBy( { left: dir * track.clientWidth * 0.9, behavior: calm ? 'auto' : 'smooth' } ),
		} );
		const prev = arrow( -1 ), next = arrow( 1 );
		prev.setAttribute( 'aria-label', T( 'Prethodne kartice' ) );
		next.setAttribute( 'aria-label', T( 'Sledeće kartice' ) );
		const count = el( 'span', { className: 'ma-slider__count' } );
		count.setAttribute( 'aria-live', 'polite' );
		const bar = el( 'div', { className: 'ma-slider__bar' }, count, prev, next );
		const sync = () => {
			const max = track.scrollWidth - track.clientWidth - 2;
			prev.disabled = track.scrollLeft <= 2;
			next.disabled = track.scrollLeft >= max;
			bar.hidden = max <= 0;
			const box = track.getBoundingClientRect();
			const seen = cards.filter( ( c ) => {
				const r = c.getBoundingClientRect();
				return r.left >= box.left - 4 && r.right <= box.right + 4;
			} ).map( ( c ) => cards.indexOf( c ) + 1 );
			count.textContent = seen.length ? ( seen.length > 1 ? seen[ 0 ] + '–' + seen.at( -1 ) : seen[ 0 ] ) + ' / ' + cards.length : '';
		};
		let raf = 0;
		track.addEventListener( 'scroll', () => {
			cancelAnimationFrame( raf );
			raf = requestAnimationFrame( sync );
		}, { passive: true } );
		addEventListener( 'resize', sync );
		track.before( bar );
		sync();
	} );

	/* Podsetnik o spremnosti: odgovori ostaju na ekranu */
	$$( '[data-quiz]' ).forEach( ( root ) => {
		const q = ( n ) => $( '[data-' + n + ']', root );
		const steps = $$( '[data-step]', root );
		let at = -1;
		const show = ( n, focus = true ) => {
			at = n;
			q( 'intro' ).hidden = n !== -1;
			steps.forEach( ( s, i ) => ( s.hidden = i !== n ) );
			q( 'nav' ).hidden = n < 0 || n >= steps.length;
			q( 'result' ).hidden = n < steps.length;
			q( 'error' ).textContent = '';
			q( 'next' ).textContent = n === steps.length - 1 ? T( 'Pogledajte podsetnik' ) : T( 'Dalje' );
			if ( focus ) ( n < 0 ? q( 'start' ) : n < steps.length ? $( '.ma-quiz__area', steps[ n ] ) : q( 'result' ) ).focus();
		};
		const result = () => {
			const box = q( 'areas' );
			box.replaceChildren();
			steps.forEach( ( s ) => {
				const todo = $$( 'fieldset', s ).filter( ( f ) => $( 'input:checked', f ).value !== 'da' );
				const a = el( 'div', { className: 'ma-result__area' }, el( 'h4', { textContent: s.dataset.area } ) );
				a.style.setProperty( '--c', s.dataset.c );
				a.append( todo.length ? el( 'ul', {}, ...todo.map( ( f ) => el( 'li', { textContent: $( 'legend', f ).textContent + ( $( 'input:checked', f ).value === 'neznam' ? T( ' (posmatrajte ovih dana)' ) : T( ' (vežbajte kroz igru)' ) ) } ) ) ) : el( 'span', { textContent: T( 'Uglavnom da, u svim stavkama.' ) } ) );
				box.append( a );
			} );
		};
		q( 'start' ).addEventListener( 'click', () => show( 0 ) );
		q( 'back' ).addEventListener( 'click', () => show( at - 1 ) );
		q( 'next' ).addEventListener( 'click', () => {
			if ( $$( 'fieldset', steps[ at ] ).some( ( f ) => ! $( 'input:checked', f ) ) ) {
				q( 'error' ).textContent = T( 'Odgovorite na sve stavke u ovoj oblasti.' );
				return;
			}
			if ( at === steps.length - 1 ) result();
			show( at + 1 );
		} );
		q( 'reset' ).addEventListener( 'click', () => {
			$$( 'input', root ).forEach( ( i ) => ( i.checked = false ) );
			show( -1 );
		} );
		show( -1, false );
	} );

	/* Analitika: samo posle pristanka */
	const cookie = $( '#ma-cookie' );
	const choice = () => ( document.cookie.match( /(?:^|; )mika_consent=(\w+)/ ) || [] )[ 1 ];
	const analytics = () => {
		const id = cookie && cookie.dataset.ga;
		if ( ! id || window.gtag ) return;
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () {
			window.dataLayer.push( arguments );
		};
		window.gtag( 'js', new Date() );
		window.gtag( 'config', id );
		document.head.append( el( 'script', { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + id } ) );
	};
	const track = ( name, data = {} ) => window.gtag && choice() === 'yes' && window.gtag( 'event', name, data );
	document.addEventListener( 'click', ( e ) => {
		const t = e.target.closest( '[data-track]' );
		if ( t ) track( t.dataset.track, { place: t.dataset.place || '', document_type: t.dataset.doc || '' } );
	} );
	if ( cookie ) {
		const prefs = $( '[data-prefs]', cookie );
		const box = $( '[data-analytics]', cookie );
		const save = ( v ) => {
			const had = choice();
			document.cookie = 'mika_consent=' + v + '; path=/; max-age=15552000; samesite=lax' + ( location.protocol === 'https:' ? '; secure' : '' );
			cookie.hidden = true;
			if ( v === 'yes' ) analytics();
			else if ( had === 'yes' ) {
				document.cookie.split( '; ' ).map( ( c ) => c.split( '=' )[ 0 ] ).filter( ( n ) => n.startsWith( '_ga' ) ).forEach( ( n ) => ( document.cookie = n + '=; path=/; max-age=0; domain=' + location.hostname ) );
				location.reload();
			}
		};
		cookie.addEventListener( 'click', ( e ) => {
			const b = e.target.closest( '[data-c]' );
			if ( ! b ) return;
			if ( b.dataset.c === 'prefs' ) {
				prefs.hidden = ! prefs.hidden;
				b.setAttribute( 'aria-expanded', String( ! prefs.hidden ) );
			} else save( b.dataset.c === 'save' ? ( box.checked ? 'yes' : 'no' ) : b.dataset.c );
		} );
		$$( '[data-cookie-open]' ).forEach( ( a ) => a.addEventListener( 'click', ( e ) => {
			e.preventDefault();
			box.checked = choice() === 'yes';
			cookie.hidden = false;
			$( 'button', cookie ).focus();
		} ) );
		cookie.hidden = Boolean( choice() );
		if ( choice() === 'yes' ) analytics();
	}

	/* Forme */
	const rules = {
		ime: ( v ) => ( v.trim().length < 3 ? T( 'Upišite ime i prezime.' ) : '' ),
		kontakt: ( v ) => {
			const digits = v.replace( /\D/g, '' ).length;
			return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test( v.trim() ) || ( /^[+\d\s()/.-]+$/.test( v ) && digits >= 8 && digits <= 15 ) ? '' : T( 'Upišite broj telefona ili ispravnu adresu e-pošte.' );
		},
		datum: visitError,
		interes: ( v ) => ( v ? '' : T( 'Izaberite razred.' ) ),
		vrsta: ( v ) => ( v ? '' : T( 'Izaberite vrstu posete.' ) ),
		deo_dana: ( v, b ) => ( v || b !== 'poseta' ? '' : T( 'Izaberite deo dana.' ) ),
		poruka: ( v, b ) => ( b === 'opste' && v.trim().length < 3 ? T( 'Upišite poruku.' ) : '' ),
		telefon: ( v ) => ( /^[+\d\s()/.-]+$/.test( v.trim() ) && /^\d{8,15}$/.test( v.replace( /\D/g, '' ) ) ? '' : T( 'Upišite ispravan broj telefona.' ) ),
		eposta: ( v ) => ( /^\S+@\S+\.\S+$/.test( v.trim() ) ? '' : T( 'Upišite ispravnu adresu e-pošte.' ) ),
		cv: ( v, b, f ) => ( ! f?.size ? T( 'Priložite radnu biografiju.' ) : ! /\.(pdf|docx?)$/i.test( f.name ) ? T( 'Priložite PDF ili Word dokument.' ) : f.size > 5 * 1024 * 1024 ? T( 'Fajl može da ima najviše 5 MB.' ) : '' ),
		saglasnost: ( v ) => ( v ? '' : T( 'Potrebna je Vaša saglasnost da bismo Vam odgovorili.' ) ),
	};
	$$( 'form[data-lead]' ).forEach( ( form ) => {
		const branch = $( '[data-branch]', form );
		const hidden = $( 'input[name=zahtev]', form );
		const want = $( '[data-want]', form );
		const submit = $( '[type=submit]', form );
		const status = $( '[data-status]', form );
		const steps = $$( '[data-wstep]', form );
		const review = el( 'dl', { className: 'ma-review' } );
		if ( steps.length ) {
			const title = EN ? 'Review' : C( 'Pregled' );
			const badge = attrs( el( 'span', { className: 'ma-badge', textContent: '4. ' + title } ), { 'data-badge': '' } );
			$( '.ma-wsteps', form ).append( el( 'li', {}, badge ) );
			const last = el( 'div', {}, el( 'h4', { className: 'ma-h4', tabIndex: -1,
				textContent: EN ? 'Review your visit request' : C( 'Proverite zahtev za posetu' ) } ), review,
				el( 'p', { className: 't-meta', textContent: EN ? 'The school will confirm the exact time.' : C( 'Tačan termin potvrđuje škola.' ) } ) );
			steps.at( -1 ).after( last );
			steps.push( last );
		}
		const showReview = () => {
			const data = new FormData( form );
			const choice = ( name ) => $( 'input[name="' + name + '"]:checked + span', form )?.firstChild.textContent;
			const date = data.get( 'datum' );
			const rows = [
				[ EN ? 'Visit type' : C( 'Vrsta posete' ), choice( 'vrsta' ) ],
				[ EN ? 'Preferred date' : C( 'Željeni datum' ), date ? $( '.ma-date__btn', form ).textContent : ( EN ? 'By arrangement' : C( 'Po dogovoru' ) ) ],
				[ EN ? 'Time of day' : C( 'Deo dana' ), choice( 'deo_dana' ) ],
				[ EN ? 'Full name' : C( 'Ime i prezime' ), data.get( 'ime' ) ],
				[ EN ? 'Phone or email' : C( 'Telefon ili e-pošta' ), data.get( 'kontakt' ) ],
				[ EN ? 'Grade' : C( 'Razred' ), choice( 'interes' ) ],
			];
			review.replaceChildren();
			rows.forEach( ( [ label, value ] ) => review.append( el( 'dt', { textContent: label } ), el( 'dd', { textContent: value } ) ) );
		};
		let step = 0;
		let started = false;
		const errorOf = ( key ) => $( '[data-err="' + key + '"]', form );
		const setError = ( key, text ) => {
			const box = errorOf( key );
			if ( ! box ) return;
			box.hidden = ! text;
			box.lastElementChild.textContent = text;
			$$( '[name="' + key + '"]', form ).forEach( ( f ) => ( text ? f.setAttribute( 'aria-invalid', 'true' ) : f.removeAttribute( 'aria-invalid' ) ) );
		};
		const check = ( scope ) => {
			const data = new FormData( form );
			const bad = Object.keys( rules ).filter( ( key ) => {
				const f = $( '[name="' + key + '"]', scope );
				if ( ! f || f.matches( ':disabled' ) ) return false;
				const text = rules[ key ]( String( data.get( key ) || '' ), hidden.value, data.get( key ) );
				setError( key, text );
				return text;
			} );
			return bad;
		};
		const focusFirst = () => {
			const f = $( '[aria-invalid=true]:not(:disabled)', form );
			if ( f ) ( f.type === 'hidden' ? f.nextElementSibling : f ).focus();
		};
		const sync = () => {
			if ( branch ) hidden.value = branch.value;
			const b = hidden.value;
			$$( '[data-for]', form ).forEach( ( f ) => {
				const on = f.dataset.for.split( ' ' ).includes( b ) && ! ( 'part' in f.dataset && b === 'upis' && want && ! want.checked );
				f.hidden = ! on;
				f.disabled = ! on;
			} );
			const opt = $( 'label[for=f-poruka] .ma-field__opt', form );
			if ( opt ) opt.hidden = b === 'opste';
			$( '[data-label]', form ).textContent = T( { poseta: 'Zakažite posetu', posao: 'Pošaljite prijavu' }[ b ] || 'Pošaljite poruku' );
		};
		const go = ( n, focus = true ) => {
			step = n;
			if ( n === steps.length - 1 ) showReview();
			else review.replaceChildren();
			steps.forEach( ( s, i ) => ( s.hidden = i !== n ) );
			$$( '[data-badge]', form ).forEach( ( b, i ) => {
				b.classList.toggle( 'is-on', i === n );
				i === n ? b.setAttribute( 'aria-current', 'step' ) : b.removeAttribute( 'aria-current' );
			} );
			$( '[data-wback]', form ).hidden = n === 0;
			$( '[data-wnext]', form ).hidden = n === steps.length - 1;
			submit.hidden = n !== steps.length - 1;
			if ( focus ) $( '.ma-h4', steps[ n ] ).focus();
		};
		const say = ( text ) => {
			const box = el( 'div', { className: 'ma-alert ma-alert--error', textContent: text } );
			status.replaceChildren( ...( text ? [ box ] : [] ) );
		};
		if ( steps.length ) {
			$( '[data-wback]', form ).addEventListener( 'click', () => go( step - 1 ) );
			$( '[data-wnext]', form ).addEventListener( 'click', () => ( check( steps[ step ] ).length ? focusFirst() : go( step + 1 ) ) );
			go( 0, false );
		}
		if ( branch ) {
			branch.addEventListener( 'change', sync );
			const fromHash = () => {
				const h = location.hash.slice( 1 );
				if ( [ ...branch.options ].some( ( o ) => o.value === h ) ) {
					branch.value = h;
					sync();
				}
			};
			addEventListener( 'hashchange', fromHash );
			fromHash();
		}
		if ( want ) want.addEventListener( 'change', sync );
		sync();
		$$( '.ma-file input', form ).forEach( ( f ) => {
			const name = $( '[data-file]', f.parentElement );
			const none = name.textContent;
			f.addEventListener( 'change', () => ( name.textContent = f.files[ 0 ]?.name || none ) );
		} );
		form.addEventListener( 'input', ( e ) => {
			if ( ! started ) {
				started = true;
				track( 'form_start', { form_branch: hidden.value } );
			}
			if ( e.target.name && errorOf( e.target.name ) ) setError( e.target.name, '' );
		} );
		form.addEventListener( 'submit', async ( e ) => {
			e.preventDefault();
			if ( form.hasAttribute( 'data-preview' ) ) return;
			say( '' );
			if ( steps.length && step < steps.length - 1 ) {
				$( '[data-wnext]', form ).click();
				return;
			}
			if ( check( form ).length ) {
				const at = steps.findIndex( ( s ) => $( '[aria-invalid=true]', s ) );
				if ( at >= 0 ) go( at, false );
				focusFirst();
				return;
			}
			submit.disabled = true;
			try {
				const r = await fetch( window.mika.lead, { method: 'POST', body: new FormData( form ) } );
				const res = await r.json();
				if ( res.ok ) {
					const done = el( 'div', { className: 'ma-thanks', tabIndex: -1 }, el( 'span', { className: 'ma-flag' } ), el( 'p', { className: 'big', textContent: C( res.message ) } ) );
					done.setAttribute( 'role', 'status' );
					track( hidden.value === 'posao' ? 'job_application' : 'generate_lead', { form_branch: hidden.value } );
					form.replaceChildren( done );
					done.focus();
					return;
				}
				Object.entries( res.errors || {} ).forEach( ( [ k, v ] ) => setError( k, C( v ) ) );
				say( C( res.message || '' ) || T( 'Slanje nije uspelo. Pokušajte ponovo.' ) );
				const at = steps.findIndex( ( s ) => $( '[aria-invalid=true]', s ) );
				if ( at >= 0 ) go( at, false );
				focusFirst();
			} catch {
				say( T( 'Slanje nije uspelo. Proverite vezu i pokušajte ponovo ili nas pozovite.' ) );
			}
			submit.disabled = false;
		} );
	} );

	/* Mobilne prečice i koraci zakazivanja */
	const phone = matchMedia( '(max-width:640px)' );
	const up = el( 'button', { className: 'ma-to-top ma-iconbtn', type: 'button', textContent: '↑', hidden: true } );
	up.setAttribute( 'aria-label', EN ? 'Back to top' : C( 'Povratak na vrh' ) );
	up.onclick = () => {
		$( '.ma-header a' )?.focus( { preventScroll: true } );
		window.scrollTo( { top: 0, behavior: calm ? 'instant' : 'smooth' } );
	};
	document.body.append( up );
	const toggleUp = () => {
		if ( ! phone.matches || scrollY < 2 * innerHeight ) {
			up.hidden = true;
			return;
		}
		// Prednost imaju kontrole ispod plutajućeg dugmeta.
		up.hidden = document.elementsFromPoint( innerWidth - 36, innerHeight - 40 )
			.some( ( node ) => node !== up && node.closest( 'a,button,summary,input,select,textarea,label' ) );
	};
	addEventListener( 'scroll', toggleUp, { passive: true } );
	addEventListener( 'resize', toggleUp );
	toggleUp();

	const labels = EN ? [ 'Visit', 'Date', 'Details', 'Review' ] : [ 'Poseta', 'Termin', 'Podaci', 'Pregled' ].map( C );
	$$( '.ma-wsteps' ).forEach( ( list ) => {
		$$( '[data-badge]', list ).forEach( ( b, i ) => {
			b.replaceChildren( el( 'span', { textContent: b.textContent } ),
				el( 'span', { className: 'ma-step-short', textContent: labels[ i ] } ) );
		} );
	} );

	/* Aktivna stavka u navigaciji sekcija */
	const links = $$( '.ma-sectionnav a' );
	if ( links.length ) {
		const targets = links.map( ( a ) => document.getElementById( a.hash.slice( 1 ) ) );
		const list = links[ 0 ].closest( 'ul' );
		const arrow = ( dir, label ) => {
			const btn = el( 'button', { className: 'ma-pan', type: 'button', textContent: dir < 0 ? '‹' : '›' } );
			btn.setAttribute( 'aria-label', label );
			btn.onclick = () => list.scrollBy( { left: dir * list.clientWidth * .75, behavior: calm ? 'instant' : 'smooth' } );
			list.parentElement.append( btn );
			return btn;
		};
		const prev = arrow( -1, EN ? 'Previous sections' : C( 'Prethodni odeljci' ) );
		const next = arrow( 1, EN ? 'Next sections' : C( 'Sledeći odeljci' ) );
		const edges = () => {
			prev.hidden = list.scrollLeft <= 1;
			next.hidden = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
		};
		const reveal = ( a ) => {
			if ( ! phone.matches || ! a ) return;
			const item = a.getBoundingClientRect();
			const box = list.getBoundingClientRect();
			if ( item.left < box.left + 44 || item.right > box.right - 44 ) {
				list.scrollBy( { left: item.left - box.left + ( item.width - box.width ) / 2, behavior: calm ? 'instant' : 'smooth' } );
			}
		};
		list.addEventListener( 'scroll', edges, { passive: true } );
		list.addEventListener( 'focusin', ( e ) => reveal( e.target ) );
		let active = -1;
		let wait = false;
		const mark = () => {
			wait = false;
			let on = -1;
			let top = -Infinity;
			targets.forEach( ( t, i ) => {
				const y = t ? t.getBoundingClientRect().top : Infinity;
				if ( y < 180 && y > top ) {
					top = y;
					on = i;
				}
			} );
			if ( on === active ) return;
			active = on;
			if ( on < 0 && phone.matches ) list.scrollLeft = 0;
			reveal( links[ on ] );
			links.forEach( ( a, i ) => ( i === on ? a.setAttribute( 'aria-current', 'true' ) : a.removeAttribute( 'aria-current' ) ) );
		};
		addEventListener( 'scroll', () => {
			if ( ! wait ) {
				wait = true;
				requestAnimationFrame( mark );
			}
		}, { passive: true } );
		const layout = () => {
			edges();
			mark();
			reveal( links[ active ] );
		};
		addEventListener( 'resize', layout );
		document.fonts.ready.then( layout );
		layout();
	}
} )();
