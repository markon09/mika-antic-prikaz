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
			if ( b.dataset.c !== 'prefs' ) save( b.dataset.c );
			else if ( prefs.hidden ) {
				prefs.hidden = false;
				b.textContent = T( 'Sačuvajte izbor' );
			} else save( box.checked ? 'yes' : 'no' );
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
		datum: ( v ) => ( v && [ 0, 6 ].includes( new Date( v + 'T12:00' ).getDay() ) ? T( 'Izaberite radni dan posle današnjeg.' ) : '' ),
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
			if ( f ) f.focus();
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
