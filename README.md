# Wishes

A Next.js site for making 3D wishes (Valentine, birthday, graduation, wedding) and sending them as a link.

## Run it

You need Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. To try it on a phone on the same Wi-Fi, open the "Network" address that `npm run dev` shows.

## Where things are

| Path | What it is |
| --- | --- |
| `app/(maker)/page.tsx` | The home page, `/` |
| `app/(maker)/wishes/[occasion]/` | All designs for one occasion, `/wishes/birthday/` |
| `app/(maker)/make/[occasion]/` | The form, `/make/birthday/` |
| `app/(card)/wish/[occasion]/` | The page the other person opens, `/wish/birthday/`. `/wish/` keeps older Valentine links working |
| `components/SiteHeader.tsx`, `SiteFooter.tsx` | The top and bottom of every page. The menu is in `lib/nav.ts` |
| `components/Maker.tsx` | The form and its live preview |
| `components/Card.tsx` | The card: name, message, buttons |
| `components/SceneView.tsx` | Shows a 3D design, or its picture where 3D is not available |
| `occasions/` | One file for each occasion: words (English, Sinhala, Tamil), message ideas, colours and designs |
| `components/DesignView.tsx`, `lib/art.ts` | Shows a 3D design or a 2D one in its envelope. `lib/art.ts` lists the 2D designs |
| `art/` | Draws the 2D pictures. `npm run art` makes the cut-out pictures in `public/images/`. `python3 art/cards.py` makes the wish cards in `public/art/`, with the greeting in three languages. `python3 art/new_year.py` makes the New Year drawings |
| `scenes/` | One file for each 3D design, plus `stage.js` and `kit.js`, which they share |
| `lib/motion.ts`, `app/motion.css` | The nine text animations. Rise up, Fade in, One by one and From the front move letter by letter. Sinhala, Tamil and joined handwriting move as whole words |
| `lib/lettering.ts`, `app/(card)/lettering.css` | The font, text style and first animation of every card design |
| `lib/wish.ts` | Turns a wish into a link and back |
| `public/images/` | A picture of each design |

## New Year's Eve beach

`/beach/` is open to everyone, with no account. It follows the visitor's own clock: sunset on 31 December, a drone countdown from 10 to 0, then night, fireworks and drone lettering until 1:00. The home page and the menu show it from the start of 31 December until 1:00 on 1 January (`lib/festival.ts`).

To see a moment early, add `?show=` and the seconds from midnight: `/beach/?show=-40` starts 40 seconds before it, `/beach/?show=3590` is the end.

| Path | What it is |
| --- | --- |
| `components/beach/scene.ts` | Puts the layers together: lanterns, water, walking along the beach, photos |
| `components/beach/paint.ts` | The still parts: sky, sand, bulbs, stage, people |
| `components/beach/drones.ts`, `fireworks.ts`, `dj.ts`, `sound.ts` | The drone show, the fireworks, the DJ and lasers, the music |
| `public/sounds/` | The music and the firework sounds |

## Put it online

On Vercel, import the project and deploy. Nothing needs to be set, unless you use your own domain: then add `NEXT_PUBLIC_SITE_URL` in the project's settings.

On any other host:

1. Copy `.env.example` to `.env.production` and set your site's address.
2. Run `npm run build`. The finished site is in `out/`. Any static web host can serve it. Netlify and Cloudflare Pages can also build it from the source.

Links made on `localhost` open only on that computer.

## Invitations, wedding websites and accounts

| Path | What it is |
| --- | --- |
| `app/(maker)/invitations/`, `app/(maker)/wedding-website/` | The two forms |
| `app/(maker)/account/` | Sign in, my invitations, guest replies |
| `app/(guest)/invite/` | The page guests open, as `/i/<name>/` |
| `components/invite/` | The forms, the guest page and the account page. Wedding websites use the 2D designs. Older ones made with a 3D design still show it |
| `lib/invite.ts` | What an invitation holds, its colours and event types |
| `lib/invite-words.ts` | Every word guests see (English, Sinhala, Tamil) |
| `worker/` | The server part. It runs on Cloudflare and keeps accounts, invitations and replies in a D1 database, and photos in KV |
| `vercel.json` | Sends `/api/` and `/i/` on this site to the Cloudflare Worker |

