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
	const D = {
		'Prethodni mesec': 'Previous month', 'Sledeći mesec': 'Next month', Danas: 'Today', 'Cela godina': 'Whole year', 'Prikaži': 'Show', 'Bez datuma': 'No date', 'Izaberite datum': 'Choose a date',
		', danas': ', today', ' i ': ' and ', ' Datum je podložan promeni.': ' This date may change.', ' · prošlo': ' · past', 'Danas je ': 'Today is ', 'Sledeće: ': 'Next: ', 'U toku: ': 'Now: ',
		danas: 'today', sutra: 'tomorrow', 'za ': 'in ', 'do ': 'until ', 'Prikaži u kalendaru: ': 'Show in calendar: ', dan: 'day', 'nastavni dan': 'teaching day',
		'Sakrijte održane provere': 'Hide past tests', 'Prikažite održane provere': 'Show past tests', 'U ovom rasporedu nema više predstojećih provera.': 'There are no more upcoming tests in this schedule.',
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
		'Izaberite poziciju.': 'Please choose a position.',
		'Potrebna je Vaša saglasnost da bismo Vam odgovorili.': 'We need your consent in order to reply to you.',
		'Zakažite posetu': 'Book a visit', 'Pošaljite poruku': 'Send message',
		'Slanje nije uspelo. Pokušajte ponovo.': 'Sending failed. Please try again.',
		'Slanje nije uspelo. Proverite vezu i pokušajte ponovo ili nas pozovite.': 'Sending failed. Please check your connection and try again, or give us a call.',
	};
	const T = ( s ) => ( EN && D[ s ] ) || s;

	/* Datumi kao „GGGG-MM-DD“, uvek po beogradskom vremenu */
	const MONTHS = EN ? [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' ] : [ 'januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar' ];
	const DAYS = EN ? [ 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday' ] : [ 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota', 'nedelja' ];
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
	const count = ( n, one, few, many ) => EN ? n + ' ' + T( one ) + ( n === 1 ? '' : 's' ) : n + ' ' + ( n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && ( n % 100 < 12 || n % 100 > 14 ) ? few : many );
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
			strip.append( el( 'span', {}, el( 'small', { textContent: T( 'Danas je ' ) + longDate( now ) } ), el( 'b', { textContent: ( n > 0 ? T( 'Sledeće: ' ) : T( 'U toku: ' ) ) + soon.t } ), el( 'span', { textContent: n === 0 ? T( 'danas' ) : n === 1 ? T( 'sutra' ) : n > 1 ? T( 'za ' ) + count( n, 'dan', 'dana', 'dana' ) + ', ' + longDate( d ) : T( 'do ' ) + longDate( end( soon ) ) } ) ), el( 'button', { type: 'button', className: 'ma-link ma-link--dark', textContent: T( 'Prikaži' ), onclick: () => go( yms.indexOf( d.slice( 0, 7 ) ), d ) } ) );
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
	const plural = ( n ) => EN ? ( n === 1 ? 'club' : 'clubs' ) : ( n % 10 === 1 && n % 100 !== 11 ? 'sekcija' : n % 10 >= 2 && n % 10 <= 4 && ( n % 100 < 12 || n % 100 > 14 ) ? 'sekcije' : 'sekcija' );
	$$( '[data-clubs]' ).forEach( ( root ) => {
		const pick = { grade: '', lang: '' };
		const run = () => {
			let n = 0;
			$$( '.ma-club', root ).forEach( ( c ) => {
				const ok = ( ! pick.grade || c.dataset.grades.split( ' ' ).includes( pick.grade ) ) && ( ! pick.lang || c.dataset.lang.split( '-' ).includes( pick.lang ) );
				c.hidden = ! ok;
				n += ok ? 1 : 0;
			} );
			$( '[data-count]', root ).textContent = n + ' ' + plural( n );
			$( '[data-empty]', root ).hidden = n > 0;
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

	/* Izbor ciklusa ili razreda */
	$$( '[data-tabs]' ).forEach( ( root ) => {
		const tabs = $$( ':scope > [data-tab]', root );
		if ( tabs.length < 2 ) return;
		const row = el( 'div', { className: 'ma-row ma-tabs' } );
		row.setAttribute( 'role', 'group' );
		row.setAttribute( 'aria-label', root.dataset.tabs );
		const btns = tabs.map( ( t, i ) => {
			const b = el( 'button', { type: 'button', className: 'ma-chip', textContent: t.dataset.tab, onclick: () => {
				pick( i );
				if ( 'grades' in root.dataset ) document.dispatchEvent( new CustomEvent( 'mika:razred', { detail: i + 1 } ) );
			} } );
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
		if ( ! rest ) table.after( el( 'p', { textContent: T( 'U ovom rasporedu nema više predstojećih provera.' ) } ), btn );
		else table.after( btn );
		show( false );
	} );

	/* Izbor razreda za celu stranu Za roditelje */
	$$( '[data-razredi]' ).forEach( ( root ) => {
		const all = $( '.ma-razred__all', root );
		const pick = ( g ) => {
			const cycle = g ? ( g < 5 ? 1 : 2 ) : 0;
			$$( '.ma-chip', root ).forEach( ( b ) => b.setAttribute( 'aria-pressed', String( +b.dataset.razred === g ) ) );
			all.hidden = ! g;
			$$( '.ma-doc--files' ).forEach( ( c ) => {
				const items = $$( '[data-cycle]', c );
				items.forEach( ( li ) => ( li.hidden = Boolean( cycle && +li.dataset.cycle && +li.dataset.cycle !== cycle ) ) );
				c.classList.toggle( 'is-one', items.filter( ( li ) => ! li.hidden ).length === 1 );
			} );
			$$( '.ma-table--termini tbody tr' ).forEach( ( r ) => r.classList.toggle( 'is-mine', Boolean( g ) && r.dataset.razred === String( g ) ) );
			$$( '.ma-table--termini' ).forEach( ( t ) => $( '.is-mine[hidden]', t ) && $( '.ma-more', t.nextElementSibling )?.click() );
			if ( g ) {
				$$( '[data-grades]' ).forEach( ( t ) => t.dispatchEvent( new CustomEvent( 'mika:tab', { detail: g - 1 } ) ) );
				$$( '[data-cycles]' ).forEach( ( t ) => t.dispatchEvent( new CustomEvent( 'mika:tab', { detail: cycle - 1 } ) ) );
			}
			$( '.ma-razred__msg', root ).textContent = g ? ( EN ? 'Showing Grade ' + g + ': documents, tests and meeting times.' : 'Prikazano za ' + g + '. razred: dokumenti, pismene provere i termini saradnje.' ) : '';
		};
		root.addEventListener( 'click', ( e ) => {
			const b = e.target.closest( '[data-razred]' );
			if ( ! b ) return;
			pick( +b.dataset.razred );
			if ( b === all ) $( '[data-razred]', root ).focus();
		} );
		document.addEventListener( 'mika:razred', ( e ) => pick( e.detail ) );
		pick( 0 );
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
		root.after( el( 'div', { className: 'ma-more-row' }, btn ) );
		sync();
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
		pozicija: ( v ) => ( v ? '' : T( 'Izaberite poziciju.' ) ),
		saglasnost: ( v ) => ( v ? '' : T( 'Potrebna je Vaša saglasnost da bismo Vam odgovorili.' ) ),
	};
	$$( 'form[data-lead]' ).forEach( ( form ) => {
		const branch = $( '[data-branch]', form );
		const hidden = $( 'input[name=zahtev]', form );
		const want = $( '[data-want]', form );
		const submit = $( '[type=submit]', form );
		const status = $( '[data-status]', form );
		const steps = $$( '[data-wstep]', form );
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
				const text = rules[ key ]( String( data.get( key ) || '' ), hidden.value );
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
			$( '[data-label]', form ).textContent = b === 'poseta' ? T( 'Zakažite posetu' ) : T( 'Pošaljite poruku' );
		};
		const go = ( n, focus = true ) => {
			step = n;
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
		form.addEventListener( 'input', ( e ) => {
			if ( ! started ) {
				started = true;
				track( 'form_start', { form_branch: hidden.value } );
			}
			if ( e.target.name && errorOf( e.target.name ) ) setError( e.target.name, '' );
		} );
		form.addEventListener( 'submit', async ( e ) => {
			e.preventDefault();
			say( '' );
			if ( steps.length && step < steps.length - 1 ) {
				$( '[data-wnext]', form ).click();
				return;
			}
			if ( check( form ).length ) {
				focusFirst();
				return;
			}
			submit.disabled = true;
			try {
				const r = await fetch( window.mika.lead, { method: 'POST', body: new FormData( form ) } );
				const res = await r.json();
				if ( res.ok ) {
					const done = el( 'div', { className: 'ma-thanks', tabIndex: -1 }, el( 'span', { className: 'ma-flag' } ), el( 'p', { className: 'big', textContent: res.message } ) );
					done.setAttribute( 'role', 'status' );
					track( 'generate_lead', { form_branch: hidden.value } );
					form.replaceChildren( done );
					done.focus();
					return;
				}
				Object.entries( res.errors || {} ).forEach( ( [ k, v ] ) => setError( k, v ) );
				say( res.message || T( 'Slanje nije uspelo. Pokušajte ponovo.' ) );
				const at = steps.findIndex( ( s ) => $( '[aria-invalid=true]', s ) );
				if ( at >= 0 ) go( at, false );
				focusFirst();
			} catch {
				say( T( 'Slanje nije uspelo. Proverite vezu i pokušajte ponovo ili nas pozovite.' ) );
			}
			submit.disabled = false;
		} );
	} );

	/* Aktivna stavka u navigaciji sekcija */
	const links = $$( '.ma-sectionnav a' );
	if ( links.length ) {
		const targets = links.map( ( a ) => document.getElementById( a.hash.slice( 1 ) ) );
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
			links.forEach( ( a, i ) => ( i === on ? a.setAttribute( 'aria-current', 'true' ) : a.removeAttribute( 'aria-current' ) ) );
		};
		addEventListener( 'scroll', () => {
			if ( ! wait ) {
				wait = true;
				requestAnimationFrame( mark );
			}
		}, { passive: true } );
		mark();
	}
} )();
