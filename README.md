# Altaf Khan — portfolio

The About section lives at `/#about`. The site uses Next.js App Router, TypeScript, CSS modules, GSAP ScrollTrigger, and React Three Fiber. All images and fonts are served locally.

## Run locally

With Node.js and npm installed, run the following from this directory.

```sh
npm ci
npm run dev
```

Open [the portfolio](http://localhost:3000/) or [the About section](http://localhost:3000/#about) at the port printed by Next.js.

## Build and test

```sh
npm run typecheck
npm run build
```

Serve the contents of `out/` at the root of a static web host. The contact form submits directly to Web3Forms. The email link remains available as a fallback.

To run the browser tests against a running development server, open a second terminal.

```sh
npx playwright install chromium
npm test
```

Set `PLAYWRIGHT_CHANNEL=chrome` to use installed Google Chrome instead. Set `E2E_BASE_URL` if the preview uses a different port. The suite checks the portrait, animation, navigation, WebGL fallback, contact details, social links, bilingual footer and form. Contact tests intercept submissions and simulate hCaptcha, so they never send mail. Previews are in `screenshots/`.

## Contact details and signatures

Edit the names, phone number, email address, location and profile URLs in `src/data/profile.ts`. The hero, contact section and footer share `src/components/SocialLinks.tsx`. The Font Awesome brand icons and Noto Nastaliq Urdu font are bundled locally. Their licenses are in `public/licenses/`.

## Contact form

1. Keep `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` in the root `.env.local` or the build host’s environment. The public submission key is compiled into the client bundle. Rebuild after changing it. Do not put private API credentials in this variable.
2. In the [Web3Forms dashboard](https://app.web3forms.com/), check that this form is linked to `altafhussainkhan9449@gmail.com` and select hCaptcha in the form’s spam protection settings to enforce it on the provider side. The application uses the [shared Web3Forms hCaptcha site key](https://docs.web3forms.com/getting-started/customizations/spam-protection/hcaptcha).
3. Open `/#contact` on a hostname supported by [hCaptcha](https://docs.hcaptcha.com/). In Chrome, try `http://portfolio.localhost:3000/#contact` for a local preview, adjusting the port to match the development server. Plain `localhost` and `127.0.0.1` have hCaptcha restrictions.
4. For a live check, use a recognizable test subject, complete the verification and submit once. Check the linked inbox and Spam for the subject, all six fields and the visitor’s Reply-To address. API acceptance alone does not establish inbox delivery.

The UI is in `src/components/ContactForm.tsx`. The Web3Forms request is in `src/lib/web3forms.ts`. The visible email link uses `src/data/profile.ts`. Changing that link does not change where Web3Forms sends messages.

## Maintain the portrait

- `assets/altaf-khan.jpeg` is the original 864 × 1152 JPEG. It stays outside the public site.
- `npm run portrait` produces four 3:4 WebP variants in `public/images/` using Sharp. The script resizes proportionally without cropping or retouching.
- `src/components/Portrait.tsx` defines the responsive image, accessibility text, one-time mask reveal, scroll parallax, and pointer tilt. Reduced motion leaves the image and caption visible at rest.
- `src/components/About.module.css` positions the lighting, grid, and orange outline behind the portrait. The image is shown at its full aspect ratio at rest.
- Edit the biography and contact details in `src/data/profile.ts`. Edit expertise, employment, and case studies in `src/data/work.ts`.

## Maintain the hero

The interactive model is drawn procedurally in `src/components/three/`. The static poster is a render of the same model. To refresh it, run `npm run poster` while the development server is running and Playwright has a WebGL-capable browser. The script uses `http://127.0.0.1:3000` by default and accepts the same browser and URL settings as the tests.
