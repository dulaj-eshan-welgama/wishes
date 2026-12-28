# Wishes

A Next.js site for making 3D Valentine cards and sending them as a link.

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
| `app/(maker)/` | The form page, `/` |
| `app/(card)/wish/` | The page the other person opens, `/wish` |
| `components/Maker.tsx` | The form and its live preview |
| `components/Card.tsx` | The card: name, message, buttons |
| `components/SceneView.tsx` | Shows a 3D design, or its picture where 3D is not available |
| `occasions/valentine.ts` | All Valentine words (English, Sinhala, Tamil), message ideas, colours and designs |
| `scenes/` | One file for each 3D design, plus `stage.js` and `kit.js`, which they share |
| `lib/motion.ts`, `app/motion.css` | The five text animations |
| `lib/wish.ts` | Turns a wish into a link and back |
| `public/images/` | A picture of each design |

## Put it online

On Vercel, import the project and deploy. Nothing needs to be set, unless you use your own domain: then add `NEXT_PUBLIC_SITE_URL` in the project's settings.

On any other host:

1. Copy `.env.example` to `.env.production` and set your site's address.
2. Run `npm run build`. The finished site is in `out/`. Any static web host can serve it. Netlify and Cloudflare Pages can also build it from the source.

Links made on `localhost` open only on that computer.

## Add another occasion later

1. Copy `occasions/valentine.ts`, for example to `occasions/wedding.ts`, and change the words and colours.
2. Add it to the list in `occasions/index.ts`.
3. For a new 3D design, add a file in `scenes/`, list it in `scenes/index.ts` and in the occasion's `designs`, and add its two pictures to `public/images/`.

The form always makes the first occasion in the list, so a second one also needs a way to choose between them. Page titles in the two `layout.tsx` files still say Valentine.

## Fonts

Poppins, Noto Sans Sinhala and Noto Sans Tamil, all under the SIL Open Font License (see `app/fonts/`).