### Run it on this computer

```
npm install --prefix worker
npm run dev:api
```

Leave that open, and run `npm run dev` in a second terminal. The database on this computer is separate from the real one.

### The server part online

The Worker `wishes-api` runs at https://wishes-api.jesrilanka.workers.dev. Its database is `wishes-db`. It creates its tables by itself, and there are no secrets to set.

After a change in `worker/` or `lib/invite.ts`, put it online with `npm --prefix worker run deploy`. The first time, `npm --prefix worker exec wrangler login` asks you to sign in to Cloudflare.

If the site moves to another address, change `SITE_URL` in `worker/wrangler.jsonc` and deploy the Worker again. If the Worker's address changes, change both lines of `vercel.json`.

### When someone forgets their password

The site cannot send emails yet, so make them a link. In Cloudflare open the `wishes-db` database, then Console, and run this with their email:

```
UPDATE users SET reset_code = lower(hex(randomblob(16))), reset_until = unixepoch() + 86400 WHERE email = 'name@example.com' RETURNING reset_code;
```

Send them `https://your-site/account/?reset=` followed by the code. It works once, for one day. Make sure the request really comes from the owner of that email first.

### Continue with Google

`lib/google.ts` holds the client ID, made at https://console.cloud.google.com/auth/clients. It is public. While it is empty, the button is not shown. After changing it, put both the site and the Worker online. Every address of the site must be listed there under "Authorized JavaScript origins".

- The Worker checks Google's answer in `worker/src/google.ts` and remembers the person in the `google` table, which it creates by itself.
- If a Gmail or Google Workspace email already has an account with a password, the person gets that account with everything in it. Its password stops working and other devices are signed out, because nobody checked the email when the account was made. For other emails, they are asked to use their password.
- The button is hidden inside the Facebook and Instagram apps, where Google refuses to sign people in.
- To test it: `npm --prefix worker run dev:test`, then `npm --prefix worker test`.

## Signing in to make a wish

The wish form is locked until someone signs in: `components/SignInGate.tsx`, used by `components/Maker.tsx`, so every occasion has it. People who receive a wish never sign in. The lock is on the page only, because a wish lives inside its link and is not stored on the server.

## Add another occasion

1. Copy `occasions/birthday.ts`, for example to `occasions/new-year.ts`, and change the words, colours and designs.
2. Add it to the list in `occasions/index.ts`. The menu, home page and its own pages follow from that.
3. Add `public/images/share-<occasion>.jpg` (1200 x 630), the picture WhatsApp shows with the link.
4. For a new 2D wish card, draw it in `art/cards.py`, give it a font and style in `lib/lettering.ts` and `art/fonts.py` (run `python3 art/fonts.py` first, then `art/cards.py`), and list the design in `lib/art.ts`. Design names can have up to 20 letters.
5. For a new 3D design, add a file in `scenes/`, list it in `scenes/index.ts`, in `lib/lettering.ts` and in the occasion's `designs`, and add `<design>.webp` (640 x 640, clear background) and `<design>-small.webp` (400 x 320) to `public/images/`. Then run `python3 art/small.py`.

## Google and speed

- `app/sitemap.ts` lists the pages for Google and `app/robots.ts` points to it. Both follow the menu and `lib/paused.ts`.
- Every page names its main address on wishes.ddworks.online (`mainAddress` in `lib/meta.ts`), because the site also opens at its vercel.app address. A new page needs that line too.
- Sent wishes, invitations and the account page say `noindex`, so Google leaves them out.
- Phones download pictures that are 400 wide, named `<picture>-400.webp`. After adding or changing a `.webp` picture of a design, run `python3 art/small.py`.
- `vercel.json` lets browsers keep the pictures for an hour, so a changed picture can take that long to show.

## Google Analytics

- `lib/analytics.ts` holds the Measurement ID, which pages are counted and what is sent. While the ID is empty, nothing is loaded.
- A wish's names and message are after the # sign of its link, and guest and password codes are after the ? sign. Google gets the address without them. Invitations and the account page are not counted at all.
- WhatsApp buttons on counted pages use `components/WhatsAppButton.tsx`. Do not make them links: Google Analytics can record the address of a pressed link, and that one holds the names and the message.
- Keep "Enhanced measurement" off in the Google Analytics data stream, as a second guard.
- A sent wish is counted as the event `share`, with the way it was sent, the occasion and the design. A page view under `/wish/` is a wish that was opened.
- Visitors from the EU, the UK and Switzerland get no analytics cookies, because the site does not ask for consent.

## Leave something out for a while

`lib/paused.ts` lists what visitors do not see now: graduation, weddings, invitations and wedding websites. Take a name away to bring it back in the menu, the footer, the home page and on its own pages. Links that were already sent keep opening, guests can still reply, and people can still change an invitation they made.

## New Year wishes

- `occasions/new-year.ts` holds every word, in 28 languages, and `occasions/new-year-wishes.ts` the ready-made wishes, twelve in each. Every language has its own wishes, written the way people there say them: do not translate the English ones. Some belong to a design. `starter` in `lib/art.ts` says which one a design begins with. The recipient's name is optional. Change them there.
- `lib/new-year.ts` holds the year, when the wish opens, when it all ends, and which languages each country uses. The menu link, the pages and the links people sent all stop at the end of 1 January by the clock of whoever is looking. Nothing has to be put online that day.
- To use it again next year, change `year` in `lib/new-year.ts`, change the year in the wishes and in `art/new_year.py`, and run `python3 art/new_year.py`.
- `python3 art/lanterns.py` renders the lanterns of "Lantern sky", with the year on the big one (needs numpy, scipy and Pillow).
- `python3 art/teal_night.py` paints the background of "Golden mosque". Its lines are in `components/new-year/GoldDrawing.tsx`.
- `python3 art/london.py` renders the tower and the wheel of "London".
- `python3 art/winter.py` paints the background of "Winter night".
- "Japan" and "China" have no picture files: `japan.ts`, `flowers.ts`, `JapanYear.tsx`, `china.ts` and `dragon.ts` in `components/new-year/` draw everything. The phrase with the Japanese or Chinese greeting stays on the card in every language.
- `python3 art/new_year_fonts.py` makes the fonts of these three designs and the shapes of the flower numbers.
- `MOTION` in `components/new-year/NewYearCard.tsx` says how the words of each design arrive.
- A design marked `retired` in `lib/art.ts` is no longer offered, but wishes already sent with it still open. Do not delete one while its links may still be in use.
- The list pictures of designs marked `photo` (`public/art/<design>-en.webp`) are screenshots of their own page at 800 by 500, with only the year and greeting showing. Take them again when the year changes.
- `components/new-year/` is the page the other person opens. `app/(card)/new-year.css` moves the drawings.

## Fonts

Inter (text and buttons), Plus Jakarta Sans (headings), Sacramento (short phrases on the site), Abhaya Libre (invitations), Oswald, Marcellus, Josefin Sans, Aref Ruqaa, Playfair Display, Philosopher, Cormorant Garamond, Yuji Syuku and Forum (the New Year designs), Noto Sans Sinhala and Noto Sans Tamil, all under the SIL Open Font License (see `app/fonts/`).

Each wish card also has a font of its own, in `app/fonts/cards/`. `art/fonts.py` makes those files and `app/card-fonts.css`. A card downloads only the font it uses. Few fonts hold Sinhala or Tamil, so some designs share those.
